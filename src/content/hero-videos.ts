/**
 * Clips shown behind the homepage hero, in order. They play one after another
 * with a slow crossfade and then start again.
 *
 * To change them: put MP4 (or WebM) files in public/videos and list them here.
 * Keep each clip short (10–20 s), 1280×720 or 1920×1080, without sound and
 * ideally under 6 MB. Use only footage you own or have a licence for, and
 * record its source in public/videos/CREDITS.md.
 */
export const heroVideos: string[] = ["/videos/hero-1.mp4", "/videos/hero-2.mp4", "/videos/hero-3.mp4"];

/** Each clip is shown for at most this long before the next one fades in. */
export const HERO_CLIP_SECONDS = 12;
