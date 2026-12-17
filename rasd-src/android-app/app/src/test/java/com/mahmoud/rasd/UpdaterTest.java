package com.mahmoud.rasd;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;
import static org.junit.Assert.fail;

import java.io.File;
import java.io.FileOutputStream;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;

/** The update download goes on from a part file (HTTP Range), skips the download when the APK is already down,
 *  and never keeps a file whose SHA-256 is not the published one. */
public class UpdaterTest {
    private ServerSocket srv;
    private byte[] apk;
    private String sha;
    private File dir;
    private final List<String> ranges = new ArrayList<>();
    private volatile boolean honorRange = true;

    @Before
    public void setUp() throws Exception {
        apk = new byte[200_000];
        new Random(7).nextBytes(apk);
        sha = hex(MessageDigest.getInstance("SHA-256").digest(apk));
        dir = Files.createTempDirectory("upd").toFile();
        srv = new ServerSocket(0, 50, InetAddress.getByName("127.0.0.1"));
        Thread t = new Thread(() -> {
            while (!srv.isClosed()) {
                try (Socket so = srv.accept()) { serve(so); } catch (Exception e) { /* closed */ }
            }
        });
        t.setDaemon(true);
        t.start();
    }

    /* a tiny HTTP/1.1 server for one file, with or without Range support */
    private void serve(Socket so) throws Exception {
        BufferedReader in = new BufferedReader(new InputStreamReader(so.getInputStream(), StandardCharsets.ISO_8859_1));
        String line = in.readLine(), r = null;
        if (line == null) return;
        while ((line = in.readLine()) != null && !line.isEmpty())
            if (line.toLowerCase().startsWith("range:")) r = line.substring(6).trim();
        ranges.add(r == null ? "" : r);
        int from = 0;
        if (honorRange && r != null && r.startsWith("bytes=")) from = Integer.parseInt(r.substring(6, r.indexOf('-')));
        OutputStream os = so.getOutputStream();
        StringBuilder h = new StringBuilder();
        if (from >= apk.length) {
            h.append("HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */").append(apk.length).append("\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
            os.write(h.toString().getBytes(StandardCharsets.ISO_8859_1));
            os.flush();
            return;
        }
        h.append(from > 0 ? "HTTP/1.1 206 Partial Content\r\n" : "HTTP/1.1 200 OK\r\n");
        if (from > 0) h.append("Content-Range: bytes ").append(from).append('-').append(apk.length - 1).append('/').append(apk.length).append("\r\n");
        h.append("Content-Length: ").append(apk.length - from).append("\r\nConnection: close\r\n\r\n");
        os.write(h.toString().getBytes(StandardCharsets.ISO_8859_1));
        os.write(apk, from, apk.length - from);
        os.flush();
    }

    @After
    public void tearDown() throws Exception {
        srv.close();
    }

    private String url() { return "http://127.0.0.1:" + srv.getLocalPort() + "/rasd.apk"; }

    private static String hex(byte[] b) {
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(String.format("%02x", x));
        return s.toString();
    }

    private void writePart(int n) throws Exception {
        try (FileOutputStream os = new FileOutputStream(Updater.partFile(dir, sha))) { os.write(apk, 0, n); }
    }

    @Test
    public void freshDownloadIsCheckedAndKept() throws Exception {
        List<Integer> seen = new ArrayList<>();
        File f = Updater.fetch(dir, url(), sha, seen::add);
        assertArrayEquals(apk, Files.readAllBytes(f.toPath()));
        assertEquals(Updater.doneFile(dir, sha), f);
        assertFalse(Updater.partFile(dir, sha).exists());
        assertEquals(Integer.valueOf(100), seen.get(seen.size() - 1));
        assertEquals("", ranges.get(0));
    }

    @Test
    public void stoppedDownloadGoesOnFromWhereItStopped() throws Exception {
        writePart(123_456);
        File f = Updater.fetch(dir, url(), sha, null);
        assertEquals("bytes=123456-", ranges.get(0));
        assertArrayEquals(apk, Files.readAllBytes(f.toPath()));
    }

    @Test
    public void finishedApkIsNotDownloadedAgain() throws Exception {
        Updater.fetch(dir, url(), sha, null);
        ranges.clear();
        File f = Updater.fetch(dir, url(), sha, null);
        assertTrue(ranges.isEmpty());
        assertArrayEquals(apk, Files.readAllBytes(f.toPath()));
        assertEquals(f, Updater.ready(dir, sha));
    }

    @Test
    public void wholePartIsFinishedWithoutDownloading() throws Exception {
        writePart(apk.length);
        File f = Updater.fetch(dir, url(), sha, null);
        assertEquals("bytes=200000-", ranges.get(0));
        assertEquals(1, ranges.size());
        assertArrayEquals(apk, Files.readAllBytes(f.toPath()));
    }

    @Test
    public void serverThatIgnoresRangeStartsOver() throws Exception {
        honorRange = false;
        writePart(50_000);
        File f = Updater.fetch(dir, url(), sha, null);
        assertArrayEquals(apk, Files.readAllBytes(f.toPath()));
    }

    @Test
    public void wrongFileIsThrownAway() throws Exception {
        StringBuilder z = new StringBuilder(sha.substring(0, 16));
        while (z.length() < 64) z.append('0');
        String other = z.toString();
        try {
            Updater.fetch(dir, url(), other, null);
            fail("a file with another SHA-256 was kept");
        } catch (Updater.BadFile e) { /* expected */ }
        assertFalse(Updater.partFile(dir, other).exists());
        assertFalse(Updater.doneFile(dir, other).exists());
        assertEquals(null, Updater.ready(dir, other));
    }

    @Test
    public void rangeHeaderIsRead() {
        assertEquals(100, Updater.rangeStart("bytes 100-999/1000"));
        assertEquals(-1, Updater.rangeStart("bytes */1000"));
        assertEquals(-1, Updater.rangeStart(null));
    }
}
