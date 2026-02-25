import { PDFDownloadLink } from "@react-pdf/renderer";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import React, { useEffect } from "react";

import { COLORS } from "../../values/colors";
import "./style/slideDialogTheme.scss";
import { useSearchParams } from "react-router-dom";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  children?: React.ReactNode;
  title?: string;
  dialogStyle?: React.CSSProperties;
  footer?: React.ReactNode;
  handleSubmit?: any;
  submitButtonDisabled?: boolean;
  submitButtonLoading?: boolean;
  handleDownload?: any;
  fileName?: any;
  documentsData?: any;
  modal?: boolean;
  onHide?: any;
  pdfCreate?: boolean;
  dialogIdentifier?: string;
  handleAttach?: any;
  position?: any
}
let submitButton = <></>;
export const SignumSlidingDialog = ({
  show,
  setShow,
  children,
  title,
  dialogStyle,
  footer,
  handleSubmit,
  submitButtonDisabled,
  submitButtonLoading,
  handleDownload,
  fileName,
  documentsData,
  modal = true,
  onHide,
  pdfCreate = true,
  dialogIdentifier,
  handleAttach,
  position
}: Params) => {
  if (handleSubmit) {
    submitButton = (
      <Button
        loading={submitButtonLoading}
        className="p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2"
        icon="pi pi-check"
        disabled={submitButtonDisabled}
        onClick={handleSubmit}
        rounded
      />
    );
  } else if (handleDownload) {
    if (pdfCreate) {
      submitButton = (
        <Button
          loading={submitButtonLoading}
          className="check-button"
          icon="pi pi-download"
          onClick={handleDownload}
          style={{
            borderRadius: "50%",
            backgroundColor: COLORS.yellow_400,
            borderColor: COLORS.yellow_400,
            right: "1vh",
          }}
        />
      );
    } else {
      submitButton = (
        <PDFDownloadLink document={documentsData} fileName={fileName}>
          {({ blob, url, loading, error }) => (
            <Button
              loading={submitButtonLoading}
              className="check-button"
              icon="pi pi-download"
              onClick={handleDownload}
              style={{
                borderRadius: "50%",
                backgroundColor: COLORS.yellow_400,
                borderColor: COLORS.yellow_400,
                right: "1vh",
              }}
            />
          )}
        </PDFDownloadLink>
      );
    }
  } 
  else if (handleAttach){
    submitButton = (
      <Button
        className="check-button"
        icon="pi pi-paperclip"
        onClick={handleAttach}
        style={{
          borderRadius: "50%",
          backgroundColor: COLORS.babyBlue,
          borderColor: COLORS.babyBlue,
          right: "1vh",
        }}
      />
    );
  }
  else {
    submitButton = <></>;
  }
  //************************************************************ */
  // To get the url parameter and open the dialog. UseEffect will be triggered when the url parameter is changed.

  // const [searchParams, setSearchParams] = useSearchParams();

  const openDialog = (identifier: string) => {
    // setSearchParams({ dialog: identifier });
  };
  const closeDialog = () => {
    // setSearchParams({});
  };
  useEffect(() => {
    if (show === true && dialogIdentifier) {
      openDialog(dialogIdentifier);
    }
  }, [dialogIdentifier]);
  //************************************************************ */
  return (
    <Dialog
      className="mydialogpanel"
      header={title}
      visible={show}
      icons={submitButton}
      onHide={() => {
        setShow(false);
        onHide && onHide();
        // if (searchParams.get("dialog")) {
        //   closeDialog();
        // }
      }}
      position={position ? position : "right"}
      style={dialogStyle ? dialogStyle : { width: "50vw" }}
      resizable
      footer={footer}
      modal={modal}
    >
      {children}
    </Dialog>
  );
};
