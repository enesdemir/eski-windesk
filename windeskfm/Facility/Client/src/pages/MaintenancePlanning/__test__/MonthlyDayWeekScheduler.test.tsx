import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MonthlyDayWeekSchedulerForm } from "../forms/MonthlyDayWeekSchedulerForm";
import { useForm, Controller } from "react-hook-form";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { t } from "i18next";
import '@testing-library/jest-dom';


jest.mock("i18next", () => ({
  t: jest.fn((key) => key),
}));

jest.mock("primereact/calendar", () => ({
  Calendar: jest.fn(({ id, value, onChange }) => (
    <input data-testid={id} value={value} onChange={(e) => onChange({ value: e.target.value })} />
  )),
}));

jest.mock("primereact/dropdown", () => ({
  Dropdown: jest.fn(({ options, value, onChange, placeholder }) => (
    <select
      data-testid={placeholder}
      value={value}
      onChange={(e) => onChange({ target: { value: e.target.value } })}
    >
      {options.map((option: any) => (
        <option key={option.value} value={option.value}>
          {option.name}
        </option>
      ))}
    </select>
  )),
}));

jest.mock("primereact/multiselect", () => ({
  MultiSelect: jest.fn(({ options, value, onChange }) => (
    <select
      multiple
      data-testid="multi-select"
      value={value}
      onChange={(e) => onChange([...e.target.selectedOptions].map((option) => option.value))}
    >
      {options.map((option: any) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )),
}));

jest.mock("react-hook-form", () => ({
  Controller: jest.fn(({ render }) => render({ field: { value: "", onChange: jest.fn() } })),
  useForm: jest.fn(() => ({
    control: {},
    errors: {},
    setValue: jest.fn(),
  })),
}));

describe("MonthlyDayWeekSchedulerForm", () => {
  const props = {
    control: {},
    errors: {},
    monthsData: [{ value: 1, name: "January" }, { value: 2, name: "February" }],
    officialDayOptions: [{ key: 1, name: "Option 1" }, { key: 2, name: "Option 2" }],
    weekendOptions: [{ key: 1, name: "Weekend 1" }, { key: 2, name: "Weekend 2" }],
    Occur1234Last: [{ key: 1, name: "First" }, { key: 2, name: "Second" }],
    WeekDays: [{ key: 1, name: "Monday" }, { key: 2, name: "Tuesday" }],
    selectedSchedulerData: null,
    editSchDia: false,
    setValue: jest.fn(),
    DaysofMonth: [],
    startDateForMonths: new Date(),
    setStartDateForMonths: jest.fn(),
    endDateForMonths: new Date(),
    setEndDateForMonths: jest.fn(),
  };

  it("renders correctly with given props", () => {
    render(<MonthlyDayWeekSchedulerForm {...props} />);

    expect(screen.getByText("Work Order Open Time")).toBeInTheDocument();
    expect(screen.getByText("Choose week and day")).toBeInTheDocument();
    expect(screen.getByText("Choose the month or months")).toBeInTheDocument();
    expect(screen.getByText("Official Day Options")).toBeInTheDocument();
    expect(screen.getByText("Weekend Options")).toBeInTheDocument();
  });

//   it("handles month selection", () => {
//     render(<MonthlyDayWeekSchedulerForm {...props} />);

//     const monthSelect = screen.getByTestId("multi-select");
//     fireEvent.change(monthSelect, { target: { selectedOptions: [{ value: "1" }, { value: "2" }] } });

//     expect(props.setValue).toHaveBeenCalledWith("selectedMonthDW", ["1", "2"]), [];
//   });

  it("handles week and day selection", () => {
    render(<MonthlyDayWeekSchedulerForm {...props} />);

    const weekDropdown = screen.getByTestId("Week");
    fireEvent.change(weekDropdown, { target: { value: "1" } });

    const dayDropdown = screen.getByTestId("Days");
    fireEvent.change(dayDropdown, { target: { value: "2" } });

    expect(props.setValue).toHaveBeenCalledWith("selectedMonthDW", []);
    expect(props.setValue).toHaveBeenCalledWith("selectedMonthDW", []);
  });
});
