import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumGeneralDialog } from "../../../../../../components/SignumComponents";
import useToast from "../../../../../../hooks/useToast";
import { SupportCheckListSpendResourceInputTable } from "./SupportCheckListSpendResourceInputTable";

interface Params {
  spendResourceDialogShow: boolean;
  setSpendResourceDialogShow: React.Dispatch<React.SetStateAction<boolean>>;
  checkListValueId: number | null;
}
export const SpendResourceDialog = ({
  spendResourceDialogShow,
  setSpendResourceDialogShow,
  checkListValueId,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [addResourceLoading, setAddResourceLoading] = useState<boolean>(false);
  const addEffortToCheckList = async () => {
    setSubmitted(true);
  };

  return (
    <SignumGeneralDialog
      dialogStyle={{ width: "" }}
      show={spendResourceDialogShow}
      setShow={setSpendResourceDialogShow}
      title={t("Spend Resource")}
      modal={false}
      onHide={() => {}}
      handleSubmit={() => {
        addEffortToCheckList();
      }}
      submitButtonLoading={addResourceLoading}
      submitButtonDisabled={buttonDisabled}
    >
      <SupportCheckListSpendResourceInputTable
        checkListValueId={checkListValueId}
        setButtonDisabled={setButtonDisabled}
        // setLoading={() => { }}
        setShow={setSpendResourceDialogShow}
        submitted={submitted}
        setSubmitted={setSubmitted}
        setAddResourceLoading={setAddResourceLoading}
      />
    </SignumGeneralDialog>
  );
};
