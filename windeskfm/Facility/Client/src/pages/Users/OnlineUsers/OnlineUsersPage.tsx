import React from "react";
import { useTranslation } from "react-i18next";

import { OnlineUsersTable } from "./components/OnlineUsersTable";

const OnlineUsersPage: React.FC = () => {
  const { t } = useTranslation(["common"]);

  return (
    <div className="grid">
      <div className="col-12">
        <div className="card">
          <h1>{t("Online Users")}</h1>
          <OnlineUsersTable />
        </div>
      </div>
    </div>
  );
};

export default OnlineUsersPage;