/**
 * Lightweight runtime detection for smartphones and constrained in-app browsers
 * (Facebook Messenger, Instagram, Android WebView, iOS WKWebView) so we can
 * tune GPU workloads for locked 60fps smoothness while preserving full 3D beauty.
 */
export function detectMobilePerfMode(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isInAppBrowser =
    /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line|MicroMessenger|wv\)|WebView/i.test(ua);
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const isNarrow = window.innerWidth < 768;
  const isCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  return isInAppBrowser || isMobileUA || (isNarrow && isCoarsePointer) || isNarrow;
}
