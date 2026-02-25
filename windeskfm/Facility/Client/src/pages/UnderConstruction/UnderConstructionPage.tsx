import React from "react";
import { useTranslation } from "react-i18next";

import "./UnderConstructionPage.css";

const UnderConstructionPage = () => {
  const { t } = useTranslation(["common"]);
  const infoImage = "/images/info.jpg";

  return (
    <>
      <div className="info-page">
        <div className="info-page-group">
          <div className="top-text-container">
            <span className="top-text"> {t("Bu bölümün windesk.fm")} </span>
            <br />
            <span className="top-text"> {t("dönüşümü devam etmektedir.")} </span>
          </div>

          <div className="info-image-container">
            <img src={infoImage} alt="info" />
          </div>

          <div className="bottom-text-container">
            <span className="bottom-text"> {t("windesk.fm ekibi")} </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default React.memo(UnderConstructionPage);
