# Quant Terminal for Android

This folder turns Quant Terminal into a real Android app: an `.apk` file you install on your
phone once, then open from your home screen like any other app.

It works on the phone on its own. The app carries a full copy of the terminal's engine —
Node.js, the charts, the indicators, the strategy tester — and runs it inside the app. Nothing
is streamed from a website, so your charts, watchlists, drawings and paper-trading account all
live on the phone.

---

## Build it with GitHub, for free

You do not need to install anything on your computer. GitHub's build machines do the work.

1. **Make a GitHub account** (if you don't have one) at github.com.
2. Click **New repository**. Name it `quant-terminal-android`, choose **Public**
   (public repositories get unlimited free build minutes), and create it with no template
   files — an empty repository.
3. On the new repository page click **uploading an existing file**, then drag in
   **everything inside this folder**, so that `package.json`, `capacitor.config.json`, `www/`,
   `android/` and `.github/` all sit at the top level of the repository. Commit the upload.
4. Open the **Actions** tab and pick **Build Android APK** on the left, then **Run workflow**
   if no build started by itself. It takes about 5–10 minutes the first time.
5. When it turns green, open the run and download **quant-terminal-apk** from the *Artifacts*
   section. Inside are two APKs — use `app-arm64-v8a-debug.apk` (every phone made since about
   2017); keep `app-armeabi-v7a-debug.apk` for an older 32-bit phone.

**Important:** if your repository already has a workflow file called `android.yml` or
`gradle.yml` that you did not get from this folder (for example GitHub's built-in Android
starter, which runs `gradle/actions/setup-gradle` and fails with *"does not contain a Gradle
build"*), delete it and keep only `.github/workflows/android.yml` from this folder. Two build
recipes in one repository means the wrong one can run.

If the build turns red, open it, click the red step, and copy the last ~30 lines of the log —
that is what tells you (or me, in a new message) what went wrong.

## Install it on your phone

1. Get the `.apk` onto the phone (download it in the phone's browser, or send it to yourself
   and open it).
2. Tap the file. Android asks whether to allow installing from this app — allow it once.
3. Install, then open **Quant Terminal** from your home screen.

The first launch shows a black screen with a spinner for about 10–20 seconds while the engine
starts inside the app. Every launch after that is quicker.

## Using it

- Everything works as it does on a computer: start typing a symbol to switch charts, add
  indicators, use 4 charts, bar replay, the strategy tester, paper trading.
- **Your data** lives in the app's own storage, so uninstalling the app removes it. There is no
  cloud backup.
- On first launch the watchlist is already filled in (NQ, ES, NDX) and the chart opens on NQ.
  Edit it with the ☰ button → Watchlist.
- The theme is black and white. Settings → Chart look → *My colour* lets you put colour back
  on candles if you prefer.

## What is different from the desktop version

- **One chart page, not a server.** It runs only while the app is open. Alerts only fire then.
- **The Android back button** leaves the app rather than going back a step.
- **Live prices come from the same public sources**, so crypto and US stocks work; NQ/ES
  futures are about 10 minutes delayed (CME charges for live futures data).
- **No `start.command` / `npm install`**: the app *is* the terminal.
- Updates: build a new APK on GitHub and install it over the old one. Your saved data stays.

## Building on your own computer instead (optional)

You need Node.js 20+, JDK 21 and the Android SDK (`ANDROID_HOME` set), then:

```bash
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
```

The APKs end up in `android/app/build/outputs/apk/debug/`.

## What is in here

```
www/index.html           splash screen; waits for the engine then opens the terminal
www/nodejs/              the terminal itself (server.js, public/, lib/, custom/)
www/nodejs/main.cjs      starts the server and points saved data at the app's storage
www/nodejs/package.json  tells the phone-side runtime to run main.cjs first
www/nodejs/seed/         starter settings copied in on first launch
android/                 the ready-made Android project (no `cap add` step needed)
capacitor.config.json    app id, name, and the Node.js plugin settings
.github/workflows/       the recipe GitHub runs to build the APK
```

Quant Terminal is MIT licensed; see `www/nodejs/LICENSE` and `www/nodejs/NOTICE`.

---

## If the Actions tab stays empty

Browsers sometimes skip folders whose name starts with a dot, which is where the build recipe
lives. If no build appears, add it by hand — it takes one minute:

1. In your repository click **Add file → Create new file**.
2. Type this as the file name: `.github/workflows/android.yml`
3. Paste in everything between the lines below, then click **Commit changes**.

```yaml
name: Build Android APK

on:
  push:
  workflow_dispatch:

jobs:
  apk:
    runs-on: ubuntu-latest
    steps:
      - name: Get the code
        uses: actions/checkout@v4

      - name: Java 21
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "21"

      - name: Android SDK
        uses: android-actions/setup-android@v3

      - name: Node.js 22 (only used to prepare the app, not shipped as-is)
        uses: actions/setup-node@v4
        with:
          node-version: "22"

      - name: Install Capacitor
        run: npm install --no-audit --no-fund

      - name: Copy the terminal into the Android app
        run: npx cap sync android

      - name: Build the APK
        working-directory: android
        run: |
          chmod +x gradlew
          ./gradlew assembleDebug --no-daemon --stacktrace

      - name: Keep the APK so you can download it
        uses: actions/upload-artifact@v4
        with:
          name: quant-terminal-apk
          path: android/app/build/outputs/apk/debug/*.apk
          if-no-files-found: error
```

## If the build fails

- **"does not contain a Gradle build"** — an old/other workflow file is running Gradle in the
  repository root. Delete every workflow except `.github/workflows/android.yml`, and make sure
  the `android/` folder from this zip is in the repository.
- **"No such file or directory: www"** — the upload put this folder's contents inside another
  folder. `package.json` and `www/` must be at the top level of the repository.
- **"Failed to resolve: com.android.tools.build:gradle"** or SDK licence errors — the Android
  SDK step did not run; check that the workflow file above is used unchanged.

If none of that fits, send the last 30 lines of the red step and I will fix it.
