#!/usr/bin/env python3
"""Add the floating AI Guruji accessibility agent to the generated Android project."""
import pathlib
import shutil

main = pathlib.Path("android/app/src/main")
java = main / "java/com/aiguruji/agent"
java.mkdir(parents=True, exist_ok=True)
for name in ("GuruAgentService.java", "GuruBrainService.java", "GuruAutoService.java"):
    shutil.copy("native/" + name, java)

xml = main / "res/xml"
xml.mkdir(parents=True, exist_ok=True)
(xml / "guru_agent.xml").write_text(
    '<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"\n'
    '    android:accessibilityEventTypes="typeWindowStateChanged"\n'
    '    android:accessibilityFeedbackType="feedbackGeneric"\n'
    '    android:accessibilityFlags="flagRetrieveInteractiveWindows"\n'
    '    android:canRetrieveWindowContent="true" />\n', encoding="utf-8")

manifest = main / "AndroidManifest.xml"
text = manifest.read_text(encoding="utf-8")
if "android.accessibilityservice.AccessibilityService" not in text:
    service = (
        '    <service android:name="com.aiguruji.agent.GuruAutoService" android:label="AI Guruji Agent"\n'
        '        android:exported="false" android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">\n'
        '        <intent-filter><action android:name="android.accessibilityservice.AccessibilityService" /></intent-filter>\n'
        '        <meta-data android:name="android.accessibilityservice" android:resource="@xml/guru_agent" />\n'
        '    </service>\n    </application>')
    manifest.write_text(text.replace("</application>", service), encoding="utf-8")
