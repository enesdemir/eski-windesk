import { useTranslation } from "react-i18next";
import { TaskTreeTable } from "./components/TaskTreeTable";
import { HelpDeskModuleType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  helpDeskType?: HelpDeskModuleType;
}

export const HelpDeskTaskTreePage = ({ helpDeskType }: Params) => {
  const { t } = useTranslation(["common"]);

  return (
    <>
      <TaskTreeTable helpDeskType={helpDeskType} />
    </>
  );
};

