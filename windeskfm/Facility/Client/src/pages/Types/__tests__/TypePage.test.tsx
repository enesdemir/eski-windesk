import {current} from "@reduxjs/toolkit";
import "@testing-library/jest-dom";
import {
    fireEvent,
    getByAltText,
    getByTestId,
    render,
    screen
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import {Provider} from "react-redux";
import configureStore from "redux-mock-store";
import {callbackify} from "util";

import TypePage from "../TypePage";

const initialState = {
    auth: {
        auth: {
            id: "id"
        }
    },
    language: {
        languages: "en"
    },
    pinnedWorkSpaces: {
        items: []
    },
    workSpaceTreeData: {
        items: {
            _id: {
                low: ""
            }
        }
    }
};
const mockStore = configureStore();
let store: any;

test("renders the page", () => {
    store = mockStore(initialState);
    const {getByText} = render (
        <Provider store={store}>
            <TypePage/>
        </Provider>,
    );
    expect(getByText("Manage Types")).toBeInTheDocument();
    expect(getByText("Add Type")).toBeInTheDocument();
    expect(getByText("Advanced Search")).toBeInTheDocument();
    expect(() => getByText("Wrong Input")).toThrowError();
});

test("renders table columns", () => {
    store = mockStore(initialState);
    const {getByText} = render (
        <Provider store={store}>
            <TypePage/>
        </Provider>,
    );
    const columnsNodesList = document.querySelectorAll("div.p-column-header-content");
    const columnsNodesListArray = Array.from(columnsNodesList).map((element) => element.textContent);
    const columnLabels = [
        "",
        "Image",
        "Name",
        "Model No",
        "Model Reference",
        "Super Set",
        ""
    ];
    columnLabels.forEach((label) => {
        expect(columnsNodesListArray).toContain(label);
    });
    expect(document.querySelectorAll(".p-column-title")).toHaveLength(8);
});

test("renders the buttons", () => {
    store = mockStore(initialState);
    const {getByText} = render (
        <Provider store={store}>
            <TypePage/>
        </Provider>,
    );

    const buttonNodesList = document.querySelectorAll("button.p-button-label");
    const buttonNodesListArray = Array.from(buttonNodesList).map((element) => element.textContent);
    const buttonNames = [
        "Add Type",
        "Import",
        "Export",
        "Clear",
        " ",
        "Confirm",
        " "
    ]; // "" More columns button
    buttonNodesListArray.forEach((label) => {
        expect(buttonNames).toContain(label);
    });
});
