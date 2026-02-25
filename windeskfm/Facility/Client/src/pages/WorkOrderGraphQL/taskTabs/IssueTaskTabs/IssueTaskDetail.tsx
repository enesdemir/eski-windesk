import { Accordion, AccordionTab } from "primereact/accordion";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useDeleteNodeFromTaskMutation } from "../../../../graphql/mutations/workorder/workOrder.mutations.hooks";
import useToast from "../../../../hooks/useToast";
import { Documents } from "../TaskDetails/Documents";
import { Notes } from "../TaskDetails/Notes";

interface Params {
  taskData: any;
  loading: any;
  shouldRefetch?: any;
  setShouldRefetch?: any;
  showButton?: boolean;
  refetchHandler?: () => void;
}

export const IssueTaskDetail = ({
  taskData,
  loading,
  shouldRefetch,
  setShouldRefetch,
  showButton,
  refetchHandler,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [noteDelDia, setNoteDelDia] = useState<boolean>(false);
  const [documentDelDia, setDocumentDelDia] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number[]>([]);

  const [
    deleteNodeFromTaskMutation,
    {
      // data: deleteNoteData,
      // loading: deleteNoteLoading,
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
        setNoteDelDia(false);
        setDocumentDelDia(false);
      });

    setShouldRefetch(false);
  };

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
