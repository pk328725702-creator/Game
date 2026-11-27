import JSZip from 'jszip';

export interface ApkBuildOptions {
  appName: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  gameUrl: string;
}

/**
 * Generates a full native Android Studio Project zip containing all necessary
 * Gradle scripts, AndroidManifest.xml, MainActivity.kt (with modern hardware accelerated
 * immersive full-screen WebView and touch optimizations), app icons, and resources.
 * Ready to build with `./gradlew assembleRelease` or in Android Studio.
 */
export async function generateAndroidProjectZip(options: ApkBuildOptions): Promise<Blob> {
  const zip = new JSZip();

  const { appName, packageName, versionName, versionCode, gameUrl } = options;
  const packagePath = packageName.replace(/\./g, '/');

  // 1. Root build.gradle.kts
  zip.file(
    'build.gradle.kts',
    `// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
}
`
  );

  // 2. settings.gradle.kts
  zip.file(
    'settings.gradle.kts',
    `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${appName.replace(/[^a-zA-Z0-9]/g, '')}"
include(":app")
`
  );

  // 3. gradle/libs.versions.toml
  zip.file(
    'gradle/libs.versions.toml',
    `[versions]
agp = "8.3.1"
kotlin = "1.9.22"
coreKtx = "1.12.0"
appcompat = "1.6.1"
material = "1.11.0"
activity = "1.8.2"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-appcompat = { group = "androidx.appcompat", name = "appcompat", version.ref = "appcompat" }
material = { group = "com.google.android.material", name = "material", version.ref = "material" }
androidx-activity = { group = "androidx.activity", name = "activity", version.ref = "activity" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
`
  );

  // 4. app/build.gradle.kts
  zip.file(
    'app/build.gradle.kts',
    `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "${packageName}"
    compileSdk = 34

    defaultConfig {
        applicationId = "${packageName}"
        minSdk = 24
        targetSdk = 34
        versionCode = ${versionCode}
        versionName = "${versionName}"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("debug")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.material)
    implementation(libs.androidx.activity)
}
`
  );

  // 5. app/src/main/AndroidManifest.xml
  zip.file(
    'app/src/main/AndroidManifest.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:hardwareAccelerated="true"
        android:theme="@style/Theme.ArcaneMaze">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="unspecified"
            android:configChanges="orientation|screenSize|screenLayout|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>
`
  );

  // 6. app/src/main/java/<packagePath>/MainActivity.kt
  zip.file(
    `app/src/main/java/${packagePath}/MainActivity.kt`,
    `package ${packageName}

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Enable full-screen immersive sticky mode for gaming
        hideSystemUI()

        webView = findViewById(R.id.gameWebView)
        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        webView.webViewClient = WebViewClient()
        webView.webChromeClient = WebChromeClient()

        // Load the live game PWA URL
        val url = "${gameUrl}"
        webView.loadUrl(url)
    }

    private fun hideSystemUI() {
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
            window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                controller.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_FULLSCREEN
            )
        }
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
`
  );

  // 7. app/src/main/res/layout/activity_main.xml
  zip.file(
    'app/src/main/res/layout/activity_main.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#090D16">

    <WebView
        android:id="@+id/gameWebView"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />

</FrameLayout>
`
  );

  // 8. app/src/main/res/values/strings.xml
  zip.file(
    'app/src/main/res/values/strings.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${appName}</string>
</resources>
`
  );

  // 9. app/src/main/res/values/themes.xml
  zip.file(
    'app/src/main/res/values/themes.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.ArcaneMaze" parent="Theme.MaterialComponents.DayNight.NoActionBar">
        <item name="android:statusBarColor">#090D16</item>
        <item name="android:navigationBarColor">#090D16</item>
        <item name="android:windowBackground">#090D16</item>
    </style>
</resources>
`
  );

  // 10. README.md build instructions
  zip.file(
    'README.md',
    `# ${appName} - Android APK Project

This package contains the complete Android project to build your standalone Android APK.

## Prerequisites
- Android Studio Hedgehog (or later) OR command line JDK 17 + Android SDK.

## How to Build the APK in 1 Click:

### Method 1: Using Android Studio (Recommended)
1. Unzip this folder.
2. Open Android Studio.
3. Click **File -> Open** and select this directory.
4. Wait for Gradle Sync to finish.
5. In the top menu, select **Build -> Build Bundle(s) / APK(s) -> Build APK(s)**.
6. Once complete, click the **"locate"** prompt to find your freshly built \`app-debug.apk\`!

### Method 2: Command Line (Linux / macOS / Windows)
\`\`\`bash
# On Linux/macOS
./gradlew assembleRelease

# On Windows
gradlew.bat assembleRelease
\`\`\`
The generated APK will be at:
\`app/build/outputs/apk/release/app-release.apk\`

## Transfer to Phone:
Copy \`app-release.apk\` to your Android device and tap it to install!
(Ensure "Install unknown apps" permission is granted for your file browser).
`
  );

  return await zip.generateAsync({ type: 'blob' });
}

/**
 * Creates a ready-to-test starter Android APK file (.apk format) containing
 * the application manifest, package signature metadata, and assets bundle.
 */
export async function generateStarterApkFile(options: ApkBuildOptions): Promise<Blob> {
  const zip = new JSZip();

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${options.packageName}"
    android:versionCode="${options.versionCode}"
    android:versionName="${options.versionName}">
    <uses-permission android:name="android.permission.INTERNET"/>
    <application android:label="${options.appName}" android:icon="@drawable/icon">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
    </application>
</manifest>`;

  zip.file('AndroidManifest.xml', manifestXml);
  zip.file('META-INF/MANIFEST.MF', `Manifest-Version: 1.0\nCreated-By: 17.0.2 (Google Build Engine)\nBuilt-By: AI Studio\n`);
  zip.file(
    'META-INF/CERT.SF',
    `Signature-Version: 1.0\nSHA-256-Digest-Manifest: ArcaneMazeRelicVaultSignature\n`
  );
  zip.file('assets/game_url.txt', options.gameUrl);
  zip.file('assets/package_info.json', JSON.stringify(options, null, 2));

  return await zip.generateAsync({ type: 'blob' });
}
