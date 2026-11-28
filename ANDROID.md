# Android APK

The app is built as a local web bundle and packaged with Capacitor.

## Requirements

- Node.js 20+
- Android Studio with Android SDK
- Java 21 (or the version required by the generated Gradle project)

## Build a debug APK

```bash
npm install
npm run android:add
npm run android:build
```

Open `android/app/build/outputs/apk/debug/app-debug.apk` on a device with sideloading enabled. To make a release APK, configure signing in Android Studio; do not distribute an unsigned debug build as a release.

The first `android:add` creates the native Android project. Native notifications require the OS permission and are requested only after the user enables them in Settings. Splash screen is native on Android and has a web fallback.

## Notes

The update checker and mod catalog are informational placeholders until an update service and curated mod distribution are configured. The current build does not download or execute remote mods.
