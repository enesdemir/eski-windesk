import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";

interface Node {
  items: {
    cantDeleted: boolean;
    children: Node[];
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    realm: string;
    tag: string[];
    formTypeId?: string;
    _id: {
      low: string;
      high: string;
    };
    icon?: string;
    label?: string;
    parentId?: string;
    className?: string;
    code?: string;
  };
}

// Define the initial state using that type
const initialState: Node = {
  items: {
    cantDeleted: false,
    children: [],
    description: "",
    isActive: true,
    isDeleted: false,
    key: "",
    name: "",
    realm: "",
    tag: [],
    _id: {
      low: "",
      high: "",
    },
    icon: "",
    label: "",
    parentId: "",
    className: "",
    code: ""
  },
};

export const workSpaceOptionsDataSlice = createSlice({
  name: "workSpaceOptionsData",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setWorkSpaceOptions: (
      state,
      action: PayloadAction<{
        cantDeleted: boolean;
        children: Node[];
        description: string;
        isActive: boolean;
        isDeleted: boolean;
        key: string;
        name: string;
        realm: string;
        tag: string[];
        formTypeId?: string;
        _id: {
          low: string;
          high: string;
        };
        icon?: string;
        label?: string;
        parentId?: string;
        className?: string;
        code?: string;
      }>
    ) => {
      state.items = action.payload;
    }
  },
});

export const { setWorkSpaceOptions } = workSpaceOptionsDataSlice.actions;

// Other code such as selectors can use the imported `RootState` type
export const workSpaceOptions = (state: RootState) => state.workSpaceOptions;

export default workSpaceOptionsDataSlice.reducer;
