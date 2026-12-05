package com.auratuner.app;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.lang.ref.WeakReference;

/**
 * Capacitor Plugin Bridge for Native Android Tanpura Foreground Service & Lock-Screen Media Bar.
 */
@CapacitorPlugin(
    name = "TanpuraMedia",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class TanpuraMediaPlugin extends Plugin {
    private static WeakReference<TanpuraMediaPlugin> instanceRef = new WeakReference<>(null);

    @Override
    public void load() {
        super.load();
        instanceRef = new WeakReference<>(this);
    }

    public static void emitStateChanged(boolean isPlaying, boolean isPaused, String rootKey) {
        TanpuraMediaPlugin instance = instanceRef.get();
        if (instance == null) return;
        JSObject data = new JSObject();
        data.put("isPlaying", isPlaying);
        data.put("isPaused", isPaused);
        data.put("rootKey", rootKey);
        instance.notifyListeners("tanpuraStateChanged", data);
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (getPermissionState("notifications") != PermissionState.GRANTED &&
                ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestPermissionForAlias("notifications", call, "notificationsPermissionCallback");
                return;
            }
        }
        launchServiceWithAction(TanpuraPlaybackService.ACTION_START, call);
    }

    @PermissionCallback
    private void notificationsPermissionCallback(PluginCall call) {
        // Even if notification permission was denied, Foreground Service audio still plays in standby.
        launchServiceWithAction(TanpuraPlaybackService.ACTION_START, call);
    }

    @PluginMethod
    public void pause(PluginCall call) {
        launchServiceWithAction(TanpuraPlaybackService.ACTION_PAUSE, call);
    }

    @PluginMethod
    public void resume(PluginCall call) {
        launchServiceWithAction(TanpuraPlaybackService.ACTION_RESUME, call);
    }

    @PluginMethod
    public void updateConfig(PluginCall call) {
        launchServiceWithAction(TanpuraPlaybackService.ACTION_UPDATE_CONFIG, call);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Intent intent = new Intent(getContext(), TanpuraPlaybackService.class);
        intent.setAction(TanpuraPlaybackService.ACTION_STOP);
        getContext().startService(intent);
        call.resolve();
    }

    private void launchServiceWithAction(String action, PluginCall call) {
        Intent intent = new Intent(getContext(), TanpuraPlaybackService.class);
        intent.setAction(action);

        String key = call.getString("key");
        String tuning = call.getString("tuning");
        String ragaName = call.getString("ragaName");
        Double volume = call.getDouble("volume");

        if (key != null) intent.putExtra(TanpuraPlaybackService.EXTRA_KEY, key);
        if (tuning != null) intent.putExtra(TanpuraPlaybackService.EXTRA_TUNING, tuning);
        if (ragaName != null) intent.putExtra(TanpuraPlaybackService.EXTRA_RAGA, ragaName);
        if (volume != null) intent.putExtra(TanpuraPlaybackService.EXTRA_VOLUME, volume.floatValue());

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            (TanpuraPlaybackService.ACTION_START.equals(action) || TanpuraPlaybackService.ACTION_RESUME.equals(action))) {
            ContextCompat.startForegroundService(getContext(), intent);
        } else {
            getContext().startService(intent);
        }
        call.resolve();
    }
}
