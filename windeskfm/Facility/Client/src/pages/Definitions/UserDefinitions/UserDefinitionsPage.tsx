import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const UserDefinitionsPage = () => {
  const { t } = useTranslation(["common"]);
  const navigate = useNavigate();

  return (
    <div className="block-content">
      <div className="surface-ground px-4 py-8 md:px-6 lg:px-8">
        <div className="surface-ground">
          <div className="grid">
            <div className="col-12 lg:col-6 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/user-list")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2"> {t("User List")} </span>
                </div>
              </div>
            </div>

            {/* <div className="col-12 lg:col-4 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/assign-role-to-group")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2">{t("Assign Role to Group")}</span>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDefinitionsPage;
