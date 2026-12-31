import { unstable_cache } from 'next/cache';

import { imageSize } from 'image-size';

/**
 * 원격 이미지를 받아 화면에 그려질 방향 기준의 크기를 구해요
 * @param src 이미지 주소
 * @returns EXIF 회전을 반영한 width와 height
 */
export const getImageSize = unstable_cache(
  async (src: string) => {
    const response = await fetch(src);

    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status} ${src}`);
    }

    const { height, orientation, width } = imageSize(new Uint8Array(await response.arrayBuffer()));
    const isRotated = orientation !== undefined && orientation >= 5;

    return isRotated
      ? {
          height: width,
          width: height,
        }
      : {
          height,
          width,
        };
  },
  ['image-size'],
);
