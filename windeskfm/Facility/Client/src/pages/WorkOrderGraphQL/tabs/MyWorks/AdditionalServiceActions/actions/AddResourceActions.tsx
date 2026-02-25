import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumSlidingDialog } from "../../../../../../components/SignumComponents";
import { MaterialTable } from "../../CommonActionComponents/MaterialTable";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
}

export const AddResourceActions = ({ show, setShow, task }: Params) => {
  const { t } = useTranslation(["common"]);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  return (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Add Resource")}
      dialogStyle={{ width: "auto" }}
      handleSubmit={() => {
        setSubmitted(true);
      }}
      submitButtonDisabled={buttonDisabled}
      submitButtonLoading={loading}
      modal={false}
    >
      <MaterialTable
        task={task}
        setShow={setShow}
        submitted={submitted}
        setSubmitted={setSubmitted}
        setButtonDisabled={setButtonDisabled}
        setLoading={setLoading}
      />
    </SignumSlidingDialog>
  );
};
