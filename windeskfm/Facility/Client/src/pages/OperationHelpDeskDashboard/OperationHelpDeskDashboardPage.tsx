import { HelpDeskModuleType } from "@/Enums/Workorder/workorder.enum";

import { HelpDeskTaskTreePage } from "../HelpDeskTaskTree/HelpDeskTaskTreePage";

const OperationHelpDeskDashboardPage = () => {
  return <HelpDeskTaskTreePage helpDeskType={HelpDeskModuleType.Operation} />;
};

export default OperationHelpDeskDashboardPage;
