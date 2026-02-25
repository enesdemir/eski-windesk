import { ConfirmDialog } from "primereact/confirmdialog";
import React from "react";

import "./style/SignumConfirmDialog.scss";

interface Params {
  showConfirm?: boolean;
  setShowConfirm?: React.Dispatch<React.SetStateAction<boolean>>;
  message?: any;
  header?: string;
  confirmAccept?: () => void;
  loading?: boolean;
  iconSize?: string;
  iconColor?: string;
  showIcon?: boolean;
}

export const SignumConfirmDialog = ({
  showConfirm,
  setShowConfirm,
  message,
  header,
  confirmAccept,
  loading,
  iconSize,
  iconColor,
  showIcon = true
}: Params) => {
  return (
    <ConfirmDialog
      visible={showConfirm}
      onHide={() => setShowConfirm && setShowConfirm(false)}
      className="mydialogpanel"
      message={message}
      header={header}
      icon={showIcon ? (
        <i className="pi pi-exclamation-triangle" style={{ fontSize: iconSize ?? "3rem", color: iconColor ?? "black" }} />
      ) : null}
      icons={() => {
        return loading ? (
          <i
            className="pi pi-spin pi-spinner p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2"
            style={{ fontSize: "1rem", height: "2.5rem", width: "2.5rem" }}
          ></i>
        ) : confirmAccept ? (
          <i
            className="pi pi-check cursor-pointer p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2"
            style={{ fontSize: "1rem", height: "2.5rem", width: "2.5rem" }}
            onClick={confirmAccept}
          ></i>
        ) : null;
      }}
      acceptClassName="hidden"
      rejectClassName="hidden"
    />
  );
};
