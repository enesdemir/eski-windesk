import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";

// Define the structure of a single workspace
interface Workspace {
  // Define the properties of a workspace here
  // Example:
  id: string;
  name: string;
  // Add other properties as needed
}

interface WorkspaceList {
  workspaces: Workspace[];
}

// Define the initial state using that type
const initialState: WorkspaceList = {
  workspaces: []
};

export const workspaceSlice = createSlice({
  name: "workspace",
  initialState,
  reducers: {
    setWorkspaces: (state, action: PayloadAction<Workspace[]>) => {
      state.workspaces = action.payload;
    }
  },
});

export const { setWorkspaces } = workspaceSlice.actions;

// Other code such as selectors can use the imported `RootState` type
export const selectWorkspaces = (state: RootState) => state.workspace.workspaces;

export default workspaceSlice.reducer;
