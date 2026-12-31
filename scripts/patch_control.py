"""Add the phone-control accessibility service to the generated android/ project."""
import json
import pathlib

pkg = json.loads(pathlib.Path("capacitor.config.json").read_text())["appId"]
main = pathlib.Path("android/app/src/main")
java = main / "java" / pkg.replace(".", "/")
for src in pathlib.Path("native").glob("*.java"):
    (java / src.name).write_text(src.read_text(encoding="utf-8").replace("__PKG__", pkg), encoding="utf-8")

# Termux वाला MainActivity बना रहे, बस प्लगइन जुड़े
activity = java / "MainActivity.java"
code = activity.read_text(encoding="utf-8")
if "GuruControlPlugin" not in code:
    if "super.onCreate(" in code:
        code = code.replace("super.onCreate(", "registerPlugin(GuruControlPlugin.class);\n        super.onCreate(", 1)
    else:
        code = code.replace("extends BridgeActivity {", "extends BridgeActivity {\n    @Override public void onCreate(android.os.Bundle state) {\n        registerPlugin(GuruControlPlugin.class);\n        super.onCreate(state);\n    }\n", 1)
    activity.write_text(code, encoding="utf-8")

(main / "res/xml").mkdir(parents=True, exist_ok=True)
(main / "res/xml/guru_control.xml").write_text(
    '<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android" '
    'android:accessibilityEventTypes="typeWindowStateChanged" android:accessibilityFeedbackType="feedbackGeneric" '
    'android:canRetrieveWindowContent="true" />\n')

manifest = main / "AndroidManifest.xml"
text = manifest.read_text(encoding="utf-8")
if "GuruControlService" not in text:
    service = ('<service android:name=".GuruControlService" android:exported="false" '
               'android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">'
               '<intent-filter><action android:name="android.accessibilityservice.AccessibilityService" /></intent-filter>'
               '<meta-data android:name="android.accessibilityservice" android:resource="@xml/guru_control" /></service>\n')
    queries = ('<queries><intent><action android:name="android.intent.action.MAIN" />'
               '<category android:name="android.intent.category.LAUNCHER" /></intent></queries>\n')
    text = text.replace("</application>", service + "</application>").replace("</manifest>", queries + "</manifest>")
    manifest.write_text(text, encoding="utf-8")
