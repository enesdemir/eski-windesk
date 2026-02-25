import { PayloadAction, createSlice } from "@reduxjs/toolkit";

import type { RootState } from "../../app/store";

interface DefaultWorkSpace {
  items: {
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: string;
    id: number;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    timezone: string;
    owner: string;
    tag: string[];
    labels: string[];
    updatedAt: string;
    workflows: [];
    category: string;
  };
}

// Define the initial state using that type
const initialState: DefaultWorkSpace = {
  items: {
    canDelete: false,
    canDisplay: false,
    createdAt: "",
    id: 0,
    isActive: false,
    isDeleted: false,
    key: "",
    name: "",
    timezone: "",
    owner: "",
    tag: [],
    labels: [],
    updatedAt: "",
    workflows: [],
    category: "",
  },
};

export const defaultWorkSpaceSlice = createSlice({
  name: "defaultWorkSpace",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setDefaultWorkSpaceByRedux: (
      state,
      action: PayloadAction<{
        canDelete: boolean;
        canDisplay: boolean;
        createdAt: string;
        id: number;
        isActive: boolean;
        isDeleted: boolean;
        key: string;
        name: string;
        owner: string;
        timezone: string;
        tag: string[];
        labels: string[];
        updatedAt: string;
        workflows: [];
        category: string;
      }>,
    ) => {
      state.items = action.payload;
    },
  },
});

export const { setDefaultWorkSpaceByRedux } = defaultWorkSpaceSlice.actions;

// Other code such as selectors can use the imported `RootState` type
export const defaultWorkSpace = (state: RootState) => state.defaultWorkSpace;

export default defaultWorkSpaceSlice.reducer;
