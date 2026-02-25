import "@testing-library/jest-dom";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";

import Dashboard from "./Dashboard";

test("renders all containers with correct texts", () => {
  const { getByText } = render(<Dashboard />);

  expect(getByText("Work Orders on Me")).toBeInTheDocument();
  expect(getByText("Work Orders in My Group")).toBeInTheDocument();
  expect(getByText("Awaiting Approval")).toBeInTheDocument();
});

test("renders chart", () => {
  const { getById } = render(<Dashboard />);
  const chartContainer = document.querySelector("#order-chart");
  expect(chartContainer).not.toBeNull();
});
