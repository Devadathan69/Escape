export function prepareOfflineEdition() {
  if (process.env.NODE_ENV !== 'production' || typeof navigator === 'undefined' || !('serviceWorker' in navigator))
    return
  // No gameplay depends on service-worker installation. Private browsing and preview hosts can decline it.
  void navigator.serviceWorker.register('/sw.js').catch(() => {})
}
