import { unstable_cache } from 'next/cache';

import { imageSize } from 'image-size';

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
