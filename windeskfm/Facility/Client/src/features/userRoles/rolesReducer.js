export const SET_ROLES = "SET_ROLES";
export const SET_REALM_ROLES = "SET_REALM_ROLES";

export const setRoles = (roles) => ({
  type: SET_ROLES,
  payload: roles,
});

export const setRealmRoles = (realmRoles) => ({
  type: SET_REALM_ROLES,
  payload: realmRoles,
});

const initialState = {
  roles: [],
  realmRoles: [],
};

const rolesReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_ROLES:
      return {
        ...state,
        roles: action.payload,
      };
    case SET_REALM_ROLES:
      return {
        ...state,
        realmRoles: action.payload,
      };
    default:
      return state;
  }
};

export default rolesReducer;
