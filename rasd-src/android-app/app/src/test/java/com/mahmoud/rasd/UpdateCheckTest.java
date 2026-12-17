package com.mahmoud.rasd;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

import org.junit.Test;

/** The in-app updater installs a downloaded APK only when its SHA-256 matches version.json. */
public class UpdateCheckTest {

    private static File fileWith(String text) throws Exception {
        File f = File.createTempFile("rasd", ".apk");
        f.deleteOnExit();
        try (FileOutputStream os = new FileOutputStream(f)) {
            os.write(text.getBytes(StandardCharsets.UTF_8));
        }
        return f;
    }

    // SHA-256 of the three bytes "abc"
    private static final String ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";

    @Test
    public void matchingHashIsAccepted() throws Exception {
        assertTrue(MainActivity.sha256Ok(fileWith("abc"), ABC));
        assertTrue(MainActivity.sha256Ok(fileWith("abc"), " " + ABC.toUpperCase() + "\n"));
    }

    @Test
    public void wrongOrMissingHashIsRefused() throws Exception {
        File f = fileWith("abd");
        assertFalse(MainActivity.sha256Ok(f, ABC));
        assertFalse(MainActivity.sha256Ok(f, ""));
        assertFalse(MainActivity.sha256Ok(f, null));
        assertFalse(MainActivity.sha256Ok(new File(f.getPath() + ".missing"), ABC));
    }
}
