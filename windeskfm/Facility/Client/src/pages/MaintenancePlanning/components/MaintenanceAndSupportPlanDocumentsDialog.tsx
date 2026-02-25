import { Dialog } from "primereact/dialog";
import { TabPanel, TabView } from "primereact/tabview";
import React from "react";
import { useTranslation } from "react-i18next";

import { useWorkSpaceMaintenanceMainsQuery } from "../../../graphql/queries/workorder/maintenanceplan.queries.general.hooks";
import { MaintenancePlanDocumentsTab } from "./MaintenancePlanDocumentsTab";
import { MaintenanceWorkOrderDocumentsTab } from "./MaintenanceWorkOrderDocumentsTab";
import { useSupportMainsQuery } from "../../../graphql/queries/workorder/supportPlan.queries.general.hooks";
import { SupportPlanDocumentsTab } from "../../SupportServices/components/SupportPlanDocumentsTab";

interface Params {
  setDocumentsVisible: any;
  documentsVisible: any;
  selectedPlanningKey: any;
  planType: any;
}

export const MaintenanceAndSupportPlanDocumentsDialog = ({
  setDocumentsVisible,
  documentsVisible,
  selectedPlanningKey,
  planType,
}: Params) => {
  const { t } = useTranslation(["common"]);

  console.log(selectedPlanningKey, "selectedMaintenancePlanning");

  const { data: maintenanceDocuments } = useWorkSpaceMaintenanceMainsQuery({
    variables: {
      where: {
        key: selectedPlanningKey,
      },
    },
  });

  const {
    data: supportsDocuments,
    loading: supportsDocumentsLoading,
    error,
  } = useSupportMainsQuery({
    variables: {
      where: {
        key: selectedPlanningKey,
        isDeleted: false,
      },
      documentsWhere2: {
        isDeleted: false,
      },
      imagesWhere2: {
        isDeleted: false,
      },
    },
  });

  console.log(supportsDocuments, "supportsDocuments");
  return (
    <div className="col-12">
      <Dialog
        header={t("Documents")}
        visible={documentsVisible}
        style={{ width: "50vw" }}
        onHide={() => setDocumentsVisible(false)}
      >
        <TabView
        // className="myMaintenancePlaningForm"
        >
          <TabPanel header={t("Documents of the Plan")}>
            {planType === "maintenance" && maintenanceDocuments && (
              <MaintenancePlanDocumentsTab maintenanceDocuments={maintenanceDocuments} />
            )}
            {planType === "support" && supportsDocuments && (
              <SupportPlanDocumentsTab supportDocuments={supportsDocuments} />
            )}
          </TabPanel>
          {/* <TabPanel header={t("Documents of the Work Orders")}>
            <MaintenanceWorkOrderDocumentsTab />
          </TabPanel> */}
          {/* // TO DO YMR - WO dan gelen dokümanlar listelenecek ???? */}
        </TabView>
      </Dialog>
    </div>
  );
};
