import React from "react";
import '@testing-library/jest-dom';
import { render, screen } from "@testing-library/react";
import { CheckItemsList } from "../components/CheckItemsList";
import { useCheckItemsQuery } from "../../../graphql/queries/workorder/checklist.queries.general.hooks";
import { useAppSelector } from "../../../app/hook";
import { t } from "i18next";

jest.mock("../../../graphql/queries/workorder/checklist.queries.general.hooks", () => ({
  useCheckItemsQuery: jest.fn(),
}));

jest.mock("../../../app/hook", () => ({
  useAppSelector: jest.fn(),
}));

jest.mock("i18next", () => ({
  t: jest.fn((key) => key),
}));

describe("CheckItemsList", () => {
  const mockAuth = { auth: { realm: "testRealm" } };
  const setSelectedCheckList = jest.fn();

  beforeEach(() => {
    (useAppSelector as jest.Mock).mockReturnValue(mockAuth);
  });


  it("should render error message when there is an error", () => {
    (useCheckItemsQuery as jest.Mock).mockReturnValue({
      data: null,
      loading: false,
      error: true,
    });

    render(<CheckItemsList selectedCheckList={{ key: "testKey" }} setSelectedCheckList={setSelectedCheckList} />);
    
    expect(screen.getByText("Error...")).toBeInTheDocument();
  });

  it("should render check items when data is available", () => {
    const mockData = {
      checkListMains: [
        {
          parentOfCheckList: [
            {
              includesOfCheckItems: [
                { key: "item1", name: "Check Item 1" },
                { key: "item2", name: "Check Item 2" },
              ],
            },
          ],
        },
      ],
    };

    (useCheckItemsQuery as jest.Mock).mockReturnValue({
      data: mockData,
      loading: false,
      error: false,
    });

    render(<CheckItemsList selectedCheckList={{ key: "testKey" }} setSelectedCheckList={setSelectedCheckList} />);

    expect(screen.getByText("Check Item 1")).toBeInTheDocument();
    expect(screen.getByText("Check Item 2")).toBeInTheDocument();
  });

  it("should render message when there are no check items", () => {
    const mockData = {
      checkListMains: [],
    };

    (useCheckItemsQuery as jest.Mock).mockReturnValue({
      data: mockData,
      loading: false,
      error: false,
    });

    render(<CheckItemsList selectedCheckList={{ key: "testKey" }} setSelectedCheckList={setSelectedCheckList} />);

    expect(screen.getByText("There is no check item in this list.")).toBeInTheDocument();
  });
});
