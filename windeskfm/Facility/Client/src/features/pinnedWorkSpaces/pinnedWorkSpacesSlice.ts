import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";

interface Node {
  items: {
    canDelete: boolean;
    items: Node[];
    isActive: boolean;
    isDeleted: boolean;
    isArchived: boolean;
    key: string;
    name: string;
    tag: string[];
    icon?: string;
    label?: string;
    owner?: string;
  };
}

// Define the initial state using that type
const initialState: Node = {
  items: {
    canDelete: true,
    items: [],
    isActive: true,
    isDeleted: false,
    isArchived: false,
    key: "0",
    name: "",
    tag: [],
    icon: "",
    label: "",
    owner: "",
  },
};

export const pinnedWorkSpacesSlice = createSlice({
  name: "pinnedWorkSpaces",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setPinnedWorkSpacesRedux: (
      state,
      action: PayloadAction<{
        canDelete: boolean;
        items: Node[];
        isActive: boolean;
        isDeleted: boolean;
        isArchived: boolean;
        key: string;
        name: string;
        tag: string[];
        icon?: string;
        label?: string;
        owner?: string;
      }>
    ) => {
      state.items = action.payload;
    }
  },
});

export const { setPinnedWorkSpacesRedux } = pinnedWorkSpacesSlice.actions;

// Other code such as selectors can use the imported `RootState` type
export const pinnedWorkSpaces = (state: RootState) => state.pinnedWorkSpaces;

export default pinnedWorkSpacesSlice.reducer;
