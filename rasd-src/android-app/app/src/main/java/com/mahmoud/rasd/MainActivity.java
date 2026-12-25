package com.mahmoud.rasd;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.provider.Settings;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;
import android.app.PendingIntent;
import android.content.ClipData;
import android.database.Cursor;
import android.provider.DocumentsContract;
import org.json.JSONArray;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.content.IntentSender;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.Scope;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.Collections;
import java.util.Arrays;
import android.accounts.Account;
import android.accounts.AccountManager;

/**
 * Rasd — the whole app (assets/www/index.html) runs inside a WebView.
 * The page is served from https://appassets.androidplatform.net so the camera works,
 * and window.RasdNative gives it: Google Drive sign-in, saving / sharing files,
 * copy, vibration. The hardware back button is passed to window.__back().
 */
public class MainActivity extends Activity {
    static final int RC_AUTH = 11, RC_FILE = 12, RC_CAM_PERM = 13, RC_NOTIF = 14, RC_DIR = 15, RC_ACC = 16, RC_MIC = 17;
    static final String HOST = "appassets.androidplatform.net";
    static final String SCOPE = "https://www.googleapis.com/auth/drive.appdata", SCOPE_EMAIL = "https://www.googleapis.com/auth/userinfo.email";
    // the Google name, asked only when the user is there to agree (never in a background refresh)
    static final String SCOPE_PROFILE = "https://www.googleapis.com/auth/userinfo.profile";
    /* in-app updates: bump versionCode in app/build.gradle + "code" in this file on GitHub */
    static final String UPD_URL = "https://mahmoudbassiuoni.github.io/rasd/version.json";
    long lastCheck = 0;
    boolean updShowing = false;
    File pendingApk;

    WebView wv;
    FrameLayout root;
    ValueCallback<Uri[]> fileCb;
    Uri camUri;
    PermissionRequest pendingPerm;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Sounds.restore(this);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        wv = new WebView(this);
        root.addView(wv, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        setupBars();

        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setTextZoom(100);
        // smoother scrolling and screen changes: the WebView keeps its tiles drawn ahead of time
        if (android.os.Build.VERSION.SDK_INT >= 23) s.setOffscreenPreRaster(true);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        wv.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* no app */ }
                return true;
            }
        });

        wv.setWebChromeClient(new WebChromeClient() {
            /* no grey "play" picture before the camera starts */
            @Override
            public Bitmap getDefaultVideoPoster() {
                return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
            }

            @Override
            public void onPermissionRequest(final PermissionRequest req) {
                boolean cam = false;
                for (String r : req.getResources())
                    if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) cam = true;
                if (!cam) { req.deny(); return; }
                if (hasCam()) {
                    req.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                } else {
                    if (pendingPerm != null) pendingPerm.deny();
                    pendingPerm = req;
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, RC_CAM_PERM);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                camUri = null;
                try {
                    Intent it;
                    if (p.isCaptureEnabled() && hasCam()) {
                        File dir = new File(getCacheDir(), "cam");
                        dir.mkdirs();
                        File f = new File(dir, "scan_" + System.currentTimeMillis() + ".jpg");
                        camUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                        it = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        it.putExtra(MediaStore.EXTRA_OUTPUT, camUri);
                        it.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    } else {
                        it = p.createIntent();
                    }
                    startActivityForResult(it, RC_FILE);
                } catch (Exception e) {
                    fileCb = null;
                    camUri = null;
                    cb.onReceiveValue(null);
                }
                return true;
            }
        });

        wv.addJavascriptInterface(new Bridge(), "RasdNative");
        wv.loadUrl("https://" + HOST + "/assets/www/index.html");

        UpdJob.schedule(this);
        subscribe();
        askNotif();
        if (getIntent() != null && getIntent().getBooleanExtra("upd", false)) lastCheck = 0;
        takeShortcut(getIntent());

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
    }

    /* white bars with dark icons; on Android 11+ we draw edge-to-edge and pad ourselves */
    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (i != null && i.getBooleanExtra("upd", false) && !updShowing) { lastCheck = 0; checkUpdate(); }
        if (i != null && (i.getBooleanExtra("reqs", false) || "1".equals(i.getStringExtra("req")))) js("window.__openReqs&&window.__openReqs()");
        takeShortcut(i);
        if (pendShortcut != null) { String k = pendShortcut; pendShortcut = null; js("window.__shortcut&&window.__shortcut('" + k + "')"); }
    }

    /* home-screen shortcuts (long-press the app icon): the page takes the kind when it is ready */
    volatile String pendShortcut;

    void takeShortcut(Intent i) {
        if (i == null || !"com.mahmoud.rasd.SHORTCUT".equals(i.getAction())) return;
        String k = i.getStringExtra("kind");
        if ("new".equals(k) || "cont".equals(k) || "find".equals(k) || "ask".equals(k)) pendShortcut = k;
        i.setAction(Intent.ACTION_MAIN);
    }

    /* instant update pushes (Firebase topic) — only when google-services.json was built in */
    static void subscribe() {
        try {
            com.google.firebase.messaging.FirebaseMessaging.getInstance().subscribeToTopic("rasd-updates");
        } catch (Throwable t) { /* Firebase not set up */ }
    }

    /* Android 13+: ask once for notifications (update alerts) */
    void askNotif() {
        if (Build.VERSION.SDK_INT < 33) return;
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return;
        android.content.SharedPreferences sp = getSharedPreferences("rasd", MODE_PRIVATE);
        if (sp.getBoolean("askedNotif", false)) return;
        sp.edit().putBoolean("askedNotif", true).apply();
        requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, RC_NOTIF);
    }

    /* the app's data is also kept in the app's own storage, so it survives a WebView reset */
    void persist(String json) {
        try {
            File tmp = new File(getFilesDir(), "rasd-data.tmp");
            try (FileOutputStream os = new FileOutputStream(tmp)) { os.write(json.getBytes("UTF-8")); }
            File f = new File(getFilesDir(), "rasd-data.json");
            if (!tmp.renameTo(f)) { f.delete(); tmp.renameTo(f); }
        } catch (Exception e) { /* ignore */ }
    }

    String restore() {
        try {
            File f = new File(getFilesDir(), "rasd-data.json");
            if (!f.exists()) return "";
            return readAll(new java.io.FileInputStream(f));
        } catch (Exception e) { return ""; }
    }

    @Override
    protected void onResume() {
        super.onResume();
        resumed = true;
        if (pendingApk != null && canInstall()) { install(pendingApk); return; }
        if (!updShowing && System.currentTimeMillis() - lastCheck > 20 * 60 * 1000) checkUpdate();
    }

    @Override
    protected void onPause() {
        super.onPause();
        resumed = false;
        if (micOn || mic != null) { micKill(); micEv("final", ""); }
    }

    @Override
    protected void onDestroy() {
        /* the download goes on without this screen; the background job tells the user when it is ready */
        Updater.unlisten(dlL);
        super.onDestroy();
    }

    boolean resumed = false;

    /* ---------- in-app update (like Daftari) ---------- */
    boolean ar() { return "ar".equals(Locale.getDefault().getLanguage()); }

    @SuppressWarnings("deprecation")
    long myCode() {
        try {
            if (Build.VERSION.SDK_INT >= 28) return getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode();
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
        } catch (Exception e) { return 0; }
    }

    String myName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
    }

    static String readAll(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        in.close();
        return bo.toString("UTF-8");
    }

    /* the new APK must really be on GitHub (same size as in version.json) before we offer it */
    static boolean apkReady(String apk, long size) {
        if (size <= 0) return true;
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(apk + "?t=" + System.currentTimeMillis()).openConnection();
            c.setRequestMethod("HEAD");
            c.setConnectTimeout(8000);
            c.setReadTimeout(8000);
            c.setUseCaches(false);
            return c.getResponseCode() == 200 && c.getContentLengthLong() == size;
        } catch (Exception e) { return false; }
    }

    String pendingApkUrl = "";
    /* SHA-256 of the new APK, as the release recorded it in version.json ("sha256") */
    String pendingApkSha = "";
    int lastKb = -1;
    Runnable kbTask = () -> { };

    void checkUpdate() { checkUpdate(false); }

    /* manual = the user pressed "check for updates": always answer (latest / no internet / preparing) */
    void checkUpdate(final boolean manual) {
        lastCheck = System.currentTimeMillis();
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(UPD_URL + "?t=" + System.currentTimeMillis()).openConnection();
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                c.setUseCaches(false);
                if (c.getResponseCode() != 200) { if (manual) js("window.__updNone&&window.__updNone('net')"); return; }
                JSONObject j = new JSONObject(readAll(c.getInputStream()));
                final long code = j.optLong("code", 0);
                final String name = j.optString("name", "");
                final String apk = j.optString("apk", "");
                final String sha = j.optString("sha256", "");
                final String notes = j.optString(ar() ? "notes" : "notes_en", j.optString("notes", ""));
                /* update files of other releases (or of a version already installed) are not needed any more */
                Updater.clean(this, code > myCode() ? sha : null);
                if (code > myCode() && apk.startsWith("https://") && apkReady(apk, j.optLong("size", 0))) {
                    if (manual) updShowing = false;
                    runOnUiThread(() -> showUpdate(name, apk, notes, sha));
                } else if (manual) js(code > myCode() ? "window.__updNone&&window.__updNone('wait')" : "window.__updNone&&window.__updNone('')");
            } catch (Exception e) { if (manual) js("window.__updNone&&window.__updNone('net')"); }
        }).start();
    }

    void showUpdate(final String name, final String apk, final String notes, final String sha) {
        if (updShowing || isFinishing()) return;
        updShowing = true;
        pendingApkUrl = apk;
        pendingApkSha = sha;
        try {
            JSONObject o = new JSONObject();
            o.put("name", name);
            o.put("cur", myName());
            o.put("notes", notes);
            wv.evaluateJavascript("(window.__upd&&window.__upd(" + o.toString() + "))?'1':'0'", v -> {
                if (!"\"1\"".equals(v)) showUpdateDialog(name, apk, notes);
            });
        } catch (Exception e) {
            showUpdateDialog(name, apk, notes);
        }
    }

    void showUpdateDialog(String name, final String apk, String notes) {
        String msg = (ar() ? "الإصدار " + name + " نزل (عندك " + myName() + ")." : "Version " + name + " is out (you have " + myName() + ").")
                + (notes.isEmpty() ? "" : "\n\n" + notes);
        new AlertDialog.Builder(this)
                .setTitle(ar() ? "تحديث جديد لرصد" : "Rasd update")
                .setMessage(msg)
                .setCancelable(false)
                .setPositiveButton(ar() ? "حدّث دلوقتي" : "Update now", (d, w) -> download(apk))
                .show();
    }

    /* called from the styled update sheet: progress is shown there, no native dialog */
    boolean webProgress = false;

    /* the downloaded APK must match the SHA-256 from version.json; an empty expected value never matches */
    static boolean sha256Ok(File f, String want) { return Updater.sha256Ok(f, want); }

    Updater.L dlL;
    /* the user sent the download to the background: its result comes as a toast or the installer, not in the sheet */
    boolean dlHidden = false;

    /* The download runs on its own (Updater): the user can keep using the app, and if the app is closed
       a background job goes on from where it stopped. An APK that is already down is installed at once. */
    void download(final String apk) {
        final String want = pendingApkSha;
        dlHidden = false;
        File have = Updater.ready(this, want);
        if (have != null) {
            js("window.__updProg&&window.__updProg(100)");
            updShowing = false;
            pendingApk = have;
            install(have);
            return;
        }
        getSharedPreferences("rasd", MODE_PRIVATE).edit().putString("dl_url", apk).putString("dl_sha", want).apply();
        UpdJob.scheduleDl(this);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int pad = (int) (22 * getResources().getDisplayMetrics().density);
        box.setPadding(pad, pad / 2, pad, 0);
        final TextView tv = new TextView(this);
        tv.setText(ar() ? "بينزّل التحديث…" : "Downloading…");
        final ProgressBar pb = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        pb.setMax(100);
        box.addView(tv);
        box.addView(pb);
        final AlertDialog dlg = new AlertDialog.Builder(this)
                .setTitle(ar() ? "تحديث رصد" : "Updating Rasd")
                .setView(box)
                .setCancelable(false)
                .setNegativeButton(ar() ? "كمّل في الخلفية" : "Continue in background", (d, w) -> {
                    dlHidden = true;
                    Toast.makeText(this, ar() ? "التحديث بينزل في الخلفية، ولو التطبيق اتقفل هيكمّل من مكان ما وقف" : "The update keeps downloading; if the app closes it goes on from where it stopped", Toast.LENGTH_LONG).show();
                })
                .create();
        if (!webProgress) dlg.show();
        Updater.L l = new Updater.L() {
            int last = -1;

            @Override
            public void prog(int pc) {
                if (pc == last) return;
                last = pc;
                runOnUiThread(() -> { pb.setProgress(pc); tv.setText((ar() ? "بينزّل التحديث… " : "Downloading… ") + pc + "%"); });
                js("window.__updProg&&window.__updProg(" + pc + ")");
            }

            @Override
            public void done(File f) {
                js("window.__updProg&&window.__updProg(100)");
                runOnUiThread(() -> {
                    if (dlg.isShowing()) dlg.dismiss();
                    UpdJob.cancelDl(MainActivity.this);
                    updShowing = false;
                    pendingApk = f;
                    /* the installer can only open over the app itself; otherwise it opens when the user comes back */
                    if (resumed) install(f);
                    else UpdJob.showReady(MainActivity.this);
                });
            }

            @Override
            public void fail(boolean bad) {
                if (bad) UpdJob.cancelDl(MainActivity.this);
                runOnUiThread(() -> {
                    if (dlg.isShowing()) dlg.dismiss();
                    Toast.makeText(MainActivity.this, bad
                            ? (ar() ? "الملف اللي نزل مش سليم، فمتثبتش. جرّب تاني بعد شوية" : "The download is not complete or not safe, so it was not installed. Try again later")
                            : (ar() ? "التحميل وقف، اتأكد من النت. اللي نزل محفوظ، والمرة الجاية هيكمّل من مكانه" : "The download stopped, check the internet. What came down is kept and the next try goes on from there"),
                            Toast.LENGTH_LONG).show();
                    lastCheck = 0;
                    if (!webProgress || dlHidden) { updShowing = false; return; }
                    /* the styled sheet shows the failure with a retry button; if the user had hidden it, the next check offers the update again */
                    wv.evaluateJavascript("(window.__updFail&&window.__updFail())?'1':'0'", v -> { if (!"\"1\"".equals(v)) updShowing = false; });
                });
            }
        };
        Updater.unlisten(dlL);
        dlL = l;
        if (!Updater.start(this, apk, want, l)) js("window.__updProg&&window.__updProg(0)");
    }

    boolean canInstall() {
        return Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls();
    }

    void install(File f) {
        if (!canInstall()) {
            Toast.makeText(this, ar() ? "اسمح لرصد بتثبيت التحديثات وارجع للتطبيق" : "Allow Rasd to install updates, then come back", Toast.LENGTH_LONG).show();
            try {
                startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
            } catch (Exception e) { /* old phone */ }
            return;
        }
        pendingApk = null;
        try {
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".files", f);
            Intent it = new Intent(Intent.ACTION_VIEW);
            it.setDataAndType(u, "application/vnd.android.package-archive");
            it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(it);
        } catch (Exception e) {
            Toast.makeText(this, String.valueOf(e.getMessage()), Toast.LENGTH_LONG).show();
        }
    }

    void setupBars() {
        getWindow().setStatusBarColor(Color.WHITE);
        getWindow().setNavigationBarColor(Color.WHITE);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                int a = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(a, a);
            }
            root.setOnApplyWindowInsetsListener((v, in) -> {
                // the keyboard does NOT resize the page: dialogs with typing sit at the top, so
                // nothing has to move (resizing on every keyboard frame caused stutter/flicker)
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                // tell the page how tall the keyboard is (once it settles), so open dialogs sit above it
                int ime = Math.max(0, in.getInsets(WindowInsets.Type.ime()).bottom - i.bottom);
                final int kb = Math.round(ime / getResources().getDisplayMetrics().density);
                if (kb != lastKb) {
                    lastKb = kb;
                    root.removeCallbacks(kbTask);
                    kbTask = () -> js("window.__kb&&window.__kb(" + kb + ")");
                    root.postDelayed(kbTask, kb > 0 ? 40 : 0);
                }
                return WindowInsets.CONSUMED;
            });
        } else {
            int f = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            getWindow().getDecorView().setSystemUiVisibility(f);
        }
    }

    /* status / navigation bar colour follows the app's look (light or dark theme) */
    @SuppressWarnings("deprecation")
    void applyBars(String hex, boolean light) {
        int c;
        try { c = Color.parseColor(hex); } catch (Exception e) { return; }
        root.setBackgroundColor(c);
        getWindow().setStatusBarColor(c);
        getWindow().setNavigationBarColor(c);
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController ic = getWindow().getInsetsController();
            if (ic != null) {
                int a = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                ic.setSystemBarsAppearance(light ? a : 0, a);
            }
        } else {
            int f = 0;
            if (light) {
                f = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                if (Build.VERSION.SDK_INT >= 26) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            }
            getWindow().getDecorView().setSystemUiVisibility(f);
        }
    }

    boolean hasCam() {
        return checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
    }

    void goBack() {
        wv.evaluateJavascript("(window.__back&&window.__back())?'1':'0'", v -> {
            if (!"\"1\"".equals(v)) moveTaskToBack(true);
        });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        goBack();
    }

    @Override
    public void onRequestPermissionsResult(int rc, String[] perms, int[] res) {
        super.onRequestPermissionsResult(rc, perms, res);
        if (rc == RC_MIC) {
            boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
            if (ok) micGo();
            else if (Build.VERSION.SDK_INT >= 23 && !shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO)
                    && getSharedPreferences("app", MODE_PRIVATE).getBoolean("askedMic", false)) micEv("blocked", "");
            else { getSharedPreferences("app", MODE_PRIVATE).edit().putBoolean("askedMic", true).apply(); micEv("perm", ""); }
            return;
        }
        if (rc == RC_CAM_PERM && pendingPerm != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED)
                pendingPerm.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else
                pendingPerm.deny();
            pendingPerm = null;
        }
    }

    @Override
    protected void onActivityResult(int rc, int res, Intent data) {
        super.onActivityResult(rc, res, data);
        if (rc == RC_FILE) {
            Uri[] r = null;
            if (res == RESULT_OK) {
                if (camUri != null) r = new Uri[]{camUri};
                else if (data != null && data.getClipData() != null) {
                    ClipData cd = data.getClipData();
                    r = new Uri[cd.getItemCount()];
                    for (int i = 0; i < r.length; i++) r[i] = cd.getItemAt(i).getUri();
                } else r = WebChromeClient.FileChooserParams.parseResult(res, data);
            }
            if (fileCb != null) fileCb.onReceiveValue(r);
            fileCb = null;
            camUri = null;
        } else if (rc == RC_DIR) {
            if (res != RESULT_OK || data == null || data.getData() == null) { js("window.__folderFiles&&window.__folderFiles(null)"); return; }
            final Uri tree = data.getData();
            new Thread(() -> {
                JSONArray arr = new JSONArray();
                try { walk(tree, DocumentsContract.getTreeDocumentId(tree), arr, 0); } catch (Exception e) { /* ignore */ }
                js("window.__folderFiles&&window.__folderFiles(" + arr.toString() + ")");
            }).start();
        } else if (rc == RC_ACC) {
            String nm = (res == RESULT_OK && data != null) ? data.getStringExtra(AccountManager.KEY_ACCOUNT_NAME) : null;
            if (nm == null) { sendErr("cancel"); return; }
            authorize(true, new Account(nm, "com.google"));
        } else if (rc == RC_AUTH) {
            if (data == null || res != RESULT_OK) { sendErr("cancel"); return; }
            try {
                AuthorizationResult ar = Identity.getAuthorizationClient(this).getAuthorizationResultFromIntent(data);
                String at = ar.getAccessToken();
                if (at == null) sendErr("cancel"); else sendTok(at);
            } catch (ApiException e) {
                sendErr(e.getMessage());
            }
        }
    }

    /* ---------- Google Drive (drive.appdata) ---------- */
    void authorize(final boolean interactive) { authorize(interactive, null); }

    void authorize(final boolean interactive, Account acc) {
        AuthorizationRequest.Builder rb = AuthorizationRequest.builder()
                .setRequestedScopes(interactive ? Arrays.asList(new Scope(SCOPE), new Scope(SCOPE_EMAIL), new Scope(SCOPE_PROFILE))
                        : Arrays.asList(new Scope(SCOPE), new Scope(SCOPE_EMAIL)));
        if (acc != null) rb.setAccount(acc);
        AuthorizationRequest req = rb.build();
        Identity.getAuthorizationClient(this).authorize(req)
                .addOnSuccessListener(this, r -> {
                    if (r.hasResolution()) {
                        if (!interactive) { sendErr("silent"); return; }
                        PendingIntent pi = r.getPendingIntent();
                        if (pi == null) { sendErr("Google sign-in unavailable"); return; }
                        try {
                            startIntentSenderForResult(pi.getIntentSender(), RC_AUTH, null, 0, 0, 0);
                        } catch (IntentSender.SendIntentException e) {
                            sendErr(e.getMessage());
                        }
                    } else {
                        String at = r.getAccessToken();
                        if (at == null) sendErr(interactive ? "Google sign-in failed" : "silent"); else sendTok(at);
                    }
                })
                .addOnFailureListener(this, e -> sendErr(interactive ? String.valueOf(e.getMessage()) : "silent"));
    }

    void js(final String code) {
        runOnUiThread(() -> wv.evaluateJavascript(code, null));
    }

    // ---------- voice input for the assistant (speech to text, same as Daftari) ----------
    // Dictation stays open until the user taps stop: on silence or no-match the recognizer is restarted.
    // The recognizer's own beep is muted while dictating.
    final Handler ui = new Handler(Looper.getMainLooper());
    SpeechRecognizer mic;
    boolean micOn;
    String micLang = "ar-EG";
    long micRms;
    final java.util.ArrayList<Integer> micMuted = new java.util.ArrayList<>();

    void micEv(String ev, String text) {
        js("window.__mic&&window.__mic(" + JSONObject.quote(ev) + "," + JSONObject.quote(text == null ? "" : text) + ")");
    }

    void micMute(boolean on) {
        if (Build.VERSION.SDK_INT < 23) return;
        android.media.AudioManager am = (android.media.AudioManager) getSystemService(AUDIO_SERVICE);
        if (am == null) return;
        if (on) {
            if (!micMuted.isEmpty()) return;
            for (int st : new int[]{android.media.AudioManager.STREAM_NOTIFICATION, android.media.AudioManager.STREAM_SYSTEM, android.media.AudioManager.STREAM_MUSIC}) {
                try { if (!am.isStreamMute(st)) { am.adjustStreamVolume(st, android.media.AudioManager.ADJUST_MUTE, 0); micMuted.add(st); } } catch (Exception ignored) { }
            }
        } else {
            for (int st : micMuted) { try { am.adjustStreamVolume(st, android.media.AudioManager.ADJUST_UNMUTE, 0); } catch (Exception ignored) { } }
            micMuted.clear();
        }
    }

    void micDrop() {
        if (mic != null) { try { mic.cancel(); mic.destroy(); } catch (Exception ignored) { } mic = null; }
    }

    void micKill() {
        micOn = false;
        micDrop();
        micMute(false);
    }

    void micStart(String lang) {
        micLang = "en".equals(lang) ? "en-US" : "ar-EG";
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, RC_MIC);
            return;
        }
        micGo();
    }

    void micGo() {
        micDrop();
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { micKill(); micEv("na", ""); return; }
        micOn = true;
        micMute(true);
        micListen();
    }

    void micRestart(long delay) {
        micDrop();
        ui.postDelayed(() -> { if (micOn && mic == null) micListen(); }, delay);
    }

    void micListen() {
        try {
            mic = SpeechRecognizer.createSpeechRecognizer(this);
            mic.setRecognitionListener(new RecognitionListener() {
                String best(Bundle b) {
                    java.util.ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    return r == null || r.isEmpty() ? "" : r.get(0);
                }
                @Override public void onReadyForSpeech(Bundle p) { micEv("ready", ""); }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float v) {
                    long now = android.os.SystemClock.uptimeMillis();
                    if (!micOn || now - micRms < 70) return;
                    micRms = now;
                    micEv("rms", String.valueOf(v));
                }
                @Override public void onBufferReceived(byte[] b) { }
                @Override public void onEndOfSpeech() { }
                @Override public void onError(int code) {
                    if (micOn && (code == 5 || code == 6 || code == 7 || code == 8 || code == 11)) { micRestart(code == 8 ? 400 : 120); return; }
                    boolean was = micOn;
                    micKill();
                    if (was) micEv("err", String.valueOf(code)); else micEv("final", "");
                }
                @Override public void onResults(Bundle b) {
                    String t = best(b);
                    if (micOn) { if (!t.isEmpty()) micEv("seg", t); micRestart(60); }
                    else { micKill(); micEv("final", t); }
                }
                @Override public void onPartialResults(Bundle b) { String t = best(b); if (!t.isEmpty()) micEv("part", t); }
                @Override public void onEvent(int t, Bundle b) { }
            });
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, micLang);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, micLang);
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 5000L);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 4000L);
            // Android 14+: let the recognizer notice Arabic or English by itself and switch (ignored where not supported)
            java.util.ArrayList<String> both = new java.util.ArrayList<>(java.util.Arrays.asList("ar-EG", "en-US"));
            i.putExtra("android.speech.extra.ENABLE_LANGUAGE_DETECTION", true);
            i.putStringArrayListExtra("android.speech.extra.LANGUAGE_DETECTION_ALLOWED_LANGUAGES", both);
            i.putExtra("android.speech.extra.ENABLE_LANGUAGE_SWITCH", "balanced");
            i.putStringArrayListExtra("android.speech.extra.LANGUAGE_SWITCH_ALLOWED_LANGUAGES", both);
            mic.startListening(i);
        } catch (Exception e) { micKill(); micEv("err", "0"); }
    }

    void micStop() {
        if (!micOn && mic == null) { micMute(false); micEv("final", ""); return; }
        micOn = false;
        if (mic != null) { try { mic.stopListening(); } catch (Exception e) { micKill(); micEv("final", ""); } }
        else { micKill(); micEv("final", ""); }
        ui.postDelayed(() -> { if (!micOn) micMute(false); }, 1500);
    }

    void openAppInfo() {
        try {
            Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception ignored) { }
    }

    void sendTok(String at) {
        js("window.__nativeTok&&window.__nativeTok(" + JSONObject.quote(at) + ",3500)");
    }

    void sendErr(String m) {
        js("window.__nativeTokErr&&window.__nativeTokErr(" + JSONObject.quote(m == null ? "error" : m) + ")");
    }

    /* ---------- import a whole folder: every .xlsx / .xls / .csv in it (and its sub-folders) ---------- */
    void walk(Uri tree, String docId, JSONArray arr, int depth) {
        if (depth > 3 || arr.length() >= 200) return;
        Uri ch = DocumentsContract.buildChildDocumentsUriUsingTree(tree, docId);
        String[] cols = {DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME,
                DocumentsContract.Document.COLUMN_MIME_TYPE, DocumentsContract.Document.COLUMN_SIZE};
        try (Cursor c = getContentResolver().query(ch, cols, null, null, null)) {
            while (c != null && c.moveToNext() && arr.length() < 200) {
                String id = c.getString(0), nm = c.getString(1), mt = c.getString(2);
                long sz = c.isNull(3) ? 0 : c.getLong(3);
                if (DocumentsContract.Document.MIME_TYPE_DIR.equals(mt)) { walk(tree, id, arr, depth + 1); continue; }
                String l = nm == null ? "" : nm.toLowerCase(Locale.ROOT);
                if (!(l.endsWith(".xlsx") || l.endsWith(".xls") || l.endsWith(".csv")) || sz > 15L * 1024 * 1024) continue;
                Uri du = DocumentsContract.buildDocumentUriUsingTree(tree, id);
                try (InputStream in = getContentResolver().openInputStream(du)) {
                    if (in == null) continue;
                    ByteArrayOutputStream bo = new ByteArrayOutputStream();
                    byte[] buf = new byte[16384];
                    int n;
                    while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                    JSONObject o = new JSONObject();
                    o.put("name", nm);
                    o.put("b64", Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP));
                    arr.put(o);
                } catch (Exception e) { /* skip this file */ }
            }
        } catch (Exception e) { /* ignore */ }
    }

    /* ---------- files ---------- */
    static String safe(String n) {
        String s = n == null ? "file" : n.replaceAll("[\\\\/:*?\"<>|]", "_").trim();
        return s.isEmpty() ? "file" : s;
    }

    Uri lastSaved = null; String lastSavedMime = null;

    /* opens the file saved last (Downloads/Rasd) in an app that can show it, e.g. Excel */
    boolean openSaved() {
        if (lastSaved == null) return false;
        try {
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(lastSaved, lastSavedMime);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(Intent.createChooser(i, null).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            return true;
        } catch (Exception e) { return false; }
    }

    String saveFile(String name, String b64, String mime) {
        try {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            name = safe(name);
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                cv.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Rasd");
                Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (u == null) return "";
                lastSaved = u; lastSavedMime = mime;
                try (OutputStream os = getContentResolver().openOutputStream(u)) {
                    if (os == null) return "";
                    os.write(data);
                }
                return "Download/Rasd/" + name;
            } else {
                File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (dir == null) return "";
                dir.mkdirs();
                File f = new File(dir, name);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                return f.getAbsolutePath();
            }
        } catch (Exception e) {
            return "";
        }
    }

    /* e-mail apps only (Gmail, Outlook…) with the file attached */
    void emailFile(String name, String b64, String mime) {
        try {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            File dir = new File(getCacheDir(), "share");
            dir.mkdirs();
            File f = new File(dir, safe(name));
            try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".files", f);
            Intent it = new Intent(Intent.ACTION_SEND);
            it.setType(mime);
            it.putExtra(Intent.EXTRA_STREAM, u);
            it.putExtra(Intent.EXTRA_SUBJECT, f.getName());
            it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            it.setSelector(new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:")));
            final Intent ch = Intent.createChooser(it, f.getName());
            ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            runOnUiThread(() -> {
                try { startActivity(ch); } catch (Exception e) { shareFile(name, b64, mime); }
            });
        } catch (Exception e) {
            shareFile(name, b64, mime);
        }
    }

    void shareFile(String name, String b64, String mime) {
        try {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            File dir = new File(getCacheDir(), "share");
            dir.mkdirs();
            File f = new File(dir, safe(name));
            try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".files", f);
            Intent it = new Intent(Intent.ACTION_SEND);
            it.setType(mime);
            it.putExtra(Intent.EXTRA_STREAM, u);
            it.putExtra(Intent.EXTRA_SUBJECT, f.getName());
            it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            final Intent ch = Intent.createChooser(it, f.getName());
            ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            runOnUiThread(() -> startActivity(ch));
        } catch (Exception e) {
            runOnUiThread(() -> Toast.makeText(this, "Share failed", Toast.LENGTH_SHORT).show());
        }
    }

    final java.util.ArrayList<Uri> shareList = new java.util.ArrayList<>();

    void shareAdd(String name, String b64) {
        try {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            File dir = new File(getCacheDir(), "share");
            dir.mkdirs();
            File f = new File(dir, safe(name));
            try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
            synchronized (shareList) { shareList.add(FileProvider.getUriForFile(this, getPackageName() + ".files", f)); }
        } catch (Exception e) { /* skip */ }
    }

    void shareGo(String mime) {
        final java.util.ArrayList<Uri> list;
        synchronized (shareList) { list = new java.util.ArrayList<>(shareList); shareList.clear(); }
        if (list.isEmpty()) return;
        Intent it = new Intent(list.size() == 1 ? Intent.ACTION_SEND : Intent.ACTION_SEND_MULTIPLE);
        it.setType(mime);
        if (list.size() == 1) it.putExtra(Intent.EXTRA_STREAM, list.get(0));
        else it.putParcelableArrayListExtra(Intent.EXTRA_STREAM, list);
        it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        final Intent ch = Intent.createChooser(it, getString(R.string.app_name));
        ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        runOnUiThread(() -> { try { startActivity(ch); } catch (Exception e) { /* none */ } });
    }

    class Bridge {
        /** voice input for the assistant; results come back through window.__mic(event, text) */
        @JavascriptInterface public void micStart(String lang) { ui.post(() -> MainActivity.this.micStart(lang)); }
        @JavascriptInterface public void micStop() { ui.post(MainActivity.this::micStop); }
        @JavascriptInterface public void micCancel() { ui.post(MainActivity.this::micKill); }
        @JavascriptInterface public void openAppInfo() { ui.post(MainActivity.this::openAppInfo); }

        @JavascriptInterface
        public String model() {
            String mf = Build.MANUFACTURER == null ? "" : Build.MANUFACTURER, md = Build.MODEL == null ? "" : Build.MODEL;
            if (!mf.isEmpty() && !md.toLowerCase().startsWith(mf.toLowerCase())) md = mf.substring(0, 1).toUpperCase() + mf.substring(1) + " " + md;
            return md;
        }

        @JavascriptInterface
        public void adminTopic(boolean on) {
            try {
                com.google.firebase.messaging.FirebaseMessaging fm = com.google.firebase.messaging.FirebaseMessaging.getInstance();
                if (on) fm.subscribeToTopic("rasd-admin"); else fm.unsubscribeFromTopic("rasd-admin");
            } catch (Throwable t) { /* Firebase not set up */ }
        }

        /** a new access request seen live by the app while it is in the background (admin only) */
        @JavascriptInterface
        public void reqNotify(String email, boolean web) { Push.showReq(MainActivity.this, email, web); }

        @JavascriptInterface
        public void shareAdd(String name, String b64) { MainActivity.this.shareAdd(name, b64); }

        @JavascriptInterface
        public void shareGo(String mime) { MainActivity.this.shareGo(mime); }

        @JavascriptInterface
        public void authorize(final boolean interactive) {
            runOnUiThread(() -> MainActivity.this.authorize(interactive));
        }

        /** Stays the same when the app is removed and installed again on this phone (Android's per-app id, hashed). */
        @JavascriptInterface
        public String deviceId() {
            try {
                String id = Settings.Secure.getString(getContentResolver(), Settings.Secure.ANDROID_ID);
                if (id == null || id.isEmpty()) return "";
                byte[] h = java.security.MessageDigest.getInstance("SHA-256").digest(("rasd:" + id).getBytes("UTF-8"));
                StringBuilder b = new StringBuilder();
                for (int i = 0; i < 16; i++) b.append(String.format(java.util.Locale.ROOT, "%02x", h[i] & 0xff));
                return b.toString();
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void chooseAccount() {
            runOnUiThread(() -> {
                try {
                    Intent it = AccountManager.newChooseAccountIntent(null, null, new String[]{"com.google"}, null, null, null, null);
                    startActivityForResult(it, RC_ACC);
                } catch (Exception e) { MainActivity.this.authorize(true, null); }
            });
        }

        @JavascriptInterface
        public String saveFile(String name, String b64, String mime) {
            return MainActivity.this.saveFile(name, b64, mime);
        }

        @JavascriptInterface
        public boolean openSaved() {
            return MainActivity.this.openSaved();
        }

        @JavascriptInterface
        public void shareFile(String name, String b64, String mime) {
            MainActivity.this.shareFile(name, b64, mime);
        }

        @JavascriptInterface
        public void emailFile(String name, String b64, String mime) {
            MainActivity.this.emailFile(name, b64, mime);
        }

        @JavascriptInterface
        public void setBars(final String hex, final boolean light) {
            runOnUiThread(() -> applyBars(hex, light));
        }

        @JavascriptInterface
        public void persist(String json) {
            MainActivity.this.persist(json);
        }

        /* scan sounds, on the alarm channel at full volume */
        @JavascriptInterface
        public void tone(String notes) {
            Sounds.play(MainActivity.this, notes);
        }

        /* the microphone's start and stop cue */
        @JavascriptInterface
        public void chime(String notes) {
            Sounds.chime(MainActivity.this, notes);
        }

        @JavascriptInterface
        public String restore() {
            return MainActivity.this.restore();
        }

        @JavascriptInterface
        public void shareText(final String text) {
            runOnUiThread(() -> {
                Intent it = new Intent(Intent.ACTION_SEND);
                it.setType("text/plain");
                it.putExtra(Intent.EXTRA_TEXT, text);
                try { startActivity(Intent.createChooser(it, getString(R.string.app_name))); } catch (Exception e) { /* none */ }
            });
        }

        @JavascriptInterface
        public void pickFolder() {
            runOnUiThread(() -> {
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), RC_DIR); }
                catch (Exception e) { js("window.__folderFiles&&window.__folderFiles([])"); }
            });
        }

        /* the user hid the update sheet and keeps working; the download goes on */
        @JavascriptInterface
        public void updHidden() {
            runOnUiThread(() -> dlHidden = true);
        }

        @JavascriptInterface
        public void startUpdate() {
            runOnUiThread(() -> {
                if (pendingApkUrl.isEmpty()) return;
                webProgress = true;
                download(pendingApkUrl);
            });
        }

        @JavascriptInterface
        public String takeShortcut() { String k = pendShortcut; pendShortcut = null; return k; }

        /* text size chosen in the app's settings (the page asks for 90, 100, 115 or 130 %) */
        @JavascriptInterface
        public void textZoom(final int pc) {
            final int z = Math.max(80, Math.min(150, pc));
            runOnUiThread(() -> { if (wv != null) wv.getSettings().setTextZoom(z); });
        }

        @JavascriptInterface
        public String version() {
            return myName();
        }

        @JavascriptInterface
        public void checkUpdate() {
            runOnUiThread(() -> { lastCheck = 0; MainActivity.this.checkUpdate(true); });
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("codes", text));
            });
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void vibrate(String pattern) {
            try {
                String[] a = pattern.split(",");
                long[] t = new long[a.length * 2];
                for (int i = 0; i < a.length; i++) {
                    t[i * 2] = i == 0 ? 0 : 90;
                    t[i * 2 + 1] = Long.parseLong(a[i].trim());
                }
                Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (v == null) return;
                if (Build.VERSION.SDK_INT >= 26) {
                    int[] amp = new int[t.length];
                    for (int i = 0; i < amp.length; i++) amp[i] = (i % 2 == 1) ? 255 : 0;
                    if (v.hasAmplitudeControl()) v.vibrate(VibrationEffect.createWaveform(t, amp, -1));
                    else v.vibrate(VibrationEffect.createWaveform(t, -1));
                }
                else v.vibrate(t, -1);
            } catch (Exception e) { /* ignore */ }
        }
    }
}
