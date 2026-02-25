import React from "react";

import { AnnouncementTable } from "./components";

const AnnouncementPage = () => {
  return (
    <>
      <AnnouncementTable />
    </>
  );
};

export default React.memo(AnnouncementPage);
