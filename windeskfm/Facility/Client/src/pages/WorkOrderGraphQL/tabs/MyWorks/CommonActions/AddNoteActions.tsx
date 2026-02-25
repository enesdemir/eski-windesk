import { Editor } from "primereact/editor";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumSlidingDialog } from "../../../../../components/SignumComponents";
import { SignumLoading } from "../../../../../components/SignumComponents";
import useToast from "../../../../../hooks/useToast";
import TaskService from "../../../../../services/tasks";
import "../../../styles/Detail.css";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
  stateId?: any;
  setShouldRefetch?: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefresh?: () => void;
  changeStatus?: any;
}

export const AddNoteActions = ({ show, setShow, task,stateId, setShouldRefetch, handleRefresh, changeStatus }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [note, setNote] = useState<string>("");
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [editorMaxLimitText, setEditorMaxLimitText] = useState("");
  const [contentForDisable, setContentForDisable] = useState("");
  const maxCharacterLimit = 500; // İstediğiniz karakter sınırını buradan ayarlayın

  const [loading, setLoading] = useState(false);
  useEffect(() => {

    if (note?.length > 0 && contentForDisable.length <= maxCharacterLimit) {
      setButtonDisabled(false);
    } else {
      setButtonDisabled(true);
    }
  }, [note]);

  // Control the note field when the dialog is closed to clean the note field
  useEffect(() => {
    setNote("");
  }, [show === false]);

  const onSubmit = async () => {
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
        setShow(false);
        setNote("");
        setShouldRefetch && setShouldRefetch(true);
        handleRefresh && handleRefresh();

        stateId && changeStatus && changeStatus(stateId)
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
        setShouldRefetch && setShouldRefetch(true);
      });
    setShouldRefetch && setShouldRefetch(false);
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
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Add Note")}
      dialogStyle={{ width: "30vw" }}
      handleSubmit={() => {
        onSubmit();
      }}
      submitButtonLoading={loading}
      submitButtonDisabled={buttonDisabled}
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
    </SignumSlidingDialog>
  );
};
