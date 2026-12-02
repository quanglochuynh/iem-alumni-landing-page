'use client';

import { useLocale } from 'next-intl';
import { type ChangeEvent, useTransition } from 'react';
import Select, { type SelectOption } from '@/components/common/select';
import { LocaleCode, LocaleList } from '@/constants';
import { useCommonTranslation } from '@/hooks';
import { usePathname, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

const LANGUAGE_LABELS: Record<LocaleCode, string> = {
  [LocaleCode.en]: 'EN',
  [LocaleCode.vi]: 'VI',
};

const LANGUAGE_OPTIONS: SelectOption[] = LocaleList.map((locale) => ({
  label: LANGUAGE_LABELS[locale],
  value: locale,
}));

interface LanguageSelectProps {
  className?: string;
}

export default function LanguageSelect({ className }: LanguageSelectProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const t = useCommonTranslation();

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextLocale = event.target.value;

    if (!LocaleList.includes(nextLocale as LocaleCode)) {
      return;
    }

    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  };

  return (
    <Select
      aria-label={t('Language')}
      className={cn('h-8 w-12 p-3', className)}
      disabled={isPending}
      onChange={handleChange}
      options={LANGUAGE_OPTIONS}
      size="sm"
      value={locale}
      name="language"
    />
  );
}
