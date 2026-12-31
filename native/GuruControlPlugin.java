package __PKG__;

import android.content.Intent;
import android.provider.Settings;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "GuruControl")
public class GuruControlPlugin extends Plugin {
    @PluginMethod public void run(PluginCall call) {
        if (GuruControlService.instance == null) { call.reject("पहले अनुमति चालू करें।"); return; }
        GuruControlService.instance.run(call.getArray("steps"));
        call.resolve();
    }
    @PluginMethod public void stop(PluginCall call) {
        if (GuruControlService.instance != null) GuruControlService.instance.stop();
        call.resolve();
    }
    @PluginMethod public void settings(PluginCall call) {
        getActivity().startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
        call.resolve();
    }
}
