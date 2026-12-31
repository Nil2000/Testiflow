export const VIDEO_EXTENSIONS = {
  "video/mp4": "mp4",
  "video/webm": "webm",
} as const;

export type VideoContentType = keyof typeof VIDEO_EXTENSIONS;

// .mov and .m4v share MP4's container family, and browsers play them most
// reliably when they are served as video/mp4.
const CONTENT_TYPE_ALIASES: Record<string, VideoContentType> = {
  "video/mp4": "video/mp4",
  "video/x-m4v": "video/mp4",
  "video/quicktime": "video/mp4",
  "video/webm": "video/webm",
};

/** Returns the type to store a video as, or null if it isn't supported. */
export function normalizeVideoType(mimeType: string): VideoContentType | null {
  const baseType = mimeType.split(";")[0].trim().toLowerCase();
  return CONTENT_TYPE_ALIASES[baseType] ?? null;
}

/** Resolves to null when the browser can't tell, e.g. for recorded WebM. */
export function getVideoDuration(file: Blob): Promise<number | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const finish = (duration: number | null) => {
      URL.revokeObjectURL(url);
      resolve(duration);
    };
    video.preload = "metadata";
    video.onloadedmetadata = () =>
      finish(Number.isFinite(video.duration) ? video.duration : null);
    video.onerror = () => finish(null);
    video.src = url;
  });
}

/** Uses XHR because fetch doesn't report upload progress. */
export function putFileToSignedUrl(
  url: string,
  file: Blob,
  contentType: VideoContentType,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("Content-Type", contentType);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onload = () =>
      request.status >= 200 && request.status < 300
        ? resolve()
        : reject(new Error(`Video upload failed. Status: ${request.status}`));
    request.onerror = () => reject(new Error("Video upload failed"));
    request.send(file);
  });
}
