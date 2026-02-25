import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumGeneralDialog } from "../../../../../../components/SignumComponents";
import { SupportCheckListEfforInputTable } from "./SupportCheckListEfforInputTable";

interface Params {
  effortDialogShow: boolean;
  setEffortDialogShow: React.Dispatch<React.SetStateAction<boolean>>;
  checkListValueId: number | null;
}
export const EfffortDialog = ({ effortDialogShow, setEffortDialogShow, checkListValueId }: Params) => {
  const { t } = useTranslation(["common"]);
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [addEffortLoading, setAddEffortLoading] = useState<boolean>(false);
  const addEffortToCheckList = async () => {
    setSubmitted(true);
  };

  return (
    <SignumGeneralDialog
      show={effortDialogShow}
      setShow={setEffortDialogShow}
      title={t("Add Effort to The Check List")}
      modal={false}
      onHide={() => {}}
      handleSubmit={() => {
        addEffortToCheckList();
      }}
      submitButtonLoading={addEffortLoading}
      submitButtonDisabled={buttonDisabled}
    >
      <SupportCheckListEfforInputTable
        checkListValueId={checkListValueId}
        setButtonDisabled={setButtonDisabled}
        // setLoading={() => { }}
        setShow={setEffortDialogShow}
        submitted={submitted}
        setSubmitted={setSubmitted}
        setAddEffortLoading={setAddEffortLoading}
      />
    </SignumGeneralDialog>
  );
};
