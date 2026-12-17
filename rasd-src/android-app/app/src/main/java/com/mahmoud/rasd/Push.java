package com.mahmoud.rasd;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import java.util.Map;

/** Instant "new update" push from GitHub (topic rasd-updates). */
public class Push extends FirebaseMessagingService {
    @Override
    public void onMessageReceived(RemoteMessage m) {
        Map<String, String> d = m.getData();
        if ("1".equals(d.get("req"))) { showReq(this, d.get("e"), "web".equals(d.get("k"))); return; }
        String name = d.containsKey("name") ? d.get("name") : "";
        String notes = d.get("notes");
        if (notes == null) notes = "";
        if ("1".equals(d.get("test"))) {
            UpdJob.show(this, "(تجربة)", notes);
            return;
        }
        long code = 0;
        try { code = Long.parseLong(d.get("code")); } catch (Exception e) { /* bad */ }
        if (code > UpdJob.myCode(this)) {
            if (UpdJob.show(this, name, notes))
                getSharedPreferences("rasd", MODE_PRIVATE).edit().putLong("notified", code).apply();
        }
    }

    /** "New access request" notification: from the push (app closed), or from the app itself the moment
     *  its live list sees a request while the app is in the background (MainActivity bridge reqNotify). */
    @SuppressWarnings("deprecation")
    static void showReq(android.content.Context c, String email, boolean web) {
        try {
            android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(android.content.Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (android.os.Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) return;
            boolean ar = UpdJob.ar();
            if (android.os.Build.VERSION.SDK_INT >= 26)
                nm.createNotificationChannel(new android.app.NotificationChannel("rasd_reqs", ar ? "طلبات الدخول" : "Access requests", android.app.NotificationManager.IMPORTANCE_HIGH));
            String title = ar ? "طلب دخول جديد" : "New access request";
            String text = (email == null ? "" : email) + (ar ? (web ? " عاوز يشوف صفحة الملفات" : " عاوز يدخل التطبيق") : (web ? " wants to see the files page" : " wants to use the app"));
            android.content.Intent it = new android.content.Intent(c, MainActivity.class).putExtra("reqs", true)
                    .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP);
            android.app.PendingIntent pi = android.app.PendingIntent.getActivity(c, 7, it, android.app.PendingIntent.FLAG_UPDATE_CURRENT | android.app.PendingIntent.FLAG_IMMUTABLE);
            android.app.Notification.Builder b = android.os.Build.VERSION.SDK_INT >= 26 ? new android.app.Notification.Builder(c, "rasd_reqs") : new android.app.Notification.Builder(c);
            b.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText(text)
                    .setStyle(new android.app.Notification.BigTextStyle().bigText(text))
                    .setColor(0xFF2F6BFF).setAutoCancel(true).setContentIntent(pi);
            if (android.os.Build.VERSION.SDK_INT < 26) b.setPriority(android.app.Notification.PRIORITY_HIGH);
            nm.notify(("req" + email).hashCode(), b.build());
        } catch (Exception e) { /* ignore */ }
    }

    @Override
    public void onNewToken(String token) {
        MainActivity.subscribe();
    }
}
