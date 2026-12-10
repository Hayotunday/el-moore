/** Plain-text excerpt from a post body that may contain light markdown. */
export function excerpt(content: string, max = 220) {
  const text = content
    .replace(/[#>*_`~[\]]/g, "")
    .replace(/\(https?:[^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}…` : text;
}

/** Rough reading time at ~220 words a minute. */
export function readingTime(content: string) {
  return Math.max(1, Math.round(content.trim().split(/\s+/).length / 220));
}
