import { TabPanel, TabView } from "primereact/tabview";
import { useTranslation } from "react-i18next";

// import "../styles/MaintenancePlanningTabsStyle.scss"
import "../../MaintenancePlanning/styles/maintenancePlaningForm.scss";
import { CompletedSupportPlan } from "./CompletedSupportPlan";
import { OngoingSupportPlan } from "./OngoingSupportPlan";
import { UpcomingSupportPlan } from "./UpcomingSupportPlan/UpcomingSupportPlan";

export const SupportPlanningWorkOrderTabs = () => {
  const { t } = useTranslation(["common"]);

  return (
    <TabView className="col-12">
      <TabPanel header={t("UpcomingSupport")}>
        <UpcomingSupportPlan />
      </TabPanel>
      <TabPanel header={t("OngoingSupport")}>
        <OngoingSupportPlan />
      </TabPanel>
      <TabPanel header={t("CompletedSupport")}>
        <CompletedSupportPlan />
      </TabPanel>
    </TabView>
  );
};
