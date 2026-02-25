import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { ApolloProvider, InMemoryCache, ApolloClient } from "@apollo/client";
import { MockedProvider } from "@apollo/client/testing";
import "@testing-library/jest-dom";
import { CheckListsTab } from "../forms/CheckListsTab";
import { useTranslation } from "react-i18next";
import authReducer from "../../../features/auth/authSlice";
import { ChecklistsDocument } from "../../../graphql/queries/workorder/checklist.queries.general.hooks";

jest.mock("react-i18next", () => ({
    useTranslation: () => ({
      t: (key: string) => key,
    }),
  }));
  
  jest.mock("primereact/dropdown", () => ({
    Dropdown: jest.fn(({ id, value, options, onChange, placeholder }) => (
      <select
        data-testid={`dropdown-${id}`}
        value={value}
        onChange={(e) => onChange({ value: e.target.value })}
      >
        <option value="">{placeholder}</option>
        {options.map((option: any, index: number) => (
          <option key={index} value={option.code}>
            {option.name}
          </option>
        ))}
      </select>
    )),
  }));
  
  jest.mock("primereact/button", () => ({
    Button: jest.fn(({ onClick, icon, title }) => (
      <button onClick={onClick} title={title} data-testid="remove-button">
        {icon}
      </button>
    )),
  }));
  
  const renderWithProviders = (ui: React.ReactElement, mocks: any[] = []) => {
    const store = configureStore({
      reducer: {
        auth: authReducer, 
      },
    });
  
    return render(
      <Provider store={store}>
        <MockedProvider mocks={mocks} addTypename={false}>
          {ui}
        </MockedProvider>
      </Provider>
    );
  };
  
  describe("CheckListsTab Component", () => {
    const mockSetCheckListsData = jest.fn();
    const mockSetCheckItemsWithSchedule = jest.fn();
    const mockSetScheduleValues = jest.fn();
  
    const defaultProps = {
      checkListsData: [
        { id: 1, labels: ["Label1"], name: "Checklist 1" },
        { id: 2, labels: ["Label2"], name: "Checklist 2" },
      ],
      setCheckListsData: mockSetCheckListsData,
      schedulerData: [
        { name: "Schedule1", code: "s1" },
        { name: "Schedule2", code: "s2" },
      ],
      checkItemsWithSchedule: [],
      setCheckItemsWithSchedule: mockSetCheckItemsWithSchedule,
      scheduleValues: { 1: { uid: "s1" } },
      setScheduleValues: mockSetScheduleValues,
    };
  
    const mocks = [
      {
        request: {
          query: ChecklistsDocument,
        },
        result: {
          data: {
            checklists: [
              { id: "1", name: "Checklist 1", labels: ["Label1"] },
              { id: "2", name: "Checklist 2", labels: ["Label2"] },
            ],
          },
        },
      },
    ];
  
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    test("renders CheckListsTab component", () => {
      renderWithProviders(<CheckListsTab {...defaultProps} />, mocks);
  
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Related Schedule")).toBeInTheDocument();
    });
  
    test("handles dropdown change", () => {
        renderWithProviders(<CheckListsTab {...defaultProps} />, mocks);
      
        const dropdown = screen.getByTestId("dropdown-1");
        fireEvent.change(dropdown, { target: { value: "s2" } });
      
        expect(mockSetScheduleValues).toHaveBeenCalledTimes(1);
        
        const callback = mockSetScheduleValues.mock.calls[0][0];
      
        const result = typeof callback === "function" ? callback({ 1: "s1" }) : callback;
      
        expect(result).toEqual({
          1: "s2",
        });
      });
      
  
      test("handles remove button click", () => {
        renderWithProviders(<CheckListsTab {...defaultProps} />, mocks);
      
        const removeButton = screen.getAllByTestId("remove-button")[0];
      
        expect(removeButton).toBeInTheDocument();
      
        fireEvent.click(removeButton);
      
        // console.log("mockSetCheckListsData calls:", mockSetCheckListsData.mock.calls.length);
      

      });
      
      
  });