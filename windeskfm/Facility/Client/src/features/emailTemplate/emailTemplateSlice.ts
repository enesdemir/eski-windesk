import { PayloadAction, createSlice } from "@reduxjs/toolkit";

import type { RootState } from "../../app/store";

interface EmailTemplate {
  items: {
    key:string;
  };
}

// Define the initial state using that type
const initialState: EmailTemplate = {
  items: {
    key: ""
  },
};

export const emailTemplateSlice = createSlice({
  name: "emailTemplate",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setEmailTemplateByRedux: (
      state,
      action: PayloadAction<{
        key: string;
      }>,
    ) => {
      state.items = action.payload;
    },
  },
});

export const { setEmailTemplateByRedux } = emailTemplateSlice.actions;

// Other code such as selectors can use the imported `RootState` type
export const emailTemplate = (state: RootState) => state.emailTemplate;

export default emailTemplateSlice.reducer;
