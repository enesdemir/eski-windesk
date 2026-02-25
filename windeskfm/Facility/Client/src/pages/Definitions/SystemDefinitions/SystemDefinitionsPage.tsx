import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const SystemDefinitionsPage = () => {
  const { t } = useTranslation(["common"]);
  const navigate = useNavigate();

  return (
    <div className="block-content">
      <div className="surface-ground px-4 py-8 md:px-6 lg:px-8">
        <div className="surface-ground">
          <div className="grid">
            {/* <div className="col-12 lg:col-4 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/contact-list")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2"> {t("Contact")} </span>
                </div>
              </div>
            </div> */}
            <div className="col-12 lg:col-4 p-3">
              <div
                className="p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer"
                onClick={() => navigate("/language-file")}
              >
                <div>
                  <span className="text-900 text-xl font-medium mb-2">{t("Language File")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemDefinitionsPage;
