import React from "react";

import { UserTable } from "./components";

const UserPage = () => {
  return (
    <>
      <UserTable />
    </>
  );
};

export default React.memo(UserPage);
