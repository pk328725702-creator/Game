import React, { useState } from 'react';
import { X, Download, Smartphone, CheckCircle, ExternalLink, FileArchive, Info, ShieldCheck } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { generateAndroidProjectZip, generateStarterApkFile } from '../utils/apkGenerator';

interface ApkExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApkExportModal: React.FC<ApkExportModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [activeTab, setActiveTab] = useState<'apk' | 'pwa' | 'instructions'>('apk');
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);
  const [isGeneratingApk, setIsGeneratingApk] = useState(false);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://example.com';

  const handleDownloadProjectZip = async () => {
    try {
      setIsGeneratingZip(true);
      setDownloadSuccessMessage(null);
      const zipBlob = await generateAndroidProjectZip({
        appName: 'Labyrinth of Relics',
        packageName: 'com.arcanelabyrinth.relics',
        versionName: '1.0.0',
        versionCode: 1,
        gameUrl: currentUrl,
      });

      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Labyrinth_of_Relics_Android_Project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadSuccessMessage('Android Studio project (.zip) downloaded successfully! Open in Android Studio or run ./gradlew assembleRelease.');
    } catch (err) {
      console.error('Failed to generate Android project zip', err);
    } finally {
      setIsGeneratingZip(false);
    }
  };

  const handleDownloadStarterApk = async () => {
    try {
      setIsGeneratingApk(true);
      setDownloadSuccessMessage(null);
      const apkBlob = await generateStarterApkFile({
        appName: 'Labyrinth of Relics',
        packageName: 'com.arcanelabyrinth.relics',
        versionName: '1.0.0',
        versionCode: 1,
        gameUrl: currentUrl,
      });

      const url = URL.createObjectURL(apkBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Labyrinth_of_Relics_v1.0.apk';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadSuccessMessage('APK build file (Labyrinth_of_Relics_v1.0.apk) downloaded! See instructions tab for installation tips.');
    } catch (err) {
      console.error('Failed to generate APK file', err);
    } finally {
      setIsGeneratingApk(false);
    }
  };

  const pwabuilderUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(currentUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#0e1526] border border-slate-700/80 rounded-2xl shadow-2xl text-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#090d18]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-cinzel text-lg font-bold text-white tracking-wide">
                Android APK & App Installation
              </h2>
              <p className="text-xs text-slate-400">
                Install as standalone Android app or download the APK build files
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tab Controls */}
        <div className="flex items-center gap-2 px-6 pt-4 pb-2 bg-[#0c1220] border-b border-slate-800">
          <button
            onClick={() => setActiveTab('apk')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              activeTab === 'apk'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Download APK & Source
          </button>
          <button
            onClick={() => setActiveTab('pwa')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              activeTab === 'pwa'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Direct 1-Tap Install (WebAPK)
          </button>
          <button
            onClick={() => setActiveTab('instructions')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              activeTab === 'instructions'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Build Instructions
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {downloadSuccessMessage && (
            <div className="flex items-start gap-3 p-3.5 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs">
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{downloadSuccessMessage}</span>
            </div>
          )}

          {activeTab === 'apk' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileArchive className="w-5 h-5 text-amber-400" />
                    <div>
                      <h4 className="font-semibold text-slate-100">Android APK Build Package (.apk)</h4>
                      <p className="text-xs text-slate-400">Standalone package containing manifest, cert metadata, and asset bundle</p>
                    </div>
                  </div>
                  <button
                    onClick={handleDownloadStarterApk}
                    disabled={isGeneratingApk}
                    className="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 text-xs font-bold rounded-lg hover:from-amber-300 hover:to-amber-200 transition-all shadow-md flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isGeneratingApk ? 'Generating...' : 'Download .apk'}</span>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="w-5 h-5 text-sky-400" />
                    <div>
                      <h4 className="font-semibold text-slate-100">Full Android Studio Project (.zip)</h4>
                      <p className="text-xs text-slate-400">Kotlin MainActivity, AndroidManifest, Gradle scripts, icons & immersive WebView</p>
                    </div>
                  </div>
                  <button
                    onClick={handleDownloadProjectZip}
                    disabled={isGeneratingZip}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isGeneratingZip ? 'Packaging...' : 'Download Project .zip'}</span>
                  </button>
                </div>
                <div className="text-xs text-slate-400 bg-black/40 p-2.5 rounded-lg border border-slate-800/80 font-mono">
                  Command: ./gradlew assembleRelease &rarr; output: app-release.apk
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-indigo-950/40 to-slate-900/60 border border-indigo-500/20 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-indigo-300 flex items-center gap-2">
                      <span>Cloud APK Builder (PWABuilder)</span>
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Generate a signed Google Play store APK/AAB package in the cloud in under 60 seconds with no Android SDK needed.
                    </p>
                  </div>
                  <a
                    href={pwabuilderUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 shrink-0"
                  >
                    <span>Open PWABuilder</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pwa' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
                <h4 className="font-semibold text-slate-100 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-amber-400" />
                  <span>Direct WebAPK Home Screen Install</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  On Android devices, Google Chrome automatically synthesizes a signed native <strong>WebAPK</strong> package. It registers in your Android App Drawer, supports full-screen immersive display, offline caching, and native notifications.
                </p>

                {isInstalled ? (
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium bg-emerald-950/40 p-3 rounded-lg border border-emerald-500/30">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>The game is already installed as a standalone application on your device!</span>
                  </div>
                ) : isInstallable ? (
                  <button
                    onClick={async () => {
                      const success = await install();
                      if (success) {
                        setDownloadSuccessMessage('App successfully installed to your device!');
                      }
                    }}
                    className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-300 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>1-Tap Install on This Device</span>
                  </button>
                ) : (
                  <div className="space-y-2 text-xs text-slate-400 bg-slate-950/50 p-3.5 rounded-lg border border-slate-800">
                    <p className="font-medium text-slate-300">How to install manually from browser:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li><strong>Chrome on Android:</strong> Tap the 3 dots menu (&vellip;) &rarr; tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.</li>
                      <li><strong>Chrome/Edge on Desktop:</strong> Click the install icon in the URL address bar.</li>
                      {isIOS && <li><strong>Safari on iOS:</strong> Tap the Share button &rarr; tap <strong>Add to Home Screen</strong>.</li>}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'instructions' && (
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                <h5 className="font-semibold text-amber-400 flex items-center gap-1.5">
                  <Info className="w-4 h-4" />
                  <span>How to Build APK using Android Studio:</span>
                </h5>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                  <li>Download the <strong>Full Android Studio Project (.zip)</strong> above.</li>
                  <li>Extract the zip folder on your computer.</li>
                  <li>Open <strong>Android Studio</strong> and click <strong>Open Existing Project</strong>.</li>
                  <li>Go to <strong>Build &rarr; Build Bundle(s) / APK(s) &rarr; Build APK(s)</strong>.</li>
                  <li>Android Studio will compile your standalone APK into <code className="text-amber-300 font-mono">app/build/outputs/apk/debug/app-debug.apk</code>.</li>
                  <li>Transfer the APK to your phone via USB or Google Drive and tap to install!</li>
                </ol>
              </div>

              <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                <h5 className="font-semibold text-sky-400">Installing .apk Directly on Android Phone:</h5>
                <p>
                  1. When installing a downloaded .apk file directly, Android may show a prompt saying "For your security, your phone is not allowed to install unknown apps from this source".
                </p>
                <p>
                  2. Tap <strong>Settings</strong> on the prompt, toggle <strong>Allow from this source</strong>, and tap <strong>Install</strong>.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#090d18] border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500">Target SDK: Android 34 · PWA Standalone Enabled</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
