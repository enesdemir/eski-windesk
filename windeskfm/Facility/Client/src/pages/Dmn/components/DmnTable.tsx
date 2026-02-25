import React, { useRef, useState } from "react";

import {
  SignumDataTable,
  SignumGeneralDialog
} from "../../../components/SignumComponents";
import { SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
// import { WorkspaceDMNTable } from "../Workspace/workspaceDMNPage";
import WorkflowDMNPage from "../Workflow/workflowDMNPage";
import SlaDmnPage from "../Sla/slaDMNPage";
import GroupDmnPage from "../Group/groupDMNPage";
import NotificationDMNPage from "../Notification/notificationDMNPage";
import MaterialRequestDMNPage from "../MaterialRequest/materialRequestDMNPage";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { MenuItem } from "primereact/menuitem";
import { SignumTableOverlayPanel } from "../../../components/SignumComponents";
import { useDmn2sQuery } from "@/graphql/queries/workorder/dmn2.queries.general.hooks";
import { useCreateDmn2sMutation, useUpdateDmn2sMutation } from "@/graphql/mutations/workorder/dmn2.mutation.general.hooks";
import useToast from "@/hooks/useToast";
import axios from "axios";
import env from "@env";

export const DmnTable = ({ children }: Params) => {
  const { t } = useTranslation(["common"]);
  const dtRef = React.useRef<any>(null);
  const dmnRef = React.useRef<any>(null);
  const [editDia, setEditDia] = useState(false);
  const [selectedDmnNode, setSelectedDmnNode] = useState<any>();
  const op = useRef<any>(null);
  const { toast } = useToast();

  const handleFormCloseDmnTable = () => {
    setEditDia(false);
    refetch();
  };
  const [searchParams] = useSearchParams();
  const wsId = searchParams.get('id') as unknown as number;
  const { loading, data,refetch } = useDmn2sQuery({notifyOnNetworkStatusChange: true, variables: { where: { WorkSpace: { id: ~~wsId } } } });

  const [createDmn2sMutation, { loading: createLoading }] = useCreateDmn2sMutation()
  const [updateDmn2sMutation, { loading: updateLoading }] = useUpdateDmn2sMutation({
    variables: {
      "where": {
        "name": null,
        "WorkSpace": {
          "id": ~~wsId
        }
      },
      "update": {
        "argWeight": null,
        "rules": null,
        "columnSchema": null,
      }
    }
  })

  // Function to clear DMN cache for workspace
  const clearDmnCache = async (workspaceId: number) => {
    try {
      const response = await axios.delete(
        `${env.VITE_API_WORKSPACE}dmn/cache/workspace/${workspaceId}`,
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
      
      console.log('DMN Cache cleared successfully:', response.data);
      
      toast?.current?.show({
        severity: "info",
        summary: t("Cache Cleared"),
        detail: t("DMN cache has been cleared for this workspace"),
        life: 3000,
      });
      
      return response.data;
    } catch (error: any) {
      console.error('Error clearing DMN cache:', error);
      
      toast?.current?.show({
        severity: "warning",
        summary: t("Cache Clear Warning"),
        detail: error.response?.data?.message || t("Failed to clear DMN cache"),
        life: 5000,
      });
      
      // Don't throw error to prevent blocking the main operation
      return null;
    }
  };
  const renderDMNComponent = () => {

    const submit = async () => {
      const nodeData = dmnRef.current.getData()
      const nodeExists = !!data?.dmn2s?.filter(dmn2 => dmn2?.name === selectedDmnNode?.dmnId)?.[0];
   console.log({"update": {
    nodeData,
              "argWeight": JSON.stringify(nodeData?.argWeight),
              "rules": JSON.stringify(nodeData?.rules),
              "columnSchema": JSON.stringify(nodeData?.columnsSchema),
            }})
      //create new node
      if (!nodeExists) {
        await createDmn2sMutation({
          variables: {
            input: {
              "WorkSpace": {
                "connect": {
                  "edge": {
                    "isDeleted": false,
                    "isCanceled": false
                  },
                  "where": {
                    "node": {
                      "id": ~~wsId
                    }
                  }
                }
              },
              name: nodeData?.code,
              "argWeight": JSON.stringify(nodeData?.argWeight),
              "rules": JSON.stringify(nodeData?.rules),
              "columnSchema": JSON.stringify(nodeData?.columnsSchema),
            }
          }
        }).then(async () => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            life: 3000,
          });
          
          // Clear DMN cache after successful creation
          await clearDmnCache(~~wsId);
          
          handleFormCloseDmnTable();
        }
        ).catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
      }
      //update existing node
      if (nodeExists) {
        await updateDmn2sMutation({
          variables: {
            "where": {
              "name": nodeData?.code,
              "WorkSpace": {
                "id": ~~wsId
              }
            },
            update: {
              "argWeight": JSON.stringify(nodeData?.argWeight),
              rules: JSON.stringify(nodeData?.rules),
              columnSchema: JSON.stringify(nodeData?.columnsSchema),
            }
          }
        }).then(async () => {
          refetch();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            life: 3000,
          });
          
          // Clear DMN cache after successful update
          await clearDmnCache(~~wsId);
          
          handleFormCloseDmnTable();
        }
        ).catch((err) => {
          refetch();
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          // getClassification();

        });
      }
    }
    switch (selectedDmnNode?.dmnId) {
      // case "DMN_WO_GenericV2":
      //   return (
      //     <SignumGeneralDialog show={editDia} handleSubmit={submit} handleFormClose={handleFormCloseDmnTable} dialogStyle={{ width: "95vw" }}>
      //       <WorkspaceDMNTable code='DMN_WO_GenericV2' ref={dmnRef} />
      //     </SignumGeneralDialog>
      //   );

      case "DMN_WO_GenericV3":
        return (
          <SignumGeneralDialog show={editDia} handleSubmit={submit} handleFormClose={handleFormCloseDmnTable} dialogStyle={{ width: "95vw" }}>
            <WorkflowDMNPage ref={dmnRef} code='DMN_WO_GenericV3' />
          </SignumGeneralDialog>
        );
      case "DMN_WO_GenericV4":
        return (
          <SignumGeneralDialog handleSubmit={submit} show={editDia} handleFormClose={handleFormCloseDmnTable} dialogStyle={{ width: "95vw" }}>
            <SlaDmnPage ref={dmnRef} code='DMN_WO_GenericV4' />
          </SignumGeneralDialog>
        );

      case "DMN_WO_GenericV5":
        return (
          <SignumGeneralDialog handleSubmit={submit} show={editDia} handleFormClose={handleFormCloseDmnTable} dialogStyle={{ width: "95vw" }}>
            <GroupDmnPage ref={dmnRef} code='DMN_WO_GenericV5' />
          </SignumGeneralDialog>
        );

      case "DMN_WO_GenericV6":
        return (
          <SignumGeneralDialog handleSubmit={submit} show={editDia} handleFormClose={handleFormCloseDmnTable} dialogStyle={{ width: "95vw" }}>
            <NotificationDMNPage ref={dmnRef} code='DMN_WO_GenericV6' />
          </SignumGeneralDialog>
        );

      case "DMN_WO_GenericV7":
        return (
          <SignumGeneralDialog handleSubmit={submit} show={editDia} handleFormClose={handleFormCloseDmnTable} dialogStyle={{ width: "95vw" }}>
            <MaterialRequestDMNPage ref={dmnRef} code='DMN_WO_GenericV7' />
          </SignumGeneralDialog>
        );
      default:
        return null;
    }
  };

  const handleEdit = (rowData: any) => {
    setEditDia(true);
    setSelectedDmnNode(rowData);
    const rulesString = data?.dmn2s?.filter(dmn2 => dmn2?.name === rowData?.dmnId)?.[0]?.rules ?? "[]";
    const rulesParsed = JSON.parse(rulesString);
    const weightsString = data?.dmn2s?.filter(dmn2 => dmn2?.name === rowData?.dmnId)?.[0]?.argWeight ?? "[]";
    const weightsParsed = JSON.parse(weightsString);
    dmnRef.current
    setTimeout(() => {
      dmnRef.current.setRulesState(rulesParsed ?? []);
      dmnRef.current.setWeightsState(weightsParsed ?? {});
    }, 500)
  };

  const actionBodyTemplate = (rowData: any) => {
    const items: MenuItem[] = [
      {
        label: t("Edit"),
        command: () => {
          handleEdit(rowData);
        },
      },
      {
        label: t("Clear Cache"),
        command: () => {
          clearDmnCache(~~wsId);
        },
      }
    ];

    return (
      <React.Fragment>
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={(rowData: any) => {
            setSelectedDmnNode(rowData);
          }}
          menuItems={items}
        ></SignumTableOverlayPanel>
      </React.Fragment>
    );

  }

  return (
    // <div className="grid crud-demo" id="DmnGrid">
    // <div className="col-12" id="DmnColumn">
    // <div className="card" id="DmnCard">
    <>
      <DataTable
        title={t("Dmn")}
        // tableHeader={t("Dmn List")}
        loading={loading}
        value={[
          {

            dmnId: "DMN_WO_GenericV5",
            name: "Group",

          },
          {
            dmnId: "DMN_WO_GenericV6",
            name: "Notification",

          },
          {
            dmnId: "DMN_WO_GenericV4",
            name: "SLA",

          },
          {
            "dmnId": "DMN_WO_GenericV3",
            "name": "Work Flow",
          },
          {
            "dmnId": "DMN_WO_GenericV7",
            "name": "Material Request",
          },
        ]}

      // handleEdit={handleEdit}
      // loading={loading}
      >
        {SignumColumn("name", t("Name"), "name", {
          sortable: false,
          isFilter: false,
        })}
      {SignumColumn("dmnId", t("Code"), "dmnId", {
          sortable: false,
          isFilter: false,
        })} 

        <Column
          body={actionBodyTemplate}
          bodyStyle={{ textAlign: "center", overflow: "visible" }}
          exportable={false}
          style={{ width: "12rem" }}
          filter={false}
          header={``}
        />

      </DataTable>


      {renderDMNComponent()}

    </>
    // </div>
    // </div>
  );
};

interface Params {
  children?: React.ReactNode;
}
