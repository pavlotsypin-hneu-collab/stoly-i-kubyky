/** Повертає id відео YouTube з посилання (watch?v=, youtu.be/, embed/, shorts/) або null. */
export function youtubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}
