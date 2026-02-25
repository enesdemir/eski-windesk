import { Editor } from "primereact/editor";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog, SignumSlidingDialog } from "@/components/SignumComponents";
import { SignumLoading } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import TaskService from "@/services/tasks";
// import "../../../styles/Detail.css";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
  setShouldRefetch?: React.Dispatch<React.SetStateAction<boolean>>;
  refetchFlag?: any;
  setRefetchFlag?: any;
  handleRefresh?: () => void;
  followUp?: (task: any) => Promise<any> | void;
  title?: string;
}

export const AddNoteActionsForCallIssue = ({
  show,
  setShow,
  task,
  setShouldRefetch,
  refetchFlag,
  setRefetchFlag,
  handleRefresh,
  followUp,
  title,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [note, setNote] = useState<string>("");
  const [editorMaxLimitText, setEditorMaxLimitText] = useState("");
  const [contentForDisable, setContentForDisable] = useState("");
  const maxCharacterLimit = 500; // İstediğiniz karakter sınırını buradan ayarlayın

  const [loading, setLoading] = useState(false);

  // Control the note field when the dialog is closed to clean the note field
  useEffect(() => {
    setNote("");
  }, [show === false]);

  const onSubmit = async () => {
    // Önce followUp fonksiyonunu çağır
    if (followUp && typeof followUp === "function") {
      await followUp(task);
    }

    if (note?.length > 0 && contentForDisable.length <= maxCharacterLimit) {
      let noteUpdateNode: any = {};
      let updatedNodeArray: any = {};

      noteUpdateNode = {
        label: ["Task"],
        identifier: task?.id?.toString(),
        variableName: "note",
        value: [note],
      };

      updatedNodeArray = [noteUpdateNode];

      setLoading(true);
      await TaskService.addNodeToTask(updatedNodeArray)
        .then(async () => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Note has added successfully"),
            life: 3000,
          });
          setLoading(false);

          setNote("");
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    }
    setShow(false);
  };

  const handleChangeText = (e: any) => {
    const content = e?.htmlValue;
    setContentForDisable(content);
    if (content?.length <= maxCharacterLimit) {
      setNote(content);
      setEditorMaxLimitText("");
    } else if (content?.length > maxCharacterLimit) {
      setEditorMaxLimitText("This field accepts max 500 characters");
      const truncatedContent = content?.substring(0, maxCharacterLimit);
      setNote(truncatedContent);
    } else {
      setNote("");
      setEditorMaxLimitText("");
    }
  };

  return (
    <SignumGeneralDialog
      show={show}
      setShow={setShow}
      title={t(title ?? "Add Note")}
      dialogStyle={{ width: "30vw" }}
      handleSubmit={() => {
        onSubmit();
      }}
      submitButtonLoading={loading}
      modal={false}
    >
      {loading ? (
        <SignumLoading />
      ) : (
        <>
          <div className="note-editor">
            <Editor style={{ height: "320px" }} value={note} onTextChange={(e: any) => handleChangeText(e)} />
            <p style={{ color: "red" }}>{t(editorMaxLimitText)}</p>
          </div>
        </>
      )}
    </SignumGeneralDialog>
  );
};
