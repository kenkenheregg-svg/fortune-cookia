# Android APK

Fortune Cookia uses Capacitor to package the web editor as an Android app.

## Requirements

- Node.js 20+
- Android Studio
- Java 21

## Build

```bash
npm install
npm run android:add
npm run android:sync
npm run android:open
```

In Android Studio, select **Build > Build Bundle(s)/APK(s) > Build APK(s)**.

The debug APK will be written under:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```
