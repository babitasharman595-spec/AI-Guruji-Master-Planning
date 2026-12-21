# signing/

`debug.keystore.b64` is the one fixed debug signing key for AI Guruji.
Every APK must be signed with this same key. Android refuses to install an APK over an
installed app when the signature differs ("App not installed as package conflicts with an
existing package"). The build workflow decodes this file to `~/.android/debug.keystore`
before `./gradlew assembleDebug`, so each APK carries the same signature.

Note: this is a debug key stored in a public repository. It is fine for testing builds.
For a Play Store or public release, create a separate private release key and keep it in
GitHub Secrets, never in the repository.
