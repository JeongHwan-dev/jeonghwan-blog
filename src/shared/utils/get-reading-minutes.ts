const CHARACTERS_PER_MINUTE = 500;

export function getReadingMinutes(markdown: string): number {
  const text = markdown
    .replaceAll(/```[\s\S]*?```/g, '')
    .replaceAll(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replaceAll(/\]\([^)]*\)/g, ']')
    .replaceAll(/\s/g, '');

  // ponytail: 한국어 분당 500자 고정, 영문 위주 글이 늘면 단어 수 기반으로
  return Math.max(1, Math.ceil(text.length / CHARACTERS_PER_MINUTE));
}
