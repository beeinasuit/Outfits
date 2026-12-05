// Native (Capacitor / iOS) bridge. The web app never imports Capacitor: inside the iOS app, Capacitor injects
// window.Capacitor and its plugins natively, so everything here is a no-op in a browser or the installed PWA.
const cap = () => (typeof window !== 'undefined' ? window.Capacitor : undefined);
const plugin = (name) => cap()?.Plugins?.[name];

export function isNative() {
  try { return !!cap()?.isNativePlatform?.(); } catch { return false; }
}

/** Haptic feedback through the native Taptic Engine. Returns true when handled natively. */
export function nativeHaptic(pattern = 10) {
  const H = isNative() && plugin('Haptics');
  if (!H) return false;
  try {
    if (Array.isArray(pattern)) {
      const total = pattern.reduce((a, b) => a + b, 0);
      H.notification({ type: total >= 140 ? 'SUCCESS' : 'WARNING' }).catch?.(() => {});
    } else {
      H.impact({ style: pattern <= 12 ? 'LIGHT' : pattern <= 24 ? 'MEDIUM' : 'HEAVY' }).catch?.(() => {});
    }
  } catch { /* ignore */ }
  return true;
}

/** Match the status bar text to the theme: 'light' | 'dark' | anything else = follow the system. */
export function nativeStatusBar(theme) {
  const S = isNative() && plugin('StatusBar');
  if (!S) return;
  try { S.setStyle({ style: theme === 'dark' ? 'DARK' : theme === 'light' ? 'LIGHT' : 'DEFAULT' }).catch?.(() => {}); } catch { /* ignore */ }
}

export function nativeHideSplash() {
  const S = isNative() && plugin('SplashScreen');
  if (!S) return;
  try { S.hide({ fadeOutDuration: 250 }).catch?.(() => {}); } catch { /* ignore */ }
}

/**
 * Save a text file and open the iOS share sheet (Save to Files, AirDrop...).
 * Returns 'shared' | 'cancelled'. Throws if the file can't be written.
 */
export async function nativeShareTextFile(name, text, title = name) {
  const FS = plugin('Filesystem'), Share = plugin('Share');
  if (!FS || !Share) throw new Error('Sharing isn’t available here.');
  const { uri } = await FS.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
  try {
    await Share.share({ title, url: uri, dialogTitle: title });
    return 'shared';
  } catch (e) {
    if (/cancel/i.test(String(e?.message || e))) return 'cancelled';
    throw e;
  }
}
