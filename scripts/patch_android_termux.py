#!/usr/bin/env python3
"""Keep Android debug signing reproducible without exposing arbitrary Termux commands.

This hook deliberately does NOT install a JavaScript-to-Termux bridge.
If a previously patched Android project is reused, fail closed and require a
fresh Capacitor-generated Android project rather than leaving the old bridge active.
"""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path("android/app/src/main")

# Preserve the existing debug signing behavior.
ks_src = pathlib.Path("signing/debug.keystore.b64")
if ks_src.exists():
    dest = pathlib.Path.home() / ".android" / "debug.keystore"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(base64.b64decode(ks_src.read_text(encoding="utf-8").strip()))
    print("Fixed debug keystore restored:", dest)
else:
    print("signing/debug.keystore.b64 not found; default debug key will be used")

manifest = ROOT / "AndroidManifest.xml"
if not manifest.exists():
    sys.exit("android project not generated yet: " + str(manifest))

manifest_text = manifest.read_text(encoding="utf-8")
manifest_text = re.sub(
    r"^\\s*<uses-permission\\s+android:name=[\"']com\\.termux\\.permission\\.RUN_COMMAND[\"']\\s*/>\\s*\\n?",
    "",
    manifest_text,
    flags=re.MULTILINE,
)
manifest_text = re.sub(
    r"\\s*<queries>\\s*<package\\s+android:name=[\"']com\\.termux[\"']\\s*/>\\s*</queries>",
    "",
    manifest_text,
    flags=re.DOTALL,
)
manifest.write_text(manifest_text, encoding="utf-8")

matches = list(ROOT.glob("java/**/MainActivity.java"))
if not matches:
    sys.exit("MainActivity.java not found")

main_activity = matches[0]
java_text = main_activity.read_text(encoding="utf-8")
blocked_markers = (
    "TermuxBridge",
    "AndroidTermux",
    "runInTermux",
    "com.termux.RUN_COMMAND",
)
if any(marker in java_text for marker in blocked_markers):
    sys.exit(
        "SECURITY_BLOCKED: existing MainActivity contains a Termux command bridge. "
        "Regenerate the Android platform from a clean Capacitor template before building."
    )

print("SECURITY PASS: no AI Guruji JavaScript-to-Termux command bridge was installed.")
