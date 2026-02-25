import { PayloadAction, createSlice } from "@reduxjs/toolkit";

import type { RootState } from "../../app/store";
import { HttpHeaders } from "../../interfaces/auth";

interface AuthState {
  auth: {
    auth?: boolean;
    type?: string;
    token?: string;
    realm?: string;
    firstName?: string;
    lastName?: string;
    username?: string;
    imageUrl?: string;
    dateFormat?: string;
    timeZone?: string;
    language?: string;
    id?: string;
    key?: string;
    roles?: string[];
    realmRoles?: string[];
  };
  httpHeaders: HttpHeaders;
}

// Define the initial state using that type
const initialState: AuthState = {
  auth: {
    auth: false,
    type: "",
    token: "",
    realm: "",
    firstName: "",
    lastName: "",
    username: "",
    imageUrl: "",
    dateFormat: "",
    timeZone: "",
    language: "",
    id: "",
    key: "",
    roles: [],
    realmRoles: [],
  },
  httpHeaders: {
    Authorization: "",
    userid: "",
    username: "",
    user: "",
    language: "",
  },
};

export const authSlice = createSlice({
  name: "auth",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    login: (
      state,
      action: PayloadAction<{
        type?: string;
        token?: string;
        realm?: string;
        firstName?: string;
        lastName?: string;
        username?: string;
        imageUrl?: string;
        dateFormat?: string;
        timeZone?: string;
        language?: string;
        id?: string;
        key?: string;
        roles?: string[];
        realmRoles?: string[];
      }>,
    ) => {
      state.auth = {
        auth: true,
        ...action.payload,
      };
    },
    logout: (state) => {
      state.auth = initialState.auth;
      state.httpHeaders = initialState.httpHeaders;
    },
    setHttpHeaders: (state, action: PayloadAction<HttpHeaders>) => {
      state.httpHeaders = {
        ...action.payload,
      };
    },
  },
});

export const { login, logout, setHttpHeaders } = authSlice.actions;

// Other code such as selectors can use the imported `RootState` type
export const selectAuth = (state: RootState) => state.auth;
export const selectHttpHeaders = (state: RootState) => state.auth.httpHeaders;

export default authSlice.reducer;
