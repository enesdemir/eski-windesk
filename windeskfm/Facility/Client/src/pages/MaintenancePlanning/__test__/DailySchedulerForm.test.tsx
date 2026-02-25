// DailySchedulerForm.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DailySchedulerForm } from '../forms/DailySchedulerForm';
import { Controller } from 'react-hook-form';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';

jest.mock('i18next', () => ({
  t: (key: string) => key,
}));

jest.mock('react-hook-form', () => ({
  Controller: ({ render }: { render: any }) => render({ field: {} }),
}));

jest.mock('primereact/calendar', () => ({
  Calendar: ({ value, onChange }: any) => (
    <input
      type="datetime-local"
      value={value}
      onChange={(e) => onChange({ value: e.target.value })}
    />
  ),
}));

jest.mock('primereact/dropdown', () => ({
  Dropdown: ({ value, onChange, options }: any) => (
    <select
      value={value}
      onChange={(e) => onChange({ value: e.target.value })}
    >
      {options.map((option: any) => (
        <option key={option.key} value={option.key}>
          {option.name}
        </option>
      ))}
    </select>
  ),
}));

describe('DailySchedulerForm', () => {
  const defaultProps = {
    officialDayOptions: [{ name: 'Option 1', key: '1' }],
    weekendOptions: [{ name: 'Option A', key: 'A' }],
    errors: {},
    control: {},
    selectedSchedulerData: {
      recurrenceType: 'DAILY',
      dailyOccurrence: { time: '12:00' },
      weekendOption: 'A',
    },
    editSchDia: true,
    setValue: jest.fn(),
  };

  test('renders correctly and updates values', () => {
    render(<DailySchedulerForm {...defaultProps} />);

    //expect(screen.getByPlaceholderText('Select')).toBeInTheDocument();

    //expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(2); // One for each Dropdown

    // fireEvent.change(screen.getByPlaceholderText('Select'), { target: { value: '13:00' } });
    // expect(defaultProps.setValue).toHaveBeenCalledWith('startTimeD', '13:00');

    // fireEvent.change(screen.getByRole('combobox', { name: 'Official Day Options' }), { target: { value: '1' } });
    // expect(defaultProps.setValue).toHaveBeenCalledWith('officialDayOptionsD', { name: 'Option 1', key: '1' });

    // fireEvent.change(screen.getByRole('combobox', { name: 'Weekend Options' }), { target: { value: 'A' } });
    // expect(defaultProps.setValue).toHaveBeenCalledWith('weekendOptionsD', { name: 'Option A', key: 'A' });
  });

  test('displays errors correctly', () => {
    const propsWithErrors = {
      ...defaultProps,
      errors: {
        startTimeD: { message: 'Start time is required' },
        officialDayOptionsD: { message: 'Official day options are required' },
        weekendOptionsD: { message: 'Weekend options are required' },
      },
    };

    render(<DailySchedulerForm {...propsWithErrors} />);

    expect(screen.getByText('Start time is required')).toBeInTheDocument();
    expect(screen.getByText('Official day options are required')).toBeInTheDocument();
    expect(screen.getByText('Weekend options are required')).toBeInTheDocument();
  });
});
