import { useTranslation } from "react-i18next";
import { TaskTreeTable } from "./components/TaskTreeTable";
import { TabPanel, TabView } from "primereact/tabview";
import TechnicalCalendarPage from "../TechnicalCalendar/TechnicalCalendarPage";

const TechnicalTaskTreePage = () => {
  const { t } = useTranslation(["common"]);

  return (
    <>
      <TabView>
        <TabPanel header={t("Operation Monitoring")} leftIcon="pi pi-list mr-2">
          <TaskTreeTable />
        </TabPanel>
        <TabPanel header={t("Operation Calendar")} leftIcon="pi pi-calendar mr-2">
          {/* {t("Preparing maintenance calendar...")} */}
          <TechnicalCalendarPage />
        </TabPanel>
      </TabView>
    </>
  );
};

export default TechnicalTaskTreePage;
