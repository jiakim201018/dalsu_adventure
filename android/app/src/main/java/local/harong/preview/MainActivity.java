package local.harong.preview;

import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private AudioFocusRequest request;
    private AudioManager audio;
    private boolean hasFocusRequest;
    private final AudioManager.OnAudioFocusChangeListener focus = state -> {
        // Android may ask to lower the volume as WebView starts playing.
        // A duckable request must not cancel the child's active fingers.
        if (state == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) return;
        if (state == AudioManager.AUDIOFOCUS_LOSS) hasFocusRequest = false;
        dispatchFocus(state == AudioManager.AUDIOFOCUS_GAIN);
    };

    @Override public void onCreate(Bundle saved) {
        registerPlugin(HarongBackup.class);
        super.onCreate(saved);
        getWindow().getDecorView().setBackgroundColor(0xff1d4562);
        audio = getSystemService(AudioManager.class);
        if (Build.VERSION.SDK_INT >= 26) {
            request = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).build())
                .setOnAudioFocusChangeListener(focus).build();
        }
    }

    private void dispatchFocus(boolean gained) {
        if (getBridge() == null) return;
        getBridge().getWebView().post(() -> {
            if (getBridge() != null && !isDestroyed()) getBridge().getWebView().evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('harong-audio-focus',{detail:" + gained + "}))", null);
        });
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            if (!hasFocusRequest && audio != null) requestGameAudio();
            WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
            bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            bars.hide(WindowInsetsCompat.Type.systemBars());
        }
    }

    @Override public void onResume() {
        super.onResume();
        if (!hasFocusRequest) requestGameAudio();
    }

    private void requestGameAudio() {
        int result = Build.VERSION.SDK_INT >= 26
            ? audio.requestAudioFocus(request)
            : audio.requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
        hasFocusRequest = result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        dispatchFocus(hasFocusRequest);
    }

    @Override public void onPause() {
        if (Build.VERSION.SDK_INT >= 26) audio.abandonAudioFocusRequest(request);
        else audio.abandonAudioFocus(focus);
        hasFocusRequest = false;
        super.onPause();
    }
}
