import { t } from "i18next";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { MenuItem } from "primereact/menuitem";
import { TabPanel, TabView } from "primereact/tabview";
import { useRef, useState } from "react";

import { SignumGeneralDialog } from "../../components/SignumComponents/SignumGeneralDialog";
import { SignumTableOverlayPanel } from "../../components/SignumComponents/SignumTableOverlayPanel";

const ComponentHistory = () => {
  const [visible, setVisible] = useState<boolean>(false);

  const [contextMenuVisible, setContextMenuVisible] = useState<boolean>(false);
  // const handleView = () => {
  //   console.log("View");
  //   setContextMenuVisible(false);
  // };

  const op = useRef<any>(null);

  const actionBodyTemplate = (rowData: any) => {
    const items: MenuItem[] = [
      {
        label: "View",
        command: () => {
          setVisible(true);
        },
      },
    ];
    return (
      <div className="maintenance-detail-actions">
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={() => setContextMenuVisible(rowData)}
          menuItems={items}
        />
      </div>
    );
  };

  const dummyData = [
    {
      workOrderNumber: "WO-001",
      maintenanceDate: "2023-10-24",
      maintenanceWorker: "John Doe",
      operation: "Maintenance Task 1",
    },
    {
      workOrderNumber: "WO-002",
      maintenanceDate: "2023-10-25",
      maintenanceWorker: "Jane Smith",
      operation: "Maintenance Task 2",
    },
    {
      workOrderNumber: "WO-003",
      maintenanceDate: "2023-10-26",
      maintenanceWorker: "Robert Johnson",
      operation: "Maintenance Task 3",
    },
  ];
  return (
    <>
      <DataTable showGridlines value={dummyData} tableStyle={{ minWidth: "50rem" }}>
        <Column style={{ width: "32.35714rem" }} field="workOrderNumber" header={t("Name")}></Column>
        <Column style={{ width: "32.42857rem" }} field="maintenanceDate" header={t("Category")}></Column>
        <Column style={{ width: "32.35714rem" }} field="maintenanceWorker" header={t("Quantity")}></Column>
        <Column
          style={{ width: "13.57143rem" }}
          body={actionBodyTemplate}
          bodyStyle={{ overflow: "visible", textAlign: "start" }}
          exportable={false}
          filter={false}
          header={t("Process")}
        />
      </DataTable>
      <SignumGeneralDialog show={visible} setShow={setVisible}>
        <div className="card">
          <TabView>
            <TabPanel header={t("Spare Part")}>
              <p className="m-0">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et
                dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip
                ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu
                fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia
                deserunt mollit anim id est laborum.
              </p>
            </TabPanel>
            <TabPanel header={t("Effort")}>
              <p className="m-0">
                Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam
                rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt
                explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia
                consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Consectetur, adipisci velit, sed
                quia non numquam eius modi.
              </p>
            </TabPanel>
            <TabPanel header={t("Control List")}>
              <p className="m-0">
                At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum
                deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non
                provident, similique sunt in culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga.
                Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est
                eligendi optio cumque nihil impedit quo minus.
              </p>
            </TabPanel>
            <TabPanel header={t("Document")}>
              <p className="m-0">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et
                dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip
                ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu
                fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia
                deserunt mollit anim id est laborum.
              </p>
            </TabPanel>
            <TabPanel header={t("Note")}>
              <p className="m-0">
                Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam
                rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt
                explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia
                consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Consectetur, adipisci velit, sed
                quia non numquam eius modi.
              </p>
            </TabPanel>
          </TabView>
        </div>
      </SignumGeneralDialog>
    </>
  );
};

export default ComponentHistory;
