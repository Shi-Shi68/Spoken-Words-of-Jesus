# Spoken Words of Jesus

A cross-platform Expo / React Native app for exploring the words and teachings of Jesus in the King James Version (KJV).

## App features
- Browse selected sayings from Matthew, Mark, Luke, and John.
- Search by wording, topic, or Scripture reference.
- Save favorite passages on the device.
- In-app Bible study WebView with an HTTPS domain allowlist for BibleGateway and Bible.com.
- iOS and Android support.

## Cloud build packages
This repository includes an Expo Application Services (EAS) configuration and a GitHub Actions workflow to build app packages in the cloud:
- Android APK: `eas.json` profile `android-apk`.
- iOS IPA: `eas.json` profile `ios-ipa`.
- Completed packages are attached to a GitHub Release.

### One-time cloud setup
1. Create or sign in to an Expo account at https://expo.dev.
2. Create/link this app as an EAS project and obtain its EAS project ID.
3. Create an Expo access token from the Expo account settings.
4. In this GitHub repository, open **Settings → Secrets and variables → Actions** and add:
   - `EXPO_TOKEN`: the Expo access token.
   - `EAS_PROJECT_ID`: the EAS project UUID for this app.
5. For iOS IPA builds, configure valid Apple Developer signing credentials in EAS. A paid Apple Developer Program membership is generally required for App Store distribution.

### Run a cloud build
1. Open the repository's **Actions** tab.
2. Select **Build mobile apps**.
3. Choose **Run workflow**.
4. Choose `all`, `android`, or `ios`.
5. When the workflow succeeds, open **Releases** to find the attached APK and/or IPA.

The IPA is a signed iOS app archive; installing it on a device or distributing through the App Store/TestFlight depends on the signing and distribution setup. The APK can be installed on compatible Android devices, subject to Android's install-from-source settings.

## Local development (optional)
Local development is not required for the cloud workflow. If desired, install Node.js and run:

```bash
npm install
npx expo start
```

## Notes
- GitHub stores the source code and published release artifacts.
- EAS performs the native iOS and Android cloud builds.
- The WebView is part of the app source; it is not a separate installable package.
- Saved passages are stored locally on the user's device with AsyncStorage.
