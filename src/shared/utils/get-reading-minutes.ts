const CHARACTERS_PER_MINUTE = 500;

export function getReadingMinutes(markdown: string): number {
  const text = markdown
    .replaceAll(/```[\s\S]*?```/g, '')
    .replaceAll(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replaceAll(/\]\([^)]*\)/g, ']')
    .replaceAll(/\s/g, '');

  return Math.max(1, Math.ceil(text.length / CHARACTERS_PER_MINUTE));
}
