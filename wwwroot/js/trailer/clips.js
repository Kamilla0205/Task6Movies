const videoClipCache = new Map();

export function tryLoadRealClip(clipIdx) {
  if (videoClipCache.has(clipIdx)) return videoClipCache.get(clipIdx);
  const promise = new Promise((resolve) => {
    const video = document.createElement("video");
    video.src = `/api/clip/${clipIdx}`;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";

    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      video.oncanplay = null;
      video.onloadeddata = null;
      video.onerror = null;
      if (!ok) {
        videoClipCache.delete(clipIdx);
        resolve(null);
      } else {
        resolve(video);
      }
    };

    video.onloadeddata = () => done(true);
    video.oncanplay = () => done(true);
    video.onerror = () => done(false);
    setTimeout(() => done(video.readyState >= 2), 10000);
    video.load();
  });
  videoClipCache.set(clipIdx, promise);
  return promise;
}
