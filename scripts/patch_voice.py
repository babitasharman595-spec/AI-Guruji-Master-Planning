#!/usr/bin/env python3
"""Add microphone permission and speech service visibility to the generated Android manifest."""
import pathlib

manifest = pathlib.Path("android/app/src/main/AndroidManifest.xml")
text = manifest.read_text(encoding="utf-8")
if "android.speech.RecognitionService" not in text:
    addition = (
        '    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n'
        '    <queries>\n'
        '        <intent><action android:name="android.speech.RecognitionService" /></intent>\n'
        '        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>\n'
        '    </queries>\n'
    )
    manifest.write_text(text.replace("</manifest>", addition + "</manifest>"), encoding="utf-8")

import runpy
runpy.run_path("scripts/patch_control.py")
