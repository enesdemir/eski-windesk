import { TabPanel, TabView } from "primereact/tabview";
import { useTranslation } from "react-i18next";

// import "../styles/MaintenancePlanningTabsStyle.scss"
import "../../MaintenancePlanning/styles/maintenancePlaningForm.scss";
import { CompletedMaintenancePlan } from "./CompletedMaintenancePlan";
import { OngoingMaintenancePlan } from "./OngoingMaintenancePlan";
import { UpcomingMaintenancePlan } from "./UpcomingMaintenancePlan/UpcomingMaintenancePlan";

export const MaintenancePlanningWorkOrderTabs = () => {
  const { t } = useTranslation(["common"]);

  return (
    <TabView className="col-12">
      <TabPanel header={t("Upcoming")}>
        <UpcomingMaintenancePlan />
      </TabPanel>
      <TabPanel header={t("Ongoing")}>
        <OngoingMaintenancePlan />
      </TabPanel>
      <TabPanel header={t("Completed2")}>
        <CompletedMaintenancePlan />
      </TabPanel>
    </TabView>
  );
};
