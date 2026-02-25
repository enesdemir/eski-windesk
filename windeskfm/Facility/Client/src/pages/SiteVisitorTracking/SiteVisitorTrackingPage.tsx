import React, { Suspense } from "react";
import { useTranslation } from "react-i18next";
import VisitorTrackingComponent from "./components/VisitorTrackingComponent";

const SiteVisitorTrackingPage = () => {
    const { t } = useTranslation(["common"]);

  return (
    <Suspense fallback={<div>{t("Loading...")}</div>}>
      <VisitorTrackingComponent/>
    </Suspense>
  );
};

export default React.memo(SiteVisitorTrackingPage);