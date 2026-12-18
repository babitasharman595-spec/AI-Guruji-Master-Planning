#!/usr/bin/env python3
"""Patch the Capacitor-generated android/ project so AI Guruji can run commands in Termux.

Runs in CI right after `npx cap add android`. Safe to run more than once.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path("android/app/src/main")

# 1) AndroidManifest.xml: RUN_COMMAND permission + queries for Termux
manifest = ROOT / "AndroidManifest.xml"
text = manifest.read_text(encoding="utf-8")
if "com.termux.permission.RUN_COMMAND" not in text:
    addition = (
        '    <uses-permission android:name="com.termux.permission.RUN_COMMAND" />\n'
        "    <queries>\n"
        '        <package android:name="com.termux" />\n'
        "    </queries>\n"
    )
    text = text.replace("</manifest>", addition + "</manifest>")
    manifest.write_text(text, encoding="utf-8")
    print("Manifest patched")
else:
    print("Manifest already patched")

# 2) MainActivity.java: Termux RUN_COMMAND + JS bridge (window.AndroidTermux.run)
matches = list(ROOT.glob("java/**/MainActivity.java"))
if not matches:
    sys.exit("MainActivity.java not found")
main_activity = matches[0]
pkg = re.search(r"^package\s+([\w.]+);", main_activity.read_text(encoding="utf-8"), re.M).group(1)

JAVA = """package __PKG__;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final String TERMUX_PERMISSION = "com.termux.permission.RUN_COMMAND";
    private static final int TERMUX_REQUEST = 7421;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // JS bridge: window.AndroidTermux.run("command")
        getBridge().getWebView().addJavascriptInterface(new TermuxBridge(this), "AndroidTermux");

        if (checkSelfPermission(TERMUX_PERMISSION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{TERMUX_PERMISSION}, TERMUX_REQUEST);
        } else {
            runInTermux(this, "echo ok > ~/test.txt");
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == TERMUX_REQUEST && grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            runInTermux(this, "echo ok > ~/test.txt");
        }
    }

    public void runInTermux(Context ctx, String cmd) {
        try {
            Intent i = new Intent("com.termux.RUN_COMMAND");
            i.setClassName("com.termux", "com.termux.app.RunCommandService");
            i.putExtra("com.termux.RUN_COMMAND_PATH", "/data/data/com.termux/files/usr/bin/bash");
            i.putExtra("com.termux.RUN_COMMAND_ARGUMENTS", new String[]{"-c", cmd});
            i.putExtra("com.termux.RUN_COMMAND_WORKDIR", "/data/data/com.termux/files/home");
            i.putExtra("com.termux.RUN_COMMAND_BACKGROUND", true);
            ctx.startService(i);
        } catch (SecurityException e) {
            Log.e("AIGuruji", "RUN_COMMAND permission missing", e);
            Toast.makeText(ctx, "Termux permission Allow karein", Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Log.e("AIGuruji", "Termux did not start", e);
        }
    }

    public static class TermuxBridge {
        private final MainActivity activity;

        TermuxBridge(MainActivity activity) {
            this.activity = activity;
        }

        @JavascriptInterface
        public void run(String cmd) {
            activity.runInTermux(activity, cmd);
        }
    }
}
"""

main_activity.write_text(JAVA.replace("__PKG__", pkg), encoding="utf-8")
print("MainActivity patched:", main_activity)
