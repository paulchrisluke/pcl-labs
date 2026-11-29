export const youtubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`
export const youtubeWatchUrl = (id: string, seconds = 0) =>
  `https://www.youtube.com/watch?v=${id}${seconds ? `&t=${seconds}s` : ''}`

// "1:02:03" or "14:32" -> seconds
export function timestampToSeconds(value: string) {
  return value.split(':').map(Number).reduce((total, part) => total * 60 + part, 0)
}
