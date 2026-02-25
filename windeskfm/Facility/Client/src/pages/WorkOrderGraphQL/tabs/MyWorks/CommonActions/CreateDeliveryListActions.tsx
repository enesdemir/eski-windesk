import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumSlidingDialog } from "../../../../../components/SignumComponents";
import { CreateMaterialListInputTable } from "../CommonActionComponents/CreateMaterialListInputTable";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
  deliveryComponents: any;
}

export const CreateDeliveryListActions = ({ show, setShow, task, deliveryComponents }: Params) => {
  const { t } = useTranslation(["common"]);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  return (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Create Delivery List")}
      dialogStyle={{ width: "auto" }}
      handleSubmit={() => {
        setSubmitted(true);
      }}
      submitButtonDisabled={buttonDisabled}
      submitButtonLoading={loading}
      modal={false}
    >
      <CreateMaterialListInputTable
        task={task}
        setShow={setShow}
        submitted={submitted}
        setSubmitted={setSubmitted}
        setButtonDisabled={setButtonDisabled}
        setLoading={setLoading}
        deliveryComponents={deliveryComponents}
      />
    </SignumSlidingDialog>
  );
};
