import React from "react";

import { SitesTable } from "./components/SitesTechnicalTable";

const SitesPage = () => {
  return (
    <>
      <SitesTable />
    </>
  );
};

export default React.memo(SitesPage);
