import Link from 'next/link';
import type { ComponentProps } from 'react';
import LanguageSelect from '@/components/common/language-select';
import { useCommonTranslation } from '@/hooks';
import { AppRoute } from '@/interfaces';
import { cn } from '@/lib/utils';

type Props = ComponentProps<'div'>;

const navLinks = [
  { href: AppRoute.WIEMA2025, label: 'WIEMA 2025' },
  {
    href: AppRoute.EVENTS,
    label: 'Events',
  },
  {
    href: AppRoute.ARTICLES,
    label: 'Blogs',
  },
];

export default function HomeNav({ className, ...props }: Props) {
  const t = useCommonTranslation();

  return (
    <>
      <nav
        className={cn(
          'absolute top-0 left-0 z-50 flex w-full justify-center gap-6 p-4 text-primary-foreground md:gap-16',
          className,
        )}
        {...props}
      >
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="font-light text-md hover:underline md:text-xl"
          >
            {t(link.label)}
          </Link>
        ))}
      </nav>
      <LanguageSelect className="absolute top-4 left-4 z-50 border-primary-foreground/40 text-primary-foreground" />
    </>
  );
}
