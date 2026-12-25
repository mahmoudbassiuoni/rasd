package com.mahmoud.rasd;

import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.os.Handler;
import android.os.HandlerThread;

import org.json.JSONArray;

import java.util.HashMap;

/**
 * Scan sounds on the alarm channel, so they are heard with the media volume at zero and with the phone on silent.
 * The alarm volume is raised to the top for the length of the sound and then put back as it was.
 * A sound is a list of notes: [pitch, start, length, wave, loudness, end pitch].
 */
final class Sounds {
    private static final int RATE = 44100;
    private static final String PREFS = "rasd_sound", WAS = "alarmWas";
    private static final HashMap<String, short[]> cache = new HashMap<>();
    private static Handler handler;
    private static AudioTrack track;
    private static Runnable back;

    private static synchronized Handler handler() {
        if (handler == null) {
            HandlerThread t = new HandlerThread("rasd-sound");
            t.start();
            handler = new Handler(t.getLooper());
        }
        return handler;
    }

    static void play(Context c, final String notes) {
        final Context app = c.getApplicationContext();
        handler().post(() -> {
            try {
                start(app, notes);
            } catch (Exception e) {
                end(app);
            }
        });
    }

    /** Puts the alarm volume back if the app was closed in the middle of a sound. */
    static void restore(Context c) {
        final Context app = c.getApplicationContext();
        handler().post(() -> end(app));
    }

    private static void start(Context app, String notes) throws Exception {
        short[] pcm = cache.get(notes);
        if (pcm == null) {
            pcm = render(new JSONArray(notes));
            if (cache.size() > 60) cache.clear();
            cache.put(notes, pcm);
        }
        if (pcm.length == 0) return;
        if (back != null) handler().removeCallbacks(back);
        release();
        AudioManager am = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
        SharedPreferences p = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            int now = am.getStreamVolume(AudioManager.STREAM_ALARM), max = am.getStreamMaxVolume(AudioManager.STREAM_ALARM);
            if (now < max) {
                if (!p.contains(WAS)) p.edit().putInt(WAS, now).commit();
                am.setStreamVolume(AudioManager.STREAM_ALARM, max, 0);
            }
        } catch (Exception ignored) {
            // some Do Not Disturb settings refuse the change; the sound still plays at the current alarm volume
        }
        track = load(pcm);
        track.play();
        back = () -> end(app);
        handler().postDelayed(back, pcm.length * 1000L / RATE + 300);
    }

    /** A short quiet cue at the alarm volume as it is; nothing while the phone is on silent or vibrate. */
    static void chime(Context c, final String notes) {
        final Context app = c.getApplicationContext();
        handler().post(() -> {
            try {
                AudioManager am = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
                if (am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) return;
                short[] loud = render(new JSONArray(notes)), soft = new short[loud.length];
                if (soft.length == 0) return;
                for (int i = 0; i < soft.length; i++) soft[i] = (short) (loud[i] * 0.3f);
                final AudioTrack cue = load(soft);
                cue.play();
                handler().postDelayed(cue::release, soft.length * 1000L / RATE + 200);
            } catch (Exception ignored) {
            }
        });
    }

    private static AudioTrack load(short[] pcm) {
        AudioTrack t = new AudioTrack.Builder()
                .setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build())
                .setAudioFormat(new AudioFormat.Builder()
                        .setSampleRate(RATE)
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build())
                .setTransferMode(AudioTrack.MODE_STATIC)
                .setBufferSizeInBytes(pcm.length * 2)
                .build();
        t.write(pcm, 0, pcm.length);
        return t;
    }

    private static void release() {
        if (track == null) return;
        try {
            track.stop();
        } catch (Exception ignored) {
        }
        track.release();
        track = null;
    }

    private static void end(Context app) {
        release();
        SharedPreferences p = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!p.contains(WAS)) return;
        try {
            AudioManager am = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
            am.setStreamVolume(AudioManager.STREAM_ALARM, p.getInt(WAS, 0), 0);
            p.edit().remove(WAS).commit();
        } catch (Exception ignored) {
        }
    }

    /** Draws the notes into samples, then brings the loudest point to the top of the range. */
    private static short[] render(JSONArray notes) throws Exception {
        double total = 0;
        for (int i = 0; i < notes.length(); i++) {
            JSONArray n = notes.getJSONArray(i);
            total = Math.max(total, n.getDouble(1) + n.getDouble(2));
        }
        if (total <= 0) return new short[0];
        total = Math.min(total, 3);
        float[] mix = new float[(int) ((total + 0.05) * RATE)];
        for (int i = 0; i < notes.length(); i++) {
            JSONArray n = notes.getJSONArray(i);
            double f = n.getDouble(0), at = n.getDouble(1), len = n.getDouble(2), v = n.getDouble(4);
            double to = n.length() > 5 ? n.getDouble(5) : f;
            String wave = n.getString(3);
            int first = (int) (at * RATE), count = (int) (len * RATE);
            double phase = 0;
            for (int s = 0; s < count && first + s < mix.length; s++) {
                double sec = s / (double) RATE;
                double pitch = to == f ? f : f * Math.pow(to / f, sec / len);
                phase += 2 * Math.PI * pitch / RATE;
                double attack = 0.006;
                double gain = sec < attack
                        ? 0.001 * Math.pow(v / 0.001, sec / attack)
                        : v * Math.pow(0.001 / v, (sec - attack) / Math.max(0.001, len - attack));
                mix[first + s] += (float) (gain * shape(wave, phase));
            }
        }
        float peak = 0;
        for (float x : mix) peak = Math.max(peak, Math.abs(x));
        short[] out = new short[mix.length];
        if (peak == 0) return out;
        double top = Math.tanh(1.5);
        for (int i = 0; i < mix.length; i++) out[i] = (short) (Math.tanh(1.5 * mix[i] / peak) / top * 32000);
        return out;
    }

    private static double shape(String wave, double p) {
        switch (wave) {
            case "triangle":
                return 2 / Math.PI * Math.asin(Math.sin(p));
            case "square": // rounded: the first three parts only, so it is bright without being harsh
                return Math.sin(p) + Math.sin(3 * p) / 3 + Math.sin(5 * p) / 5;
            default:
                return Math.sin(p);
        }
    }
}
