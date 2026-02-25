import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "../../../app/hook";

const UnauthorizedPage = () => {
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const unauthorizedImage = "./images/401.png";

  return (
    <div className="text-center">
      <h1 className="display-4">{t("Unauthorized")}</h1>
      <p className="lead" style={{ fontSize: "18pt" }}>
        {t("You are not authorized to view this page. Please")} <Link to="/">{t("Home")}</Link>
        {t(" to continue.")}
      </p>
      <img src={unauthorizedImage} alt="Unauthorized" className="logo" style={{ maxWidth: "52%", height: "auto" }} />
    </div>
  );
};

export default UnauthorizedPage;
