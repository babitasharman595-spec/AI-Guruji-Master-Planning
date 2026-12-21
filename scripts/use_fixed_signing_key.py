#!/usr/bin/env python3
"""Install the project's fixed debug signing key (CI only).

Every APK must carry the same signature, otherwise Android refuses to install it over
the existing app ("package conflicts with an existing package"). The CI build generates
the Android project fresh each time, so Gradle would otherwise create a new random
debug key on every run. This script runs as a Capacitor "after" hook, before Gradle,
and puts signing/debug.keystore.b64 at ~/.android/debug.keystore, where Gradle's
debug signing looks first.

It only acts when CI=true so it never overwrites a developer's own local debug key.
"""
import base64
import os
import sys
from pathlib import Path

if os.environ.get("CI", "").lower() != "true":
    print("use_fixed_signing_key: not CI, skipping")
    sys.exit(0)

src = Path(__file__).resolve().parent.parent / "signing" / "debug.keystore.b64"
if not src.is_file():
    print("use_fixed_signing_key: signing/debug.keystore.b64 not found", file=sys.stderr)
    sys.exit(1)

dest = Path.home() / ".android" / "debug.keystore"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_bytes(base64.b64decode(src.read_text().strip()))
print(f"use_fixed_signing_key: installed fixed debug key at {dest} ({dest.stat().st_size} bytes)")
