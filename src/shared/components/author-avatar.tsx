import { cva } from 'class-variance-authority';
import { cn } from 'cn';

import AuthorAvatarSvg from '#/svgs/img-jeonghwan-avatar.svg';

import type { ComponentProps } from 'react';
import type { VariantProps } from 'class-variance-authority';

const authorAvatarVariants = cva('', {
  defaultVariants: {
    size: 'md',
    variant: 'plain',
  },
  variants: {
    size: {
      full: 'size-full',
      lg: 'size-32',
      md: 'size-16',
      sm: 'size-11',
    },
    variant: {
      circle: 'bg-muted rounded-full',
      plain: '',
    },
  },
});

type AuthorAvatarProps = Omit<ComponentProps<typeof AuthorAvatarSvg>, 'width' | 'height'> &
  VariantProps<typeof authorAvatarVariants>;

function AuthorAvatar({ className, size, variant, ...props }: AuthorAvatarProps) {
  return (
    <AuthorAvatarSvg
      className={cn(
        authorAvatarVariants({
          size,
          variant,
        }),
        className,
      )}
      {...props}
    />
  );
}

export { AuthorAvatar };
