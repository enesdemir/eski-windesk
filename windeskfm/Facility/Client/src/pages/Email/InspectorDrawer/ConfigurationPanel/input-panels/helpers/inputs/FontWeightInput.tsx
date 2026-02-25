import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ToggleButton } from '@mui/material';

import RadioGroupInput from './RadioGroupInput';

type Props = {
  label: string;
  defaultValue: string;
  onChange: (value: string) => void;
};
export default function FontWeightInput({ label, defaultValue, onChange }: Props) {
  const { t } = useTranslation(['common']);
  const [value, setValue] = useState(defaultValue);
  return (
    <RadioGroupInput
      label={label}
      defaultValue={value}
      onChange={(fontWeight) => {
        setValue(fontWeight);
        onChange(fontWeight);
      }}
    >
      <ToggleButton value="normal">{t('Regular')}</ToggleButton>
      <ToggleButton value="bold">{t('Bold')}</ToggleButton>
    </RadioGroupInput>
  );
}
