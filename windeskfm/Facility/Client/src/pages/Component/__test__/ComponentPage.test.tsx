import {current} from "@reduxjs/toolkit";
import "@testing-library/jest-dom";
import {
    fireEvent,
    getByAltText,
    getByPlaceholderText,
    getByTestId,
    render,
    screen,
    within
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import {Provider} from "react-redux";
import configureStore from "redux-mock-store";
import {callbackify} from "util";
import axios from "axios";
import ComponentPage from "../ComponentPage";
import {ComponentTable} from "../components";
const token = "Bearer eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJyWHlXNldXZEk5UUt1Q25hcWJzcnVWeG8zZ0xJa2R6TWd0ZlNIeVpybWIwIn0.eyJleHAiOjE2OTQ5Mzc0NjMsImlhdCI6MTY5NDA3MzQ2MywiYXV0aF90aW1lIjoxNjk0MDczNDYzLCJqdGkiOiJjYjU3OTkzNS1lOTQzLTQ1MjAtOWI5ZC1lOTU5MDdkNzI3ZmIiLCJpc3MiOiJodHRwOi8vMTcyLjMwLjk5LjEyMTo4MDgwL2F1dGgvcmVhbG1zL0lGTSIsImF1ZCI6WyJyZWFsbS1tYW5hZ2VtZW50IiwiaWZtX2ZhY2lsaXR5X2NsaWVudCIsImFjY291bnQiXSwic3ViIjoiNGFkY2NhODYtMzk4MS00MDE2LTk0MjEtMmJhYWVhY2M1MThmIiwidHlwIjoiQmVhcmVyIiwiYXpwIjoiZnJvbnQiLCJub25jZSI6IjFjYTU0ZmQ2LWVkMTItNDY2YS04Y2I2LWU2N2MzNWExNTcxZCIsInNlc3Npb25fc3RhdGUiOiJkOGE4MTUwZC05OTMyLTQ2NWEtYTM3Mi1mMjRhMGRkYzk1MTgiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIioiLCJodHRwOi8vMTAuMjUwLjIuODU6OTAwMCJdLCJyZWFsbV9hY2Nlc3MiOnsicm9sZXMiOlsiYWRtaW5fcm9sZSIsIm9mZmxpbmVfYWNjZXNzIiwidW1hX2F1dGhvcml6YXRpb24iLCJkZWZhdWx0LXJvbGVzLWlmbSJdfSwicmVzb3VyY2VfYWNjZXNzIjp7InJlYWxtLW1hbmFnZW1lbnQiOnsicm9sZXMiOlsidmlldy1yZWFsbSIsInZpZXctaWRlbnRpdHktcHJvdmlkZXJzIiwibWFuYWdlLWlkZW50aXR5LXByb3ZpZGVycyIsImltcGVyc29uYXRpb24iLCJyZWFsbS1hZG1pbiIsImNyZWF0ZS1jbGllbnQiLCJtYW5hZ2UtdXNlcnMiLCJxdWVyeS1yZWFsbXMiLCJ2aWV3LWF1dGhvcml6YXRpb24iLCJxdWVyeS1jbGllbnRzIiwicXVlcnktdXNlcnMiLCJtYW5hZ2UtZXZlbnRzIiwibWFuYWdlLXJlYWxtIiwidmlldy1ldmVudHMiLCJ2aWV3LXVzZXJzIiwidmlldy1jbGllbnRzIiwibWFuYWdlLWF1dGhvcml6YXRpb24iLCJtYW5hZ2UtY2xpZW50cyIsInF1ZXJ5LWdyb3VwcyJdfSwiaWZtX2ZhY2lsaXR5X2NsaWVudCI6eyJyb2xlcyI6WyJqb2ludHNwYWNlX3VwZGF0ZSIsInN5c3RlbV9jcmVhdGUiLCJ1c2VyX2RlbGV0ZSIsInRhc2tfZGVsZXRlIiwidGFza191cGRhdGUiLCJqb2ludHNwYWNlX3ZpZXciLCJ1c2VyX3VwZGF0ZSIsInZpZXdfc2FwIiwiY29udGFjdF91cGRhdGUiLCJ6b25lX2NyZWF0ZSIsImNvbXBvbmVudF92aWV3Iiwiem9uZV9leHBvcnQiLCJzeXN0ZW1fZXhwb3J0IiwiZ3JvdXBfdmlldyIsIndvcmtzcGFjZV9tYW5hZ2VyIiwiam9pbnRzcGFjZV9kZWxldGUiLCJjb250YWN0X2RlbGV0ZSIsInpvbmVfdmlldyIsIndvcmtzcGFjZV92aWV3Iiwid29ya2Zsb3dfZGVsZXRlIiwiZ3JvdXBfZGVsZXRlIiwidXNlcl92aWV3IiwidHlwZV9kZWxldGUiLCJmYWNpbGl0eV9jbGllbnRfcm9sZV9hZG1pbiIsImNvbXBvbmVudF9jcmVhdGUiLCJzdHJ1Y3R1cmVfdXBkYXRlIiwic2FwX3Bvc3QiLCJ3b3Jrc3BhY2VfY3JlYXRlIiwiY29tcG9uZW50X2V4cG9ydCIsImNsYXNzaWZpY2F0aW9uX2RlbGV0ZSIsInN5c3RlbV92aWV3Iiwic3lzdGVtX2RlbGV0ZSIsIndvcmtmbG93X3ZpZXciLCJzdHJ1Y3R1cmVfdmlldyIsImNvbXBvbmVudF91cGRhdGUiLCJzYXRfY3JlYXRlIiwid29ya3NwYWNlX2FkbWluIiwiY3JlYXRlX3NhcCIsInpvbmVfdXBkYXRlIiwiam9pbnRzcGFjZV9leHBvcnQiLCJmYWNpbGl0eV9jbGllbnRfcm9sZV91c2VyIiwicm9sZV92aWV3IiwiY29udGFjdF9jcmVhdGUiLCJjb250YWN0X3ZpZXciLCJ3b3Jrc3BhY2VfdXNlcl9hZG1pbiIsImpvaW50c3BhY2VfY3JlYXRlIiwidGFza19jcmVhdGUiLCJzdHJ1Y3R1cmVfZGVsZXRlIiwiY2xhc3NpZmljYXRpb25fdmlldyIsInR5cGVfY3JlYXRlIiwidGFza192aWV3Iiwid29ya3NwYWNlX3VwZGF0ZSIsIndvcmtzcGFjZV9kZWxldGUiLCJjb250YWN0X2V4Y2VsX2V4cG9ydCIsInR5cGVfdXBkYXRlIiwieXlzX2NyZWF0ZSIsInN0cnVjdHVyZV9leHBvcnQiLCJjbGFzc2lmaWNhdGlvbl91cGRhdGUiLCJ1bWFfcHJvdGVjdGlvbiIsInN0cnVjdHVyZV9jcmVhdGUiLCJncm91cF91cGRhdGUiLCJ3b3JrZmxvd191cGRhdGUiLCJ1c2VyX2NyZWF0ZSIsInR5cGVfZXhwb3J0Iiwiem9uZV9kZWxldGUiLCJjb21wb25lbnRfZGVsZXRlIiwiZ3JvdXBfY3JlYXRlIiwid29ya2Zsb3dfY3JlYXRlIiwic3RydWN0dXJlLWFzc2V0LXZpZXciLCJkZWxldGVfc2FwIiwieXlzX3ZpZXciLCJjbGFzc2lmaWNhdGlvbl9jcmVhdGUiLCJzeXN0ZW1fdXBkYXRlIiwidHlwZV92aWV3Il19LCJhY2NvdW50Ijp7InJvbGVzIjpbIm1hbmFnZS1hY2NvdW50Iiwidmlldy1hcHBsaWNhdGlvbnMiLCJ2aWV3LWNvbnNlbnQiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsImRlbGV0ZS1hY2NvdW50IiwibWFuYWdlLWNvbnNlbnQiLCJ2aWV3LXByb2ZpbGUiXX19LCJzY29wZSI6Im9wZW5pZCBwcm9maWxlIGVtYWlsIiwic2lkIjoiZDhhODE1MGQtOTkzMi00NjVhLWEzNzItZjI0YTBkZGM5NTE4IiwiZW1haWxfdmVyaWZpZWQiOnRydWUsIm5hbWUiOiLEsHNtZXQgQXRhbWVyIEF0YWxheSIsInByZWZlcnJlZF91c2VybmFtZSI6InVzZXIxIiwiZ2l2ZW5fbmFtZSI6IsSwc21ldCBBdGFtZXIiLCJsb2NhbGUiOiJ0ciIsImZhbWlseV9uYW1lIjoiQXRhbGF5In0.gJS7RTYTQ1Ef85Tbj0DY5vbRKZ-_hsRkeRN8uZYJDfNIdMy90sQfnDpy6v7PpJt5oicFEUymyVwuGnfy2Y7QETmliF2kw86Ls8vaWTKol0b1xSl02llPdV3FRRD6izcV2ZnEp6OEwJa2JfkpN8jROmYCr__KQrAYE65jp-MDctifPlFcWXljc3wMeYwKtXugfEKI2nZrXvRSgwoOZVgPFv9v1LcyNdM6-SQNV4X3Dky3ONZDNSz4Xx4Q7sIVc1s4x0vHZSaQqG2DOPNFyJftyEHkdbpbJR7gcYmThg_5KOvHBM7DHeHCpwNGGVyXX6VhxBf6q0INSwal28ZkaMyOfw";
const language = "en";
axios.defaults.headers.common.Authorization = token;
axios.defaults.headers.common.language = language;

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

test("renders the headers", () => {
    store = mockStore(initialState);
    const {getByText} = render (
        <Provider store={store}>
            <ComponentPage/>
        </Provider>
    );
    expect(getByText("Manage Components")).toBeInTheDocument();
    expect(getByText("Add Component")).toBeInTheDocument();
    expect(getByText("Advanced Search")).toBeInTheDocument();
    expect(getByText("Component List")).toBeInTheDocument();

    expect(() => getByText("Wrong Input")).toThrowError();
});

test("renders table columns", () => {
    store = mockStore(initialState);
    const {getByText} = render (
        <Provider store={store}>
            <ComponentPage/>
        </Provider>,
    );
    const columnsNodesList = document.querySelectorAll(".p-column-title");


    const columnsNodesListArray = Array.from(columnsNodesList).map((element) => element.textContent);
    const columnLabels = [
        "",
        "Image",
        "Component Type",
        "Name",
        "Space Name",
        "Description",
        "Tag Number"
    ];

    columnLabels.forEach((label) => {
        expect(columnsNodesListArray).toContain(label);
    });
});
/*
test("renders dropdown", () => {
    store = mockStore(initialState);
    const {getByText} = render (
        <Provider store={store}>
            <TypePage/>
        </Provider>,
    );
    const columnsNodesList = document.querySelectorAll(".p-checkbox p-component");


    const columnsNodesListArray = Array.from(columnsNodesList).map((element) => element.textContent);
    const columnLabels = [
        "",
        "Image",
        "Component Type",
        "Name",
        "Space Name",
        "Description",
        "Tag Number"
    ];


    columnLabels.forEach((label) => {
        expect(columnsNodesListArray).toContain(label);
    });
});
*/
const mockSearch = jest.fn()
// BUTTON UNIT TESTS
describe("Button Tests", () => {
    test("renders search button placeholder", async () => {
        store = mockStore(initialState);
        const {getByText} = render (
            <Provider store={store}>
                <ComponentPage/>
            </Provider>
        );

        const searchBar = screen.getByPlaceholderText("Search");

        fireEvent.change(searchBar, {
            target: {
                value: "cemre"
            }
        });
        /*fireEvent.keyDown(domNode, {
    key: 'Enter',
    code: 'Enter',
    charCode: 13
})*/


        const inputValue = (searchBar as HTMLInputElement).value;
        expect(inputValue).toBe("cemre");

    });

    test('render buttons of the page', async () => {
        store = mockStore(initialState);
        const {getByText} = render (
            <Provider store={store}>
                <ComponentPage/>
            </Provider>,
        );
        const addCompButton = await screen.findByRole("button", {name: "Add Component"});
        const importButton = screen.getByRole("button", {name: "Import"});
        const exportButton = await screen.findByRole("button", {name: "Export"});
        const clearButton = screen.getByRole("button", {name: "Clear"});
        const moreColButton = document.getElementsByClassName("p-button-label");
        const moreCol = moreColButton[4];
        const errorCheck = screen.queryByText("ErrorCheck");

        expect(addCompButton).toBeVisible();
        expect(importButton).toBeVisible();
        expect(exportButton).toBeVisible();
        expect(clearButton).toBeVisible();
        expect(moreCol).toBeVisible();
        expect(errorCheck).not.toBeInTheDocument();
    });

});
