import type { ReactNode } from 'react';
import {
  NativeSelect,
  NativeSelectOption,
  type NativeSelectProps,
} from '@/components/ui/native-select';

export interface SelectOption {
  label: ReactNode;
  value: string;
}

interface SelectProps extends Omit<NativeSelectProps, 'children'> {
  options: readonly SelectOption[];
}

export default function Select({ options, ...props }: SelectProps) {
  return (
    <NativeSelect {...props}>
      {options.map((option) => (
        <NativeSelectOption key={option.value} value={option.value}>
          {option.label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}
