# Spoken Words of Jesus

A cross-platform Expo / React Native app for exploring the words and teachings of Jesus in the King James Version (KJV).

## Planned features
- Browse selected sayings from Matthew, Mark, Luke, and John.
- Search by wording, topic, or Scripture reference.
- Save favorite passages.
- In-app Bible study WebView for approved websites.
- iOS and Android support.

## Run locally
Install Node.js LTS, then run:

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go.

## WebView
The app uses `react-native-webview`. External navigation should be restricted to approved HTTPS Bible-study domains and opened externally when outside that allowlist.
