/**
 * Native-ready helpers (web fallbacks now, Capacitor plugins when wrapped).
 */
export async function getCurrentPosition(): Promise<{ lat: number; lng: number }> {
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          }),
        () => {
          // Default to Salt Lake / Kolkata (blueprint's natural first test city)
          resolve({ lat: 22.5726, lng: 88.3639 });
        },
        { timeout: 6000 }
      );
    });
  }
  return { lat: 22.5726, lng: 88.3639 };
}

export async function shareContent(opts: {
  title: string;
  text: string;
  url?: string;
}): Promise<boolean> {
  const shareUrl = opts.url || window.location.href;
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: opts.title,
        text: opts.text,
        url: shareUrl,
      });
      return true;
    } catch {
      return false;
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(`${opts.title} — ${opts.text} ${shareUrl}`);
    return true;
  }
  return false;
}

