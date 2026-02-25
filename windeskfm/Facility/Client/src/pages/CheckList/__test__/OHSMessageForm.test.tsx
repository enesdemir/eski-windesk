import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import OHSMessageForm from "../forms/OHSMessageForm";
import { useForm } from "react-hook-form";
import { useUpdateRegulationMutation } from "../../../graphql/mutations/workorder/checklist.mutation.hooks";

// Mock dependencies
jest.mock("react-hook-form", () => ({
  ...jest.requireActual("react-hook-form"),
  useForm: jest.fn(),
}));

jest.mock("../../../graphql/mutations/workorder/checklist.mutation.hooks", () => ({
  useUpdateRegulationMutation: jest.fn(),
}));

jest.mock("react-i18next", () => ({
  useTranslation: jest.fn().mockReturnValue({
    t: (key: string) => key,
  }),
}));

jest.mock("uuid", () => ({
  v4: jest.fn().mockReturnValue("mocked-uuid"),
}));

describe("OHSMessageForm", () => {
  const mockSetAddDiaOHSMessageForm = jest.fn();
  const mockSetEditDiaOHSMessageForm = jest.fn();
  const mockSetOHSMessages = jest.fn();
  const mockChecklistRegulationRefetch = jest.fn();
  const mockHandleSubmit = jest.fn((fn) => () => fn({
    name: "Test Name",
    description: "Test Description",
  }));

  beforeEach(() => {
    (useForm as jest.Mock).mockReturnValue({
      register: jest.fn(),
      handleSubmit: mockHandleSubmit,
      formState: { errors: {} },
      setValue: jest.fn(),
      reset: jest.fn(),
    });

    (useUpdateRegulationMutation as jest.Mock).mockReturnValue([
      jest.fn().mockResolvedValue({ data: { createRegulation: { properties: { name: "Test Name", description: "Test Description" } } } }),
      { data: null, loading: false, error: null },
    ]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should render the form correctly and handle form submission for adding a new OHS message", async () => {
    render(
      <OHSMessageForm
        addDiaOHSMessageForm={true}
        setAddDiaOHSMessageForm={mockSetAddDiaOHSMessageForm}
        editDiaOHSMessageForm={false}
        setEditDiaOHSMessageForm={mockSetEditDiaOHSMessageForm}
        setOHSMessages={mockSetOHSMessages}
        OHSMessages={[]}
        checklistRegulationRefetch={mockChecklistRegulationRefetch}
      />
    );

    expect(screen.getByText("Add OHS Message")).toBeInTheDocument();

    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("OHS Message")).toBeInTheDocument();

    // Simulate user input
    const nameInput = screen.getByTestId('name-input');
    fireEvent.change(nameInput, { target: { value: 'Test Name' } });
    const descriptionInput = screen.getByTestId('description-input');
    fireEvent.change(descriptionInput, { target: { value: 'Test Description' } });

    fireEvent.click(screen.getByRole("button", { name: /Submit/i }));

    console.log('mockSetOHSMessages calls:', mockSetOHSMessages.mock.calls);

    expect(mockSetOHSMessages).toHaveBeenCalledTimes(1);
    
    expect(mockSetAddDiaOHSMessageForm).toHaveBeenCalledWith(false);
  });
});
