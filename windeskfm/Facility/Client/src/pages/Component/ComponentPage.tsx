import React from "react";
import { useSearchParams } from "react-router-dom";

import { ComponentTable } from "./components";

const ComponentPage = () => {
  const [searchParams] = useSearchParams();

  return (
    <>
      <ComponentTable selectedTypeId={searchParams.get("type")} />
    </>
  );
};

export default React.memo(ComponentPage);
