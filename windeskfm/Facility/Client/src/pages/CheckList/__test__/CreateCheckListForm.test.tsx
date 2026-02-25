import React from 'react';
import "@testing-library/jest-dom";
import {
    screen,
    render
} from "@testing-library/react";
import {Provider} from "react-redux";
import configureStore from "redux-mock-store";
import CreateCheckListForm from '../forms/CreateCheckListForm';
import "./style/SignumTableOverlayPanel.scss";
import { MockedProvider } from '@apollo/client/testing';
import { gql } from '@apollo/client';

const GET_CHECKLIST_QUERY = gql`
  query GetCheckList {
    checkList {
      id
      description
    }
  }
`;

const mocks = [
    {
      request: {
        query: GET_CHECKLIST_QUERY,
      },
      result: {
        data: {
          checkList: [{ id: '1', description: 'Sample Checklist' }],
        },
      },
    },
  ];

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

test('renders checklist form', async () => {
    store = mockStore(initialState);
    const {container} = render (
        <MockedProvider mocks={mocks} addTypename={false}>
            <Provider store={store}>
                <CreateCheckListForm
                    submitted={false}
                    setSubmitted={() => {}}
                    addDia={true}
                    setAddDia={() => {}}
                    editDia={false}
                    setEditDia={() => {}}
                    checkListRefetch={() => {}}
                    selectedUpdateChecklist={undefined}
                    setSelectedUpdateDataChecklist={() => {}}
                    cloneDia={false}
                    setCloneDia={() => {}}
                    selectedCloneDataChecklist={undefined}
                    setSelectedCloneDataChecklist={() => {}}
                />
            </Provider>
      </MockedProvider>
      
        
    );
  
    //console.log(container.innerHTML);
        expect(document.getElementById("ClientComponentFormNameInputText")).toBeVisible();

        expect(document.getElementById("ClientComponentFormNameTitle")).toBeInTheDocument();
        expect(document.getElementById("ClientComponentFormNameBox")).toBeInTheDocument();

        expect(screen.getByLabelText("Close")).toBeVisible();
        
        expect(screen.getByTitle("Submit")).toBeVisible();
        expect(screen.getByLabelText("Add Check List")).toBeVisible();

       
});
