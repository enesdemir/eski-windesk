import { createSlice } from "@reduxjs/toolkit";

interface Status {
  status: string;
}

const initialState: Status = {
    status: ""
};
export const componentStatusSlice = createSlice({
  name: "componentStatus",
  initialState,
  reducers: {
    setComponentStatus: (state, action) => {
      state.status = action.payload;
    }
  }
});

export const {setComponentStatus}  =componentStatusSlice.actions
export default componentStatusSlice.reducer;