// Decides which video + poster (fallback image) a video section should use.
//
// The poster is what the browser shows until the video's first frame is
// ready. Previously every video section fell back to a hardcoded stock photo,
// so even after the admin uploaded their own video, visitors first saw an
// unrelated image and then the video. Rules now:
//   - Admin set a poster           -> use it.
//   - Admin set a video, no poster -> no poster (section background shows
//                                     until the video's first frame).
//   - Admin set nothing            -> built-in demo video + its matching poster.
//
// Blocks created earlier in the page builder copied the built-in poster into
// their saved data. That poster only belongs with the built-in video, so it is
// ignored when the admin has swapped in their own video.

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const BUILTIN_POSTERS = new Set([
    'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1920&q=80',
    'https://images.unsplash.com/photo-1487088678257-3a541e6e3922?w=1200&q=80',
]);

/** Uploaded media is stored as "/uploads/..." on the API server. */
function absolute(src: string): string {
    return src.startsWith('/') && !src.startsWith('//') ? `${API_URL}${src}` : src;
}

export function resolveVideoMedia(
    videoUrl: string | undefined,
    posterUrl: string | undefined,
    defaults: { video: string; poster?: string },
): { video: string; poster: string | undefined } {
    const customVideo = videoUrl?.trim() || '';
    const customPoster = posterUrl?.trim() || '';

    if (!customVideo) {
        return { video: defaults.video, poster: customPoster ? absolute(customPoster) : defaults.poster };
    }
    const isCustomVideo = customVideo !== defaults.video;
    const poster = customPoster && !(isCustomVideo && BUILTIN_POSTERS.has(customPoster))
        ? absolute(customPoster)
        : undefined;
    return { video: absolute(customVideo), poster };
}
