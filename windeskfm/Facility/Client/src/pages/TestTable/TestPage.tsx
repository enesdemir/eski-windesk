import React from "react";

import { TestTable } from "./components";

const TestPage = () => {
  return (
    <>
      <TestTable />
    </>
  );
};

export default React.memo(TestPage);
