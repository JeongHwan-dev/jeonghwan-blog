/**
 * YouTube 영상의 썸네일 주소를 만들어요
 * @param videoId YouTube 영상 ID
 * @param quality 썸네일 화질. 기본값은 hqdefault
 * @returns 썸네일 이미지 주소
 */
export const getYouTubeThumbnailUrl = (
  videoId: string,
  quality: 'hqdefault' | 'maxresdefault' = 'hqdefault',
) => `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
