import React, { useState } from "react";
import env from "@env";
import { useTranslation } from "react-i18next";
import { To, useNavigate } from "react-router-dom";
import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";

const AnalyticsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [hovered, setHovered] = useState(null); // Track which h5 is hovered

  const handleNavigation = (path: To) => {
    navigate(path);
  };

  const handleMouseEnter = (index: React.SetStateAction<null>) => {
    setHovered(index);
  };

  const handleMouseLeave = () => {
    setHovered(null);
  };

  const getStyle = (index: null) => ({
    cursor: "pointer",
    color: hovered === index ? "#48A8E8" : "black",
    transition: "color 0.3s ease",
  });
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_REPORTS_PAGE}></SignumSuperset>
      {/* //    <div
    //   style={{
    //     width: "100%",
    //     height: "100%",
    //     display: "flex",
    //     flexDirection: "column",
    //     margin: 0,
    //     padding: 0,
    //     minHeight: "100vh",
    //     boxSizing: "border-box",
    //   }}
    // >
    //    <iframe
    //     src={
    //       env.VITE_IS_DEVELOPMENT === "demo" ? env.VITE_API_SUPERSET_ANALYTICS_DEMO : env.VITE_API_SUPERSET_ANALYTICS
    //     }
    //     frameBorder="0"
    //     style={{
    //       width: "100%",
    //       height: "100%",
    //       flex: 1,
    //       border: "none",
    //     }}
    //   ></iframe> 
    // </div> */}
      {/* <div className="pl-5">
        <h1>{t("Analytics Page")}</h1>
        <div>
          <h5 style={{ cursor: "pointer" }} onClick={() => handleNavigation("/workorder-report")}>
            - {t("Workorder Report")}
          </h5>
          <h5 style={{ cursor: "pointer" }} onClick={() => handleNavigation("/request-report")}>
            - {t("Issue Report")}
          </h5>
          <h5 style={{ cursor: "pointer" }} onClick={() => handleNavigation("/open-workorder-by-asset-report")}>
            - {t("Distribution of Open Work Orders by Assets")}
          </h5>
          <h5 style={{ cursor: "pointer" }} onClick={() => handleNavigation("/number-rates-workorder-report")}>
            - {t("Number and Rates of Work Orders")}
          </h5>
          <h5 style={{ cursor: "pointer" }} onClick={() => handleNavigation("/workorder-history-report")}>
            - {t("Work Order Status History Report")}
          </h5>
          <h5 style={{ cursor: "pointer" }} onClick={() => handleNavigation("/workorder-type-report")}>
            - {t("Comparative Work Order Type Report")}
          </h5>
          <h5 style={{ cursor: "pointer" }} onClick={() => handleNavigation("/workorder-duration-report")}>
            - {t("Work Order Duration Report")}
          </h5>
          <h5 style={{ cursor: "pointer" }} onClick={() => handleNavigation("/asset-group-report")}>
            - {t("Asset Group Properties")}
          </h5>
        </div>
      </div> */}
    </>
  );
};

export default AnalyticsPage;
