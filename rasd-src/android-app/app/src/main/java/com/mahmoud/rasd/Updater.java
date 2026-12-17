package com.mahmoud.rasd;

import android.content.Context;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/** Downloads the update APK so that it survives the app being closed:
 *  - the bytes go to files/upd/rasd-<sha>.apk.part, and a later try asks the server only for the rest (HTTP Range);
 *  - once the whole file matches the SHA-256 from version.json it is renamed to rasd-<sha>.apk,
 *    and pressing "update" again installs it straight away without downloading anything;
 *  - only one download runs at a time; the screen that shows progress can change (or go away) while it runs. */
final class Updater {
    private Updater() { }

    interface Prog { void on(int pc); }

    interface L {
        void prog(int pc);
        void done(File f);
        /** bad = the whole file arrived but it is not the published one */
        void fail(boolean bad);
    }

    /** the file arrived whole but its SHA-256 is not the one in version.json */
    static final class BadFile extends IOException {
        BadFile() { super("sha256"); }
    }

    private static volatile L listener;
    private static boolean busy;

    static File dir(Context c) {
        File d = new File(c.getFilesDir(), "upd");
        d.mkdirs();
        return d;
    }

    /** a short, file-name-safe tag for one release (from its SHA-256) */
    static String tag(String sha) {
        String h = sha == null ? "" : sha.trim().toLowerCase(Locale.ROOT).replaceAll("[^0-9a-f]", "");
        return h.length() > 16 ? h.substring(0, 16) : h;
    }

    static File doneFile(File dir, String sha) { return new File(dir, "rasd-" + tag(sha) + ".apk"); }

    static File partFile(File dir, String sha) { return new File(dir, "rasd-" + tag(sha) + ".apk.part"); }

    /** the finished, checked APK for this release, or null */
    static File ready(File dir, String sha) {
        if (tag(sha).isEmpty()) return null;
        File f = doneFile(dir, sha);
        if (!f.isFile()) return null;
        if (sha256Ok(f, sha)) return f;
        f.delete();
        return null;
    }

    static File ready(Context c, String sha) { return ready(dir(c), sha); }

    /** removes every update file except the ones of the release keepSha (null = remove all), and the old cache copy */
    static void clean(Context c, String keepSha) {
        String keep = keepSha == null || tag(keepSha).isEmpty() ? null : "rasd-" + tag(keepSha) + ".apk";
        File[] fs = dir(c).listFiles();
        if (fs != null) for (File f : fs) if (keep == null || !f.getName().startsWith(keep)) f.delete();
        new File(new File(c.getCacheDir(), "upd"), "rasd.apk").delete();
    }

    static synchronized boolean busy() { return busy; }

    /** the screen that wants progress now; null when it goes away (the download keeps going) */
    static void listen(L l) { listener = l; }

    static void unlisten(L l) { if (listener == l) listener = null; }

    /** starts the download in the background, or just takes over its progress if one is running.
     *  Returns false when it was already running. */
    static boolean start(Context c, final String url, final String sha, L l) {
        final Context app = c.getApplicationContext();
        synchronized (Updater.class) {
            listener = l;
            if (busy) return false;
            busy = true;
        }
        new Thread(() -> {
            File f = null;
            boolean bad = false;
            try {
                f = fetch(dir(app), url, sha, pc -> { L x = listener; if (x != null) x.prog(pc); });
            } catch (BadFile e) {
                bad = true;
            } catch (Exception e) { /* network: the part file stays for next time */ }
            L x;
            synchronized (Updater.class) { busy = false; x = listener; }
            if (x != null) { if (f != null) x.done(f); else x.fail(bad); }
        }).start();
        return true;
    }

    /** the same, but on the calling thread (for the background job). Returns null if another download is running. */
    static File runHere(Context c, String url, String sha) throws IOException {
        synchronized (Updater.class) {
            if (busy) return null;
            busy = true;
        }
        try {
            return fetch(dir(c), url, sha, null);
        } finally {
            synchronized (Updater.class) { busy = false; }
        }
    }

    /** downloads url into dir for this release, going on from a part file if there is one. */
    static File fetch(File dir, String url, String sha, Prog p) throws IOException {
        if (tag(sha).isEmpty()) throw new BadFile();
        File done = ready(dir, sha);
        if (done != null) { if (p != null) p.on(100); return done; }
        dir.mkdirs();
        File part = partFile(dir, sha);
        for (int round = 0; round < 2; round++) {
            long have = part.isFile() ? part.length() : 0;
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setUseCaches(false);
            c.setInstanceFollowRedirects(true);
            if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
            int code = c.getResponseCode();
            if (code == 416 && have > 0) {
                /* nothing left to send: the part may already be the whole file */
                c.disconnect();
                if (finish(part, done = doneFile(dir, sha), sha)) { if (p != null) p.on(100); return done; }
                continue; /* it was not: start again from zero */
            }
            boolean append;
            long total;
            long len = c.getContentLengthLong();
            if (code == 206 && have > 0 && rangeStart(c.getHeaderField("Content-Range")) == have) {
                append = true;
                total = len >= 0 ? have + len : -1;
            } else if (code == 200) {
                append = false; /* the server sent the whole file again */
                have = 0;
                total = len;
            } else {
                c.disconnect();
                if (code == 206) { part.delete(); continue; } /* a range we did not ask for */
                throw new IOException("http " + code);
            }
            long got = have;
            int last = -1;
            try (InputStream in = c.getInputStream(); FileOutputStream os = new FileOutputStream(part, append)) {
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) {
                    os.write(buf, 0, n);
                    got += n;
                    if (p != null && total > 0) {
                        int pc = (int) Math.min(99, got * 100 / total);
                        if (pc != last) { last = pc; p.on(pc); }
                    }
                }
                os.getFD().sync();
            }
            if (total > 0 && got < total) throw new IOException("short " + got + "/" + total);
            if (finish(part, done = doneFile(dir, sha), sha)) { if (p != null) p.on(100); return done; }
            throw new BadFile();
        }
        throw new BadFile();
    }

    /** a complete part that matches the hash becomes the finished file; one that does not is thrown away */
    private static boolean finish(File part, File done, String sha) {
        if (sha256Ok(part, sha)) {
            done.delete();
            if (part.renameTo(done)) return true;
        }
        part.delete();
        return false;
    }

    /** "bytes 100-999/1000" gives 100; anything else gives -1 */
    static long rangeStart(String h) {
        if (h == null) return -1;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("bytes\\s+(\\d+)-").matcher(h.trim());
        return m.lookingAt() ? Long.parseLong(m.group(1)) : -1;
    }

    /** the downloaded APK must match the SHA-256 from version.json; an empty expected value never matches */
    static boolean sha256Ok(File f, String want) {
        if (want == null || want.trim().isEmpty()) return false;
        try (InputStream in = new java.io.FileInputStream(f)) {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
            StringBuilder hex = new StringBuilder();
            for (byte b : md.digest()) hex.append(String.format("%02x", b));
            return hex.toString().equalsIgnoreCase(want.trim());
        } catch (Exception e) { return false; }
    }
}
