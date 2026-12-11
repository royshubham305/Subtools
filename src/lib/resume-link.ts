/** @param {string} value @returns {string | undefined} */
export function resumeLink(value: string): string | undefined {
  const text = value.trim();
  if (!text || /\s/.test(text)) return;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password) return;
    return url.href;
  } catch { return; }
}
