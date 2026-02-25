import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumSlidingDialog } from "../../../../../components/SignumComponents";
import { MaterialRequestTable } from "../CommonActionComponents";
import { ResourcesRequestTable } from "../CommonActionComponents/ResourceRequestTable";

interface Params {
  resourceRequestDialogShow: boolean;
  setResourceRequestDialogShow: React.Dispatch<React.SetStateAction<boolean>>;
  checkListValueId: any;
}

export const ResourceRequestActions = ({
  resourceRequestDialogShow,
  setResourceRequestDialogShow,
  checkListValueId,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);

  return (
    <SignumSlidingDialog
      show={resourceRequestDialogShow}
      setShow={setResourceRequestDialogShow}
      title={t("Material Request")}
      dialogStyle={{ width: "auto" }}
      handleSubmit={() => {
        setSubmitted(true);
      }}
      submitButtonDisabled={buttonDisabled}
      submitButtonLoading={loading}
      modal={false}
    >
      <ResourcesRequestTable
        task={checkListValueId}
        setShow={setResourceRequestDialogShow}
        submitted={submitted}
        setSubmitted={setSubmitted}
        setButtonDisabled={setButtonDisabled}
        setLoading={setLoading}
      />
    </SignumSlidingDialog>
  );
};
