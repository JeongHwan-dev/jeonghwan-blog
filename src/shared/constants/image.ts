export const OPTIMIZABLE_IMAGE_HOSTNAMES = [
  'i.ytimg.com',
  process.env.VERCEL_BLOB_STORAGE_DOMAIN,
].filter((hostname) => hostname !== undefined);
