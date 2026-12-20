import Link from 'next/link';

import { Menu } from 'lucide-react';

import GithubIcon from '#/svgs/icon-github.svg';
import LinkedinIcon from '#/svgs/icon-linkedin.svg';
import { PROFILE } from '@/shared/constants';
import { AuthorAvatar } from './author-avatar';
import { Button, buttonVariants } from './button';
import { LazyDrawer } from './lazy-drawer';
import { ThemeToggleButton } from './theme-toggle-button';

import type { ElementType, ReactNode } from 'react';

interface SocialLink {
  href: string;
  icon: ElementType;
  label: string;
}

const SOCIAL_LINK_LIST: SocialLink[] = [
  {
    href: PROFILE.gitHubUrl,
    icon: GithubIcon,
    label: 'GitHub',
  },
  {
    href: PROFILE.linkedInUrl,
    icon: LinkedinIcon,
    label: 'LinkedIn',
  },
];

interface HeaderProps {
  search?: ReactNode;
}

const PAGE_LINK_LIST = [
  {
    href: '/',
    label: 'Posts',
  },
  {
    href: '/talks',
    label: 'Talks',
  },
] as const;

function Header({ search }: HeaderProps) {
  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/60 header-border-on-scroll sticky top-0 z-50 h-[var(--header-height)] w-full border-b border-transparent backdrop-blur">
      <div className="container flex h-full items-center justify-between gap-2 md:gap-4">
        <Link href="/" className="mr-4 flex items-center gap-0.5">
          <AuthorAvatar size="sm" aria-hidden="true" />
          <span className="font-bold lg:inline-block">{`Jeonghwan's Blog`}</span>
        </Link>

        <div className="flex items-center gap-0.5 md:gap-4">
          <div className="flex items-center gap-0.5">
            <nav className="hidden items-center gap-0.5 md:flex">
              {PAGE_LINK_LIST.map(({ href, label }) => (
                <Button key={href} asChild variant="ghost">
                  <Link href={href}>{label}</Link>
                </Button>
              ))}
              {SOCIAL_LINK_LIST.map(({ href, icon: Icon, label }) => (
                <Button key={label} asChild size="icon" variant="ghost">
                  <Link
                    href={href}
                    rel="noopener noreferrer"
                    target="_blank"
                    aria-label={`${label} 프로필 보기`}
                  >
                    <Icon />
                  </Link>
                </Button>
              ))}
            </nav>
            <div className="flex items-center gap-0.5 md:gap-2">
              {search}
              <ThemeToggleButton />
            </div>
          </div>

          <LazyDrawer
            title="메뉴"
            titleClassName="sr-only"
            trigger={<Menu />}
            triggerClassName={buttonVariants({
              className: 'md:hidden',
              size: 'icon',
              variant: 'ghost',
            })}
            triggerLabel="메뉴 열기"
          >
            <div className="mx-auto flex w-full flex-col gap-2 p-6">
              {PAGE_LINK_LIST.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-foreground/80 hover:bg-accent hover:text-foreground/100 active:bg-accent active:text-foreground/100 flex items-center justify-center rounded-sm py-2 transition"
                >
                  {label}
                </Link>
              ))}
              {SOCIAL_LINK_LIST.map(({ href, icon: Icon, label }) => (
                <Link
                  key={label}
                  href={href}
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={`${label} 프로필 보기`}
                  className="text-foreground/80 hover:bg-accent hover:text-foreground/100 active:bg-accent active:text-foreground/100 flex items-center justify-center gap-1 rounded-sm py-2 transition"
                >
                  <Icon width={20} height={20} />
                  {label}
                </Link>
              ))}
            </div>
          </LazyDrawer>
        </div>
      </div>
    </header>
  );
}

export { Header };
