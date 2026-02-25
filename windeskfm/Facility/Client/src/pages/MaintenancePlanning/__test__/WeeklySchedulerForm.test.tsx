import React from 'react';
import { render, screen } from '@testing-library/react';
import { WeeklySchedulerForm } from '../forms/WeeklySchedulerForm';
import { Controller } from 'react-hook-form';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { t } from 'i18next';
import '@testing-library/jest-dom';


interface OptionType {
  key: string;
  name: string;
}

interface MultiSelectOption {
  value: string;
  label: string;
}

jest.mock('react-hook-form', () => ({
  Controller: jest.fn(({ render, ...props }) => render({ field: props })),
}));
jest.mock('primereact/calendar', () => ({
  Calendar: jest.fn(({ onChange, ...props }) => (
    <input {...props} onChange={e => onChange({ value: e.target.value })} />
  )),
}));
jest.mock('primereact/dropdown', () => ({
  Dropdown: jest.fn(({ onChange, options, ...props }) => (
    <select {...props} onChange={e => onChange({ value: e.target.value })}>
      <option value="">{props.placeholder}</option>
      {options.map((option: OptionType) => (
        <option key={option.key} value={option.key}>{option.name}</option>
      ))}
    </select>
  )),
}));
jest.mock('primereact/multiselect', () => ({
  MultiSelect: jest.fn(({ onChange, options, ...props }) => (
    <select multiple {...props} onChange={e => onChange({ value: Array.from(e.target.selectedOptions, option => option.value) })}>
      {options.map((option: MultiSelectOption) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  )),
}));
jest.mock('i18next', () => ({
  t: jest.fn((key) => key),
}));

describe('WeeklySchedulerForm', () => {
  const mockControl = {};
  const mockSetValue = jest.fn();
  const mockErrors = {};
  const mockWeekDays = [
    { name: 'Monday', key: 'MON' },
    { name: 'Tuesday', key: 'TUE' },
  ];
  const mockWeekendOptions = [
    { name: 'Option 1', key: 'opt1' },
    { name: 'Option 2', key: 'opt2' },
  ];
  const mockOfficialDayOptions = [
    { name: 'Option A', key: 'optA' },
    { name: 'Option B', key: 'optB' },
  ];
  const mockSelectedSchedulerData = {
    recurrenceType: 'WEEKLY',
    weeklyOccurrence: {
      timeString: '08:30',
      occurrenceDays: ['MON', 'TUE'],
    },
    weekendOption: 'opt1',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the form with all inputs', () => {
    render(
      <WeeklySchedulerForm
        control={mockControl}
        WeekDays={mockWeekDays}
        errors={mockErrors}
        officialDayOptions={mockOfficialDayOptions}
        weekendOptions={mockWeekendOptions}
        selectedSchedulerData={mockSelectedSchedulerData}
        editSchDia={true}
        setValue={mockSetValue}
      />
    );

    expect(screen.getByLabelText('Work Order Start Time')).toBeInTheDocument();
    expect(screen.getByText('Official Day Options')).toBeInTheDocument();
    expect(screen.getByText('Weekend Options')).toBeInTheDocument();
    expect(screen.getByText('Work Order Start Time')).toBeInTheDocument();

    
  });

  it('checks the function calls', () => {
    render(
      <WeeklySchedulerForm
        control={mockControl}
        WeekDays={mockWeekDays}
        errors={mockErrors}
        officialDayOptions={mockOfficialDayOptions}
        weekendOptions={mockWeekendOptions}
        selectedSchedulerData={mockSelectedSchedulerData}
        editSchDia={true}
        setValue={mockSetValue}
      />
    );

    expect(Calendar).toHaveBeenCalled();
    expect(Dropdown).toHaveBeenCalledTimes(2); 
    expect(MultiSelect).toHaveBeenCalled();
  });


  it('sets the initial values correctly based on selectedSchedulerData', () => {
    render(
      <WeeklySchedulerForm
        control={mockControl}
        WeekDays={mockWeekDays}
        errors={mockErrors}
        officialDayOptions={mockOfficialDayOptions}
        weekendOptions={mockWeekendOptions}
        selectedSchedulerData={mockSelectedSchedulerData}
        editSchDia={true}
        setValue={mockSetValue}
      />
    );

    expect(mockSetValue).toHaveBeenCalledWith('startTimeW', expect.any(Date));
    expect(mockSetValue).toHaveBeenCalledWith('officialDayOptionsW', mockWeekendOptions[0]);
    expect(mockSetValue).toHaveBeenCalledWith('weekendOptionsW', mockOfficialDayOptions[4]);
  });
});
