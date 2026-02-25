import { TabPanel, TabView } from "primereact/tabview";
import { TaskTreeTable } from "./components/TaskTreeTable";
import { useTranslation } from "react-i18next";
import SupportPlanCalendarPage from "../SupportCalendar/SupportPlanCalendarPage";

const TaskTreePage = () => {
  const { t } = useTranslation(["common"]);

  return (
    <>
      <TabView>
        <TabPanel header={t("Operation Monitoring")} leftIcon="pi pi-list mr-2">
          <TaskTreeTable />
        </TabPanel>
        <TabPanel header={t("Operation Calendar")} leftIcon="pi pi-calendar mr-2">
          <SupportPlanCalendarPage />
        </TabPanel>
      </TabView>
    </>
  );
};

export default TaskTreePage;
