import { unstable_cache } from 'next/cache';
import Image from 'next/image';
import Link from 'next/link';

import withToc from '@stefanprobst/rehype-extract-toc';
import { cn } from 'cn';
import { imageSize } from 'image-size';
import { evaluate } from 'next-mdx-remote-client/rsc';
import { rehypePrettyCode } from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

import { OPTIMIZABLE_IMAGE_HOSTNAMES } from '@/shared/constants';
import { isInternalLink } from '@/shared/utils';
import { CodeCopyButton } from './code-copy-button';
import { YouTubePlayer } from './youtube-player';

import type { ComponentProps } from 'react';
import type { Toc } from '@stefanprobst/rehype-extract-toc';
import type { MDXComponents } from 'next-mdx-remote-client/rsc';

function CustomLink({ className, href, ...rest }: ComponentProps<'a'>) {
  if (href === null || href === undefined) {
    return <span className={cn('text-muted-foreground', className)} {...rest} />;
  }

  const isInternal = isInternalLink(href);
  const linkClassName = cn('text-link break-all underline underline-offset-4', className);

  if (isInternal) {
    return <Link href={href} className={linkClassName} {...rest} />;
  }

  return (
    // oxlint-disable-next-line jsx-a11y/anchor-has-content -- MDX가 children을 rest로 전달합니다.
    <a href={href} rel="noopener noreferrer" target="_blank" className={linkClassName} {...rest} />
  );
}

function CustomBlockquote({ className, ...rest }: ComponentProps<'blockquote'>) {
  return <blockquote className={cn('custom-mdx-blockquote', className)} {...rest} />;
}

function CustomCode({ className, ...rest }: ComponentProps<'code'>) {
  return <code className={cn('custom-mdx-code', className)} {...rest} />;
}

function CustomFigure({ children, className, ...rest }: ComponentProps<'figure'>) {
  const isCodeFigure = 'data-rehype-pretty-code-figure' in rest;

  return (
    <figure className={cn('relative', className)} {...rest}>
      {children}
      {isCodeFigure && <CodeCopyButton />}
    </figure>
  );
}

const isOptimizableImageUrl = (src: string) =>
  src.startsWith('/') || OPTIMIZABLE_IMAGE_HOSTNAMES.includes(URL.parse(src)?.hostname ?? '');

const getImageSize = unstable_cache(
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

async function CustomImage({ alt = '', className, src, title }: ComponentProps<'img'>) {
  if (typeof src !== 'string') {
    return null;
  }

  const size = await getImageSize(src).catch(() => null);

  return (
    <Image
      src={src}
      alt={alt}
      title={title}
      width={size?.width ?? 1280}
      height={size?.height ?? 720}
      sizes="(max-width: 768px) 100vw, 720px"
      quality={85}
      unoptimized={!isOptimizableImageUrl(src)}
      className={cn('h-auto max-w-full rounded-lg', size === null && 'w-full', className)}
    />
  );
}

const customComponents: MDXComponents = {
  a: CustomLink,
  blockquote: CustomBlockquote,
  code: CustomCode,
  figure: CustomFigure,
  img: CustomImage,
  YouTubePlayer: YouTubePlayer,
} as const;

/**
 * 글 본문 MDX를 한 번 컴파일해 렌더링할 요소와 목차를 함께 만들어요
 * @param source 글 본문 MDX 문자열
 * @returns 렌더링할 본문 요소와 목차. 제목이 없으면 목차는 undefined
 */
async function renderArticleMDX(source: string) {
  const { content, error, scope } = await evaluate<Record<string, unknown>, { toc?: Toc }>({
    components: customComponents,
    options: {
      mdxOptions: {
        rehypePlugins: [
          rehypeSlug,
          withToc,
          [
            rehypePrettyCode,
            {
              defaultLang: {
                block: 'plaintext',
              },
              keepBackground: false,
              theme: {
                dark: 'github-dark-dimmed',
                light: 'github-light',
              },
            },
          ],
        ],
        remarkPlugins: [remarkGfm],
      },
      vfileDataIntoScope: 'toc',
    },
    source,
  });

  if (error !== undefined) {
    throw error;
  }

  return {
    content,
    toc: scope.toc,
  };
}

export { renderArticleMDX };
