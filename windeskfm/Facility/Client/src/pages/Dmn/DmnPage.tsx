import React from "react";

import { DmnTable } from "./components/DmnTable";

const DmnPage = () => {
  return (
    <div className="container" id="DmnManagerBox">
      <DmnTable />
    </div>
  );
};

export default React.memo(DmnPage);
