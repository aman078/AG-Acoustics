package com.auratuner.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;
import android.text.TextUtils;
import android.util.Log;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.media.app.NotificationCompat.MediaStyle;
import androidx.media.session.MediaButtonReceiver;

import java.util.HashMap;
import java.util.Map;

/**
 * Native Android Foreground Media Playback Service for Miraj Acoustic Tanpura.
 * Keeps seamless dual-player crossfading alive in phone standby/Doze mode and
 * surfaces rich lock-screen & notification shade playback controls.
 */
public class TanpuraPlaybackService extends Service {
    private static final String TAG = "TanpuraPlaybackService";
    private static final String CHANNEL_ID = "agsoft_tanpura_playback";
    private static final int NOTIFICATION_ID = 7071;

    public static final String ACTION_START = "com.auratuner.app.action.TANPURA_START";
    public static final String ACTION_PAUSE = "com.auratuner.app.action.TANPURA_PAUSE";
    public static final String ACTION_RESUME = "com.auratuner.app.action.TANPURA_RESUME";
    public static final String ACTION_TOGGLE = "com.auratuner.app.action.TANPURA_TOGGLE";
    public static final String ACTION_PREV_KEY = "com.auratuner.app.action.TANPURA_PREV_KEY";
    public static final String ACTION_NEXT_KEY = "com.auratuner.app.action.TANPURA_NEXT_KEY";
    public static final String ACTION_UPDATE_CONFIG = "com.auratuner.app.action.TANPURA_UPDATE_CONFIG";
    public static final String ACTION_STOP = "com.auratuner.app.action.TANPURA_STOP";

    public static final String EXTRA_KEY = "key";
    public static final String EXTRA_TUNING = "tuning";
    public static final String EXTRA_RAGA = "ragaName";
    public static final String EXTRA_VOLUME = "volume";

    private static final String[] CHROMATIC_KEYS = {
        "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"
    };

    private static final Map<String, String> KEY_TO_FILE = new HashMap<>();
    static {
        KEY_TO_FILE.put("C", "C.mp3");
        KEY_TO_FILE.put("C#", "CSharp.mp3");
        KEY_TO_FILE.put("Db", "CSharp.mp3");
        KEY_TO_FILE.put("D", "D.mp3");
        KEY_TO_FILE.put("D#", "DSharp.mp3");
        KEY_TO_FILE.put("Eb", "DSharp.mp3");
        KEY_TO_FILE.put("E", "E.mp3");
        KEY_TO_FILE.put("F", "F.mp3");
        KEY_TO_FILE.put("F#", "FSharp.mp3");
        KEY_TO_FILE.put("Gb", "FSharp.mp3");
        KEY_TO_FILE.put("G", "G.mp3");
        KEY_TO_FILE.put("G#", "GSharp.mp3");
        KEY_TO_FILE.put("Ab", "GSharp.mp3");
        KEY_TO_FILE.put("A", "A.mp3");
        KEY_TO_FILE.put("A#", "Bb.mp3");
        KEY_TO_FILE.put("Bb", "Bb.mp3");
        KEY_TO_FILE.put("B", "B.mp3");
    }

    private MediaSessionCompat mediaSession;
    private NotificationManager notificationManager;
    private AudioManager audioManager;
    private AudioFocusRequest audioFocusRequest;
    private PowerManager.WakeLock wakeLock;
    private Bitmap albumArtBitmap;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private Runnable crossfadeRunnable;
    private Runnable fadeStepRunnable;

    private MediaPlayer activePlayer;
    private MediaPlayer outgoingPlayer;

    private boolean isPlaying = false;
    private boolean isPaused = false;
    private String currentKey = "C";
    private String currentTuning = "Pa";
    private String currentRaga = "";
    private float targetVolume = 0.8f;

    @Override
    public void onCreate() {
        super.onCreate();
        notificationManager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        createNotificationChannel();

        try {
            albumArtBitmap = BitmapFactory.decodeResource(getResources(), R.mipmap.ic_launcher);
        } catch (Exception ignored) {}

        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "AGSoftAcoustics::TanpuraWakeLock");
            wakeLock.setReferenceCounted(false);
        }

        setupMediaSession();
    }

    private void setupMediaSession() {
        mediaSession = new MediaSessionCompat(this, "AGSoftTanpuraSession");
        mediaSession.setFlags(
            MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS |
            MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS
        );

        mediaSession.setCallback(new MediaSessionCompat.Callback() {
            @Override
            public void onPlay() {
                resumeOrStart();
            }

            @Override
            public void onPause() {
                pausePlayback();
            }

            @Override
            public void onStop() {
                stopPlaybackAndService();
            }

            @Override
            public void onSkipToPrevious() {
                stepKey(-1);
            }

            @Override
            public void onSkipToNext() {
                stepKey(1);
            }
        });

        mediaSession.setActive(true);
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && notificationManager != null) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "Tanpura & Riyaaz Playback",
                NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Lock-screen and notification controls for continuous Tanpura drone playback.");
            channel.setShowBadge(false);
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            notificationManager.createNotificationChannel(channel);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) {
            return START_NOT_STICKY;
        }

        MediaButtonReceiver.handleIntent(mediaSession, intent);
        String action = intent.getAction();
        if (action == null) action = ACTION_START;

        switch (action) {
            case ACTION_START: {
                readExtras(intent);
                startPlayback();
                break;
            }
            case ACTION_RESUME: {
                readExtras(intent);
                resumeOrStart();
                break;
            }
            case ACTION_PAUSE: {
                pausePlayback();
                break;
            }
            case ACTION_TOGGLE: {
                if (isPlaying) {
                    pausePlayback();
                } else {
                    resumeOrStart();
                }
                break;
            }
            case ACTION_PREV_KEY: {
                stepKey(-1);
                break;
            }
            case ACTION_NEXT_KEY: {
                stepKey(1);
                break;
            }
            case ACTION_UPDATE_CONFIG: {
                String oldKey = currentKey;
                readExtras(intent);
                applyVolume();
                if (isPlaying && !TextUtils.equals(oldKey, currentKey)) {
                    crossfadeToKey(currentKey);
                } else if (isPlaying || isPaused) {
                    updateMediaMetadata();
                    updateNotification(true);
                }
                break;
            }
            case ACTION_STOP: {
                stopPlaybackAndService();
                break;
            }
        }

        return START_NOT_STICKY;
    }

    private void readExtras(Intent intent) {
        if (intent.hasExtra(EXTRA_KEY)) {
            String key = intent.getStringExtra(EXTRA_KEY);
            if (!TextUtils.isEmpty(key)) currentKey = normalizeKey(key);
        }
        if (intent.hasExtra(EXTRA_TUNING)) {
            String tuning = intent.getStringExtra(EXTRA_TUNING);
            if (!TextUtils.isEmpty(tuning)) currentTuning = tuning;
        }
        if (intent.hasExtra(EXTRA_RAGA)) {
            String raga = intent.getStringExtra(EXTRA_RAGA);
            if (raga != null) currentRaga = raga;
        }
        if (intent.hasExtra(EXTRA_VOLUME)) {
            float vol = intent.getFloatExtra(EXTRA_VOLUME, targetVolume);
            targetVolume = Math.max(0f, Math.min(1f, vol));
        }
    }

    private String normalizeKey(String key) {
        switch (key) {
            case "Db": return "C#";
            case "Eb": return "D#";
            case "Gb": return "F#";
            case "Ab": return "G#";
            case "Bb": return "A#";
            default: return KEY_TO_FILE.containsKey(key) ? key : "C";
        }
    }

    private void startPlayback() {
        requestAudioFocus();
        acquireWakeLock();
        releaseAllPlayers();
        cancelCrossfadeTimers();

        isPlaying = true;
        isPaused = false;

        activePlayer = createPlayerForKey(currentKey, targetVolume);
        if (activePlayer != null) {
            activePlayer.start();
            scheduleNextCrossfade(activePlayer);
        }

        updatePlaybackState(PlaybackStateCompat.STATE_PLAYING);
        updateMediaMetadata();
        promoteForeground();
        TanpuraMediaPlugin.emitStateChanged(true, false, currentKey);
    }

    private void resumeOrStart() {
        if (isPaused && activePlayer != null) {
            requestAudioFocus();
            acquireWakeLock();
            isPlaying = true;
            isPaused = false;
            try {
                activePlayer.setVolume(targetVolume, targetVolume);
                activePlayer.start();
                scheduleNextCrossfade(activePlayer);
            } catch (Exception e) {
                startPlayback();
                return;
            }
            updatePlaybackState(PlaybackStateCompat.STATE_PLAYING);
            updateMediaMetadata();
            promoteForeground();
            TanpuraMediaPlugin.emitStateChanged(true, false, currentKey);
        } else {
            startPlayback();
        }
    }

    private void pausePlayback() {
        if (!isPlaying && isPaused) return;
        isPlaying = false;
        isPaused = true;
        cancelCrossfadeTimers();

        try {
            if (activePlayer != null && activePlayer.isPlaying()) {
                activePlayer.pause();
            }
        } catch (Exception ignored) {}

        releasePlayerSafe(outgoingPlayer);
        outgoingPlayer = null;
        releaseWakeLock();

        updatePlaybackState(PlaybackStateCompat.STATE_PAUSED);
        updateMediaMetadata();
        updateNotification(true);
        TanpuraMediaPlugin.emitStateChanged(false, true, currentKey);
    }

    private void stopPlaybackAndService() {
        isPlaying = false;
        isPaused = false;
        cancelCrossfadeTimers();
        releaseAllPlayers();
        abandonAudioFocus();
        releaseWakeLock();

        updatePlaybackState(PlaybackStateCompat.STATE_STOPPED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE);
        } else {
            stopForeground(true);
        }
        TanpuraMediaPlugin.emitStateChanged(false, false, currentKey);
        stopSelf();
    }

    private void stepKey(int delta) {
        int currentIndex = 0;
        for (int i = 0; i < CHROMATIC_KEYS.length; i++) {
            if (CHROMATIC_KEYS[i].equals(currentKey)) {
                currentIndex = i;
                break;
            }
        }
        int nextIndex = (currentIndex + delta + CHROMATIC_KEYS.length) % CHROMATIC_KEYS.length;
        currentKey = CHROMATIC_KEYS[nextIndex];

        if (isPlaying) {
            crossfadeToKey(currentKey);
        } else {
            // Prepare new key buffer when paused
            releaseAllPlayers();
            isPaused = false;
            startPlayback();
            return;
        }

        updateMediaMetadata();
        updateNotification(true);
        TanpuraMediaPlugin.emitStateChanged(isPlaying, isPaused, currentKey);
    }

    private void crossfadeToKey(String key) {
        cancelCrossfadeTimers();
        final MediaPlayer oldPlayer = activePlayer;
        releasePlayerSafe(outgoingPlayer);
        outgoingPlayer = oldPlayer;

        activePlayer = createPlayerForKey(key, 0f);
        if (activePlayer != null) {
            activePlayer.start();
            scheduleNextCrossfade(activePlayer);
            runCrossfadeRamp(outgoingPlayer, activePlayer, 450);
        } else {
            releasePlayerSafe(outgoingPlayer);
            outgoingPlayer = null;
        }
    }

    private MediaPlayer createPlayerForKey(String key, float initialVolume) {
        String fileName = KEY_TO_FILE.get(key);
        if (fileName == null) fileName = "C.mp3";
        MediaPlayer mp = new MediaPlayer();
        try (AssetFileDescriptor afd = getAssets().openFd("public/audio/tanpura/" + fileName)) {
            mp.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
            );
            mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
            mp.prepare();
            mp.setVolume(initialVolume, initialVolume);
            return mp;
        } catch (Exception e) {
            Log.e(TAG, "Error loading tanpura audio asset for key: " + key, e);
            mp.release();
            return null;
        }
    }

    private void scheduleNextCrossfade(final MediaPlayer player) {
        if (!isPlaying || player == null) return;
        int duration = 18000;
        try {
            duration = player.getDuration();
        } catch (Exception ignored) {}

        final int overlapMs = Math.min(2400, (int) (duration * 0.15));
        int currentPos = 0;
        try {
            currentPos = player.getCurrentPosition();
        } catch (Exception ignored) {}

        long delayMs = Math.max(1000L, (long) duration - overlapMs - currentPos);
        crossfadeRunnable = () -> {
            if (!isPlaying) return;
            releasePlayerSafe(outgoingPlayer);
            outgoingPlayer = activePlayer;

            activePlayer = createPlayerForKey(currentKey, 0f);
            if (activePlayer != null) {
                activePlayer.start();
                scheduleNextCrossfade(activePlayer);
                runCrossfadeRamp(outgoingPlayer, activePlayer, overlapMs);
            }
        };
        handler.postDelayed(crossfadeRunnable, delayMs);
    }

    private void runCrossfadeRamp(final MediaPlayer outPlayer, final MediaPlayer inPlayer, int durationMs) {
        final int steps = Math.max(5, durationMs / 100);
        final long stepDelay = Math.max(40L, durationMs / steps);
        final int[] currentStep = {0};

        fadeStepRunnable = new Runnable() {
            @Override
            public void run() {
                currentStep[0]++;
                float ratio = Math.min(1f, (float) currentStep[0] / steps);

                try {
                    if (inPlayer != null && isPlaying) {
                        float inVol = targetVolume * ratio;
                        inPlayer.setVolume(inVol, inVol);
                    }
                } catch (Exception ignored) {}

                try {
                    if (outPlayer != null) {
                        float outVol = targetVolume * (1f - ratio);
                        outPlayer.setVolume(outVol, outVol);
                    }
                } catch (Exception ignored) {}

                if (currentStep[0] < steps && (isPlaying || outPlayer != null)) {
                    handler.postDelayed(this, stepDelay);
                } else {
                    if (outPlayer != null && outPlayer != activePlayer) {
                        releasePlayerSafe(outPlayer);
                        if (outgoingPlayer == outPlayer) outgoingPlayer = null;
                    }
                }
            }
        };
        handler.post(fadeStepRunnable);
    }

    private void applyVolume() {
        try {
            if (activePlayer != null) {
                activePlayer.setVolume(targetVolume, targetVolume);
            }
        } catch (Exception ignored) {}
    }

    private void cancelCrossfadeTimers() {
        if (crossfadeRunnable != null) {
            handler.removeCallbacks(crossfadeRunnable);
            crossfadeRunnable = null;
        }
        if (fadeStepRunnable != null) {
            handler.removeCallbacks(fadeStepRunnable);
            fadeStepRunnable = null;
        }
    }

    private void releaseAllPlayers() {
        releasePlayerSafe(activePlayer);
        activePlayer = null;
        releasePlayerSafe(outgoingPlayer);
        outgoingPlayer = null;
    }

    private void releasePlayerSafe(MediaPlayer mp) {
        if (mp != null) {
            try {
                if (mp.isPlaying()) mp.stop();
            } catch (Exception ignored) {}
            try {
                mp.release();
            } catch (Exception ignored) {}
        }
    }

    private void promoteForeground() {
        Notification notification = buildNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private void updateNotification(boolean forceNotify) {
        if (forceNotify && notificationManager != null) {
            notificationManager.notify(NOTIFICATION_ID, buildNotification());
        }
    }

    private void updatePlaybackState(int state) {
        if (mediaSession == null) return;
        long actions = PlaybackStateCompat.ACTION_PLAY
            | PlaybackStateCompat.ACTION_PAUSE
            | PlaybackStateCompat.ACTION_PLAY_PAUSE
            | PlaybackStateCompat.ACTION_STOP
            | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS
            | PlaybackStateCompat.ACTION_SKIP_TO_NEXT;

        mediaSession.setPlaybackState(
            new PlaybackStateCompat.Builder()
                .setActions(actions)
                .setState(state, PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN, isPlaying ? 1.0f : 0f)
                .build()
        );
    }

    private void updateMediaMetadata() {
        if (mediaSession == null) return;
        String subtitle = TextUtils.isEmpty(currentRaga)
            ? ("Concert Miraj • " + currentTuning + " Tuning")
            : (currentRaga + " • " + currentTuning + " Tuning");

        MediaMetadataCompat.Builder builder = new MediaMetadataCompat.Builder()
            .putString(MediaMetadataCompat.METADATA_KEY_TITLE, "Tanpura Drone • Key " + currentKey + " (Sa)")
            .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, "AGSoft Acoustics • " + subtitle)
            .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, "Riyaaz Acoustic Suite")
            .putLong(MediaMetadataCompat.METADATA_KEY_DURATION, -1);

        if (albumArtBitmap != null) {
            builder.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, albumArtBitmap);
        }

        mediaSession.setMetadata(builder.build());
    }

    private Notification buildNotification() {
        Intent openAppIntent = new Intent(this, MainActivity.class);
        openAppIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent contentIntent = PendingIntent.getActivity(this, 0, openAppIntent, pendingFlags);

        PendingIntent prevIntent = serviceActionIntent(ACTION_PREV_KEY, 101);
        PendingIntent toggleIntent = serviceActionIntent(ACTION_TOGGLE, 102);
        PendingIntent nextIntent = serviceActionIntent(ACTION_NEXT_KEY, 103);
        PendingIntent stopIntent = serviceActionIntent(ACTION_STOP, 104);

        String title = "Tanpura Drone • Key " + currentKey + " (" + currentTuning + ")";
        String text = TextUtils.isEmpty(currentRaga)
            ? (isPlaying ? "Playing Concert Miraj Drone" : "Paused • Tap Play to resume")
            : (currentRaga + (isPlaying ? " • Playing in Standby" : " • Paused"));

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_tanpura_stat)
            .setContentTitle(title)
            .setContentText(text)
            .setSubText("AGSoft Acoustics")
            .setContentIntent(contentIntent)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOngoing(isPlaying)
            .setOnlyAlertOnce(true)
            .addAction(android.R.drawable.ic_media_previous, "Prev Key", prevIntent)
            .addAction(
                isPlaying ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                isPlaying ? "Pause" : "Play",
                toggleIntent
            )
            .addAction(android.R.drawable.ic_media_next, "Next Key", nextIntent)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Stop", stopIntent)
            .setStyle(
                new MediaStyle()
                    .setMediaSession(mediaSession.getSessionToken())
                    .setShowActionsInCompactView(0, 1, 2)
            );

        if (albumArtBitmap != null) {
            builder.setLargeIcon(albumArtBitmap);
        }

        return builder.build();
    }

    private PendingIntent serviceActionIntent(String action, int requestCode) {
        Intent intent = new Intent(this, TanpuraPlaybackService.class);
        intent.setAction(action);
        return PendingIntent.getService(
            this,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private final AudioManager.OnAudioFocusChangeListener focusChangeListener = focusChange -> {
        switch (focusChange) {
            case AudioManager.AUDIOFOCUS_LOSS:
                pausePlayback();
                break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT:
                pausePlayback();
                break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK:
                try {
                    if (activePlayer != null) {
                        float duckVol = targetVolume * 0.25f;
                        activePlayer.setVolume(duckVol, duckVol);
                    }
                } catch (Exception ignored) {}
                break;
            case AudioManager.AUDIOFOCUS_GAIN:
                applyVolume();
                break;
        }
    };

    private void requestAudioFocus() {
        if (audioManager == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (audioFocusRequest == null) {
                audioFocusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                    .setAudioAttributes(
                        new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                            .build()
                    )
                    .setOnAudioFocusChangeListener(focusChangeListener)
                    .build();
            }
            audioManager.requestAudioFocus(audioFocusRequest);
        } else {
            audioManager.requestAudioFocus(
                focusChangeListener,
                AudioManager.STREAM_MUSIC,
                AudioManager.AUDIOFOCUS_GAIN
            );
        }
    }

    private void abandonAudioFocus() {
        if (audioManager == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && audioFocusRequest != null) {
            audioManager.abandonAudioFocusRequest(audioFocusRequest);
        } else {
            audioManager.abandonAudioFocus(focusChangeListener);
        }
    }

    private void acquireWakeLock() {
        try {
            if (wakeLock != null && !wakeLock.isHeld()) {
                wakeLock.acquire(4 * 60 * 60 * 1000L); // Up to 4 hours continuous riyaz session
            }
        } catch (Exception ignored) {}
    }

    private void releaseWakeLock() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        } catch (Exception ignored) {}
    }

    @Override
    public void onDestroy() {
        cancelCrossfadeTimers();
        releaseAllPlayers();
        abandonAudioFocus();
        releaseWakeLock();
        if (mediaSession != null) {
            mediaSession.setActive(false);
            mediaSession.release();
        }
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
