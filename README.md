# DhakaFlix

Android TV app for browsing DhakaFlix LAN media servers over HTTP and streaming video.

## Requirements

- Node.js 20+
- Android SDK with API 34+
- Android TV emulator or Chromecast with Google TV (ADB over Wi-Fi)

## Setup

```bash
npm install
```

## Run on Android TV

```bash
npm start
npm run android
```

## Release APK

```bash
cd android && ./gradlew assembleRelease
adb install -r app/build/outputs/apk/release/app-release.apk
```

## Tests

```bash
npm test
```
