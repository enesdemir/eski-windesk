import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const WorkPlaceDefinitionsPage = () => {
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
                onClick={() => navigate("/workspaces")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2"> {t("Work Space List")} </span>
                </div>
              </div>
            </div>
            {/* <div className="col-12 lg:col-6 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/decision-model-notations")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2">{t("DMN")}</span>
                </div>
              </div>
            </div> */}
            {/* <div className="col-12 lg:col-6 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/task-types")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2">{t("Task Types")}</span>
                </div>
              </div>
            </div> */}
            <div className="col-12 lg:col-6 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/work-order-classifications")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2">{t("Work Order Classifications")}</span>
                </div>
              </div>
            </div>

            <div className="col-12 lg:col-6 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/user-classifications")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2">{t("User Classifications")}</span>
                </div>
              </div>
            </div>

            <div className="col-12 lg:col-6 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/employee-classifications")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2">{t("Employee Classifications")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkPlaceDefinitionsPage;
