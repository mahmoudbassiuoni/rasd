package com.mahmoud.rasd;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import org.json.JSONObject;

import java.io.File;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/** Checks rasd/version.json in the background (about every hour) and shows a
 *  "new update" notification; tapping it opens the app's update dialog.
 *  A second, one-off job (DL_JOB) finishes an update download the user started,
 *  if the app was closed before it was done, and says when it is ready to install. */
public class UpdJob extends JobService {
    static final int JOB_ID = 7101, NOTI_ID = 7101, DL_JOB = 7102;
    static final String CH = "rasd_updates";

    static void schedule(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE);
        if (js == null) return;
        for (JobInfo j : js.getAllPendingJobs()) if (j.getId() == JOB_ID) return;
        JobInfo ji = new JobInfo.Builder(JOB_ID, new ComponentName(c, UpdJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPeriodic(60 * 60 * 1000L)
                .setPersisted(true)
                .build();
        try { js.schedule(ji); } catch (Exception e) { /* ignore */ }
    }

    /* runs once there is internet; it waits for a download the app itself is still doing */
    static void scheduleDl(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE);
        if (js == null) return;
        JobInfo ji = new JobInfo.Builder(DL_JOB, new ComponentName(c, UpdJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setMinimumLatency(5000)
                .setBackoffCriteria(30000, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
                .setPersisted(true)
                .build();
        try { js.schedule(ji); } catch (Exception e) { /* ignore */ }
    }

    static void cancelDl(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE);
        if (js != null) try { js.cancel(DL_JOB); } catch (Exception e) { /* ignore */ }
        c.getSharedPreferences("rasd", MODE_PRIVATE).edit().remove("dl_url").remove("dl_sha").apply();
    }

    @Override
    public boolean onStartJob(final JobParameters p) {
        if (p.getJobId() == DL_JOB) {
            new Thread(() -> jobFinished(p, finishDl(this))).start();
            return true;
        }
        new Thread(() -> {
            try { check(this); } catch (Exception e) { /* offline */ }
            jobFinished(p, false);
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) {
        return true;
    }

    /** returns true when the job should run again later (no internet, or the app's own download did not finish) */
    static boolean finishDl(Context c) {
        SharedPreferences sp = c.getSharedPreferences("rasd", MODE_PRIVATE);
        String url = sp.getString("dl_url", ""), sha = sp.getString("dl_sha", "");
        if (!url.startsWith("https://") || sha.isEmpty()) return false;
        try {
            for (int i = 0; i < 240 && Updater.busy(); i++) Thread.sleep(2000);
            /* the app finished it meanwhile and took over (or the user started over): nothing to say */
            if (!sha.equals(sp.getString("dl_sha", ""))) return false;
            File f = Updater.ready(c, sha);
            if (f == null) {
                if (Updater.busy()) return true;
                f = Updater.runHere(c, url, sha);
                if (f == null) return true;
            }
            /* the update is down: say so (the app may have installed it already if it was open) */
            sp.edit().remove("dl_url").remove("dl_sha").apply();
            showReady(c);
            return false;
        } catch (Updater.BadFile e) {
            sp.edit().remove("dl_url").remove("dl_sha").apply();
            return false;
        } catch (Exception e) {
            return true;
        }
    }

    @SuppressWarnings("deprecation")
    static void showReady(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            return;
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel(CH, "تحديثات رصد", NotificationManager.IMPORTANCE_HIGH));
        String title = ar() ? "تحديث رصد نزل وجاهز" : "Rasd update is ready";
        String text = ar() ? "دوس هنا وثبّته، مش هيحمّل تاني." : "Tap to install it; nothing more to download.";
        Intent it = new Intent(c, MainActivity.class).putExtra("upd", true)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 2, it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(text)
                .setColor(0xFF2F6BFF)
                .setAutoCancel(true)
                .setContentIntent(pi);
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH);
        nm.notify(NOTI_ID, b.build());
    }

    static boolean ar() {
        return "ar".equals(Locale.getDefault().getLanguage());
    }

    @SuppressWarnings("deprecation")
    static long myCode(Context c) {
        try {
            if (Build.VERSION.SDK_INT >= 28) return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).getLongVersionCode();
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode;
        } catch (Exception e) { return 0; }
    }

    static void check(Context c) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(MainActivity.UPD_URL + "?t=" + System.currentTimeMillis()).openConnection();
        h.setConnectTimeout(10000);
        h.setReadTimeout(10000);
        h.setUseCaches(false);
        if (h.getResponseCode() != 200) return;
        JSONObject j = new JSONObject(MainActivity.readAll(h.getInputStream()));
        long code = j.optLong("code", 0);
        if (code <= myCode(c)) return;
        if (!MainActivity.apkReady(j.optString("apk", ""), j.optLong("size", 0))) return;
        SharedPreferences sp = c.getSharedPreferences("rasd", MODE_PRIVATE);
        if (sp.getLong("notified", 0) >= code) return;
        String notes = j.optString("notes", "");
        if (show(c, j.optString("name", ""), notes)) sp.edit().putLong("notified", code).apply();
    }

    @SuppressWarnings("deprecation")
    static boolean show(Context c, String name, String notes) {
        NotificationManager nm = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return false;
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            return false;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CH, "تحديثات رصد", NotificationManager.IMPORTANCE_HIGH);
            nm.createNotificationChannel(ch);
        }
        String title = "تحديث جديد لرصد " + name;
        String text = "دوس هنا وحدّث من جوه التطبيق." + (notes.isEmpty() ? "" : "\n" + notes);
        Intent it = new Intent(c, MainActivity.class).putExtra("upd", true)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 1, it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
        try {
            b.setLargeIcon(android.graphics.BitmapFactory.decodeResource(c.getResources(), R.drawable.noti_large));
        } catch (Exception e) { /* ignore */ }
        b.setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setColor(0xFF2F6BFF)
                .setAutoCancel(true)
                .setContentIntent(pi);
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH);
        nm.notify(NOTI_ID, b.build());
        return true;
    }
}
