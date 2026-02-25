import { TabView, TabPanel } from "primereact/tabview";
import { useTranslation } from "react-i18next";
import { lazy, Suspense } from "react";
import AlarmActions from "./AlarmActions/AlarmActions";
import FacilityOperations from "./FacilityOperations/FacilityOperations";


const BMSActionsPage = () => {
  const { t } = useTranslation(["common"]);
  return (
    <div>
      <TabView>
        <TabPanel header={t("Facility Operations")}>
            <FacilityOperations />{" "}
        </TabPanel>
        <TabPanel header={t("Alarm Actions")}>
            <AlarmActions />{" "}
        </TabPanel>
      </TabView>
    </div>
  );
};

export default BMSActionsPage;
