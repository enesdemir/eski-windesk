import { Accordion, AccordionTab } from "primereact/accordion";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useDeleteNodeFromTaskMutation } from "../../../../graphql/mutations/workorder/workOrder.mutations.hooks";
import useToast from "../../../../hooks/useToast";
import { DeliveredComponents } from "../TaskDetails/DeliveredComponents";
import { Documents } from "../TaskDetails/Documents";
import { Efforts } from "../TaskDetails/Efforts";
import { RequestedComponents } from "../TaskDetails/RequestedComponents";
import { Notes } from "../TaskDetails/Notes";
import { SpareParts } from "../TaskDetails/SpareParts";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  taskData: any;
  loading?: any;
  shouldRefetch?: any;
  setShouldRefetch?: any;
  showButton?: boolean;
  refetchHandler?: () => void;
}

export const FaultTaskDetail = ({
  taskData,
  loading,
  shouldRefetch,
  setShouldRefetch,
  showButton,
  refetchHandler,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [effortDelDia, setEffortDelDia] = useState<boolean>(false);
  const [noteDelDia, setNoteDelDia] = useState<boolean>(false);
  const [sparePartDelDia, setSparePartDelDia] = useState<boolean>(false);
  const [documentDelDia, setDocumentDelDia] = useState<boolean>(false);

  useEffect(() => {
    shouldRefetch;
  }, [taskData]);
  const [
    deleteNodeFromTaskMutation,
    {
      // data: deleteNoteData,
      loading: deleteNoteLoading,
      // error: deleteNoteError
    },
  ] = useDeleteNodeFromTaskMutation({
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

  const handleDeleteNodeFromTask = (nodeId: String, nodeLabel: String, nodeVariableName: String, userId: String, detailId?:String, userMaterialUseDetailRefetch?:Function) => {
    let newNode: any = {};
    newNode = {
      deleteNodeFromTaskInput: [
        {
          childId: nodeId || null,
          childLabel: [nodeLabel],
          rootId: taskData?.id?.toString(),
          rootLabel: ["Task"],
          variableName: nodeVariableName,

          childOfChildId: userId,
          ...(detailId && { detailId: detailId })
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
        userMaterialUseDetailRefetch && userMaterialUseDetailRefetch();
        setShouldRefetch(true);
        setEffortDelDia(false);
        setNoteDelDia(false);
        setSparePartDelDia(false);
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
        setSparePartDelDia(false);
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
        
        <AccordionTab header={t("Spare Parts")}>
          <SpareParts
            taskData={taskData}
            loading={loading}
            handleDeleteNodeFromTask={handleDeleteNodeFromTask}
            delDia={sparePartDelDia}
            setDelDia={setSparePartDelDia}
            showButton={showButton}
            deleteNoteLoading={deleteNoteLoading}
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

        <AccordionTab header={t("Material Requests")}>
          <RequestedComponents
            taskData={taskData}
            loading={loading}
            requestedComponents={taskData?.requestedMaterials}
          />
        </AccordionTab>

        <AccordionTab header={t("Delivery Status")}>
          <DeliveredComponents taskData={taskData} deliveredComponents={taskData?.deliveredMaterials} />
        </AccordionTab>
      </Accordion>
    </div>
  );
};
