import { configureStore } from '@reduxjs/toolkit'
import authReducer from "../features/auth/authSlice"
import languageReducer from "../features/language/languageSlice"
import workSpaceTreeDataReducer from "../features/workSpaceTreeData/workSpaceTreeDataSlice"
import pinnedWorkSpacesReducer from "../features/pinnedWorkSpaces/pinnedWorkSpacesSlice"
import componentStatusSliceReducer  from "../features/componentStatus/componentStatusSlice";
import defaultWorkSpaceReducer  from "../features/defaultWorkSpace/defaultWorkSpaceSlice";
import workSpaceOptionsDataSlice from '../features/workSpaceOptionsData/workSpaceOptionsDataSlice'
import workspaceReducer from "../features/WorkspaceListById/worksapceListByIdSlice"; // Import the workspace slice
import { setRoles, setRealmRoles } from "../features/userRoles/rolesReducer";
import emailTemplateSliceReducer from "../features/emailTemplate/emailTemplateSlice"


const store = configureStore({
  reducer: {
    auth: authReducer,
    language:languageReducer,
    workSpaceTreeData: workSpaceTreeDataReducer,
    pinnedWorkSpaces: pinnedWorkSpacesReducer,
    componentStatus: componentStatusSliceReducer,
    defaultWorkSpace: defaultWorkSpaceReducer,
    workSpaceOptions: workSpaceOptionsDataSlice, //it is not being used yet. It is experimental 
    workspace: workspaceReducer,
    roles: setRoles,
    realmRoles: setRealmRoles,
    emailTemplate: emailTemplateSliceReducer
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
})

export type RootState = ReturnType<typeof store.getState>

export type AppDispatch = typeof store.dispatch

export default store