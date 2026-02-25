import React from "react";
import { useParams } from "react-router-dom";
import AdvancedTabView from "@/components/AdvancedTabView";
import { useTranslation } from "react-i18next";

const ApprovedBudgets = () => <div>Onaylı Bütçeler</div>;
const Accruals = () => <div>Tahakkuklar</div>;

export const Budget = () => {
  const params = useParams();
  const siteId = params.id || "";
  const { t } = useTranslation(["common"]);

  return (
    <div className="tabview-demo">
      <AdvancedTabView
        panels={[
          { header: t("approvedBudgets"), content: ApprovedBudgets },
          { header: t("accruals"), content: Accruals },
        ]}
      />
    </div>
  );
};
