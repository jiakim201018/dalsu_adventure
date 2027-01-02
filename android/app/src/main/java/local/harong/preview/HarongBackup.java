package local.harong.preview;

import android.app.Activity;
import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

// Storage Access Framework: the parent chooses a single file. No storage permission.
@CapacitorPlugin(name = "HarongBackup")
public class HarongBackup extends Plugin {
    @PluginMethod public void write(PluginCall call) {
        String text = call.getString("json");
        if (text == null || text.length() > 262144) {
            call.reject("Invalid backup");
            return;
        }
        Intent create = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, "harong-save.json");
        startActivityForResult(call, create, "onDestination");
    }

    @ActivityCallback private void onDestination(PluginCall call, ActivityResult result) {
        Intent intent = result.getData();
        if (call == null) return;
        JSObject answer = new JSObject();
        if (result.getResultCode() != Activity.RESULT_OK || intent == null || intent.getData() == null) {
            answer.put("saved", false);
            call.resolve(answer);
            return;
        }
        try (OutputStream out = getContext().getContentResolver().openOutputStream(intent.getData(), "wt")) {
            if (out == null) throw new IOException();
            out.write(call.getString("json").getBytes(StandardCharsets.UTF_8));
        } catch (IOException | SecurityException e) {
            call.reject("Backup failed");
            return;
        }
        answer.put("saved", true);
        call.resolve(answer);
    }
}
