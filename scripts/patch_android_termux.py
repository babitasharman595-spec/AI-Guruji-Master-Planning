#!/usr/bin/env python3
"""Fail-closed Android manifest cleanup without partial mutation on unsafe input."""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path("android/app/src/main")
manifest = ROOT / "AndroidManifest.xml"

# Preflight every required source file and security marker before writing anything.
if not manifest.exists():
    sys.exit("android project not generated yet: " + str(manifest))

matches = list(ROOT.glob("java/**/MainActivity.java"))
if not matches:
    sys.exit("MainActivity.java not found")
if len(matches) != 1:
    sys.exit("SECURITY_BLOCKED: expected exactly one MainActivity.java")

manifest_text = manifest.read_text(encoding="utf-8")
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
        "No files were modified; regenerate the Android platform from a clean Capacitor template."
    )

# All security preflight checks passed; mutations may now begin.
manifest_text = re.sub(
    r"""^\\s*<uses-permission\\s+android:name=["']com\\.termux\\.permission\\.RUN_COMMAND["']\\s*/>\\s*\\n?""",
    "",
    manifest_text,
    flags=re.MULTILINE,
)
manifest_text = re.sub(
    r"""\\s*<queries>\\s*<package\\s+android:name=["']com\\.termux["']\\s*/>\\s*</queries>""",
    "",
    manifest_text,
    flags=re.DOTALL,
)
manifest.write_text(manifest_text, encoding="utf-8")

ks_src = pathlib.Path("signing/debug.keystore.b64")
if ks_src.exists():
    dest = pathlib.Path.home() / ".android" / "debug.keystore"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(base64.b64decode(ks_src.read_text(encoding="utf-8").strip(), validate=True))
    print("Fixed debug keystore restored:", dest)
else:
    print("signing/debug.keystore.b64 not found; default debug key will be used")

print("SECURITY PASS: preflight completed; no JavaScript-to-Termux command bridge found.")
