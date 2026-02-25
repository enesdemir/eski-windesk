import React from "react";
import { useTranslation } from "react-i18next";

import SessionTable from "../SessionManagement/Components/SessionTable";

const SessionManagementPage = () => {
  const { t } = useTranslation(["common"]);

  return (
    <div className="container" id="ContactManagerBox">
      <h1 id="ContactManagerTitle">{t("Session Management")}</h1>
      <div className="card" id="ContactManagerCard">
        <SessionTable />
      </div>
    </div>
  );
};

export default React.memo(SessionManagementPage);
