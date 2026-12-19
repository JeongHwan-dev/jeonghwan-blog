const CHARACTERS_PER_MINUTE = 500;

/**
 * 마크다운 본문을 읽는 데 걸리는 시간을 분 단위로 계산합니다 (분당 500자 기준)
 * @param markdown 글 본문 마크다운 문자열
 * @returns 공백, 코드 블록, 이미지, 링크 주소를 뺀 글자 수로 계산한 분 (최소 1)
 */
export function getReadingMinutes(markdown: string): number {
  const text = markdown
    .replaceAll(/```[\s\S]*?```/g, '')
    .replaceAll(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replaceAll(/\]\([^)]*\)/g, ']')
    .replaceAll(/\s/g, '');

  return Math.max(1, Math.ceil(text.length / CHARACTERS_PER_MINUTE));
}
