import { Dropdown } from "primereact/dropdown";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppDispatch } from "../../../../../app/hook";
import { SignumSlidingDialog } from "../../../../../components/SignumComponents";
import { setComponentStatus } from "../../../../../features/componentStatus/componentStatusSlice";
import useToast from "../../../../../hooks/useToast";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ChangeStatusActions = ({ show, setShow}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const [selectedItem, setSelectedItem] = useState();

  const statusArr = [
    { label: t("Active"), value: "Active" },
    { label: t("Passive"), value: "Passive" },
  ];

  const onSubmit = () => {
    dispatch(setComponentStatus(selectedItem));
    setShow(false);
    toast?.current?.show({
      severity: "success",
      summary: t("Successful"),
      detail: t("Status Changed"),
      life: 3000,
    });
  };

  return (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Change Status")}
      dialogStyle={{ width: "30vw" }}
      handleSubmit={() => {
        onSubmit();
      }}
      modal={false}
    >
      <div className="row" style={{ display: "flex" }}>
        <div className="col-9">
          <Dropdown
            value={selectedItem}
            onChange={(e) => setSelectedItem(e.value)}
            options={statusArr}
            optionLabel="label"
            placeholder={t("Select Status")}
            className="w-full"
            emptyMessage={t("No Data Found")}
          />
        </div>
      </div>
    </SignumSlidingDialog>
  );
};
