import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumSlidingDialog } from "../../../../../components/SignumComponents";
import { EfortInputTable } from "../CommonActionComponents";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
}

export const AddEffortActions = ({ show, setShow, task }: Params) => {
  const { t } = useTranslation(["common"]);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);

  return (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Add Effort")}
      dialogStyle={{ width: "auto" }}
      handleSubmit={() => {
        setSubmitted(true);
      }}
      submitButtonDisabled={buttonDisabled}
      submitButtonLoading={loading}
      modal={false}
    >
      <EfortInputTable
        task={task}
        show={show}
        setShow={setShow}
        submitted={submitted}
        setSubmitted={setSubmitted}
        setButtonDisabled={setButtonDisabled}
        setLoading={setLoading}
      />
    </SignumSlidingDialog>
  );
};
