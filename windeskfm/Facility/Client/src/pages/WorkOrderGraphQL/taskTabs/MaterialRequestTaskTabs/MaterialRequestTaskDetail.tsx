import { Accordion, AccordionTab } from "primereact/accordion";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useDeleteNodeFromTaskMutation } from "../../../../graphql/mutations/workorder/workOrder.mutations.hooks";
import useToast from "../../../../hooks/useToast";
import { DeliveredComponents } from "../TaskDetails/DeliveredComponents";
import { Documents } from "../TaskDetails/Documents";
import { Efforts } from "../TaskDetails/Efforts";
import { RequestedComponents } from "../TaskDetails/RequestedComponents";
import { Notes } from "../TaskDetails/Notes";

interface Params {
  taskData: any;
  loading: any;
  setShouldRefetch?: any;
  showButton?: boolean;
  refetchHandler?: () => void;
}

export const MaterialRequestTaskDetail = ({
  taskData,
  loading,
  setShouldRefetch,
  showButton,
  refetchHandler,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [effortDelDia, setEffortDelDia] = useState<boolean>(false);
  const [noteDelDia, setNoteDelDia] = useState<boolean>(false);
  const [documentDelDia, setDocumentDelDia] = useState<boolean>(false);

  const [deleteNodeFromTaskMutation] = useDeleteNodeFromTaskMutation({
    variables: {
      deleteNodeFromTaskInput: [
        {
          childId: null,
          childLabel: null,
          rootId: null,
          rootLabel: null,
          variableName: null,
        },
      ],
    },
    notifyOnNetworkStatusChange: true,
  });

  const handleDeleteNodeFromTask = (nodeId: String, nodeLabel: String, nodeVariableName: String) => {
    let newNode: any = {};
    newNode = {
      deleteNodeFromTaskInput: [
        {
          childId: nodeId || null,
          childLabel: [nodeLabel],
          rootId: taskData?.id?.toString(),
          rootLabel: ["Task"],
          variableName: nodeVariableName,
        },
      ],
    };

    deleteNodeFromTaskMutation({ variables: newNode })
      .then((res: any) => {
        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Selected Item Deleted Successfully"),
          life: 3000,
        });
        setShouldRefetch(true);
        setEffortDelDia(false);
        setNoteDelDia(false);
        setDocumentDelDia(false);
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
        setShouldRefetch(true);
        setEffortDelDia(false);
        setNoteDelDia(false);
        setDocumentDelDia(false);
      });

    setShouldRefetch(false);
  };

  const [activeIndex, setActiveIndex] = useState<number[]>([]);

  const handleTabChange = (e: any) => {
    setActiveIndex(e.index);
  };
  return (
    <div className="container">
      <Accordion
        multiple
        activeIndex={activeIndex}
        onTabChange={(e) => {
          handleTabChange(e);
          if (refetchHandler) {
            refetchHandler();
          }
        }}
      >
        <AccordionTab header={t("Requested Materials List")}>
          <RequestedComponents
            taskData={taskData}
            loading={loading}
            requestedComponents={
              taskData?.requestedSparesForMaterialRequest?.length > 0
                ? taskData?.requestedSparesForMaterialRequest
                : taskData?.requestedResourcesForMaterialRequest.length > 0
                  ? taskData?.requestedResourcesForMaterialRequest
                  : null
            }
          />
        </AccordionTab>

        <AccordionTab
          header={
            taskData?.deliveredSparesForMaterialRequest?.[0]?.hasApproved === false &&
            taskData?.deliveredSparesForMaterialRequest?.[0]?.hasRejected === null ||
            taskData?.deliveredResourcesForMaterialRequest?.[0]?.hasApproved === false &&
            taskData?.deliveredResourcesForMaterialRequest?.[0]?.hasRejected === null
              ? t("Rezerved Materials List")
              : taskData?.deliveredSparesForMaterialRequest?.[0]?.hasApproved === true &&
                  taskData?.deliveredSparesForMaterialRequest?.[0]?.hasRejected === null ||
                  taskData?.deliveredResourcesForMaterialRequest?.[0]?.hasApproved === true &&
                  taskData?.deliveredResourcesForMaterialRequest?.[0]?.hasRejected === null
                ? t("Delivered Materials List")
                : t("Rejected Materials List")
          }
        >
          <DeliveredComponents
            taskData={taskData}
            deliveredComponents={
              taskData?.deliveredSparesForMaterialRequest?.length > 0
                ? taskData?.deliveredSparesForMaterialRequest
                : taskData?.deliveredResourcesForMaterialRequest?.length > 0
                  ? taskData?.deliveredResourcesForMaterialRequest
                  : null
            }
          />
        </AccordionTab>
        <AccordionTab header={t("Efforts")}>
          <Efforts
            taskData={taskData}
            loading={loading}
            handleDeleteNodeFromTask={handleDeleteNodeFromTask}
            delDia={effortDelDia}
            setDelDia={setEffortDelDia}
            showButton={showButton}
          />
        </AccordionTab>

        <AccordionTab header={t("Notes")}>
          <Notes
            taskData={taskData}
            loading={loading}
            handleDeleteNodeFromTask={handleDeleteNodeFromTask}
            delDia={noteDelDia}
            setDelDia={setNoteDelDia}
            showButton={showButton}
          />
        </AccordionTab>

        <AccordionTab header={t("Documents")}>
          <Documents
            taskData={taskData}
            loading={loading}
            handleDeleteNodeFromTask={handleDeleteNodeFromTask}
            delDia={documentDelDia}
            setDelDia={setDocumentDelDia}
            showButton={showButton}
          />
        </AccordionTab>
      </Accordion>
    </div>
  );
};
