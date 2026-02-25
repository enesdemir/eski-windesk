import React from "react";
import { CompanyTable } from "./components/CompanyTable";

const CompanyPage = () => {
  return (
    <>
      <CompanyTable />
    </>
  );
};

export default React.memo(CompanyPage);
