import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import "../SignumComponents/style/generalDialog.scss";
import "./style/slideDialogTheme.scss";

interface Params {
  show?: boolean;
  setShow?: React.Dispatch<React.SetStateAction<boolean>>;
  children?: React.ReactNode;
  title?: any;
  dialogStyle?: React.CSSProperties;
  footer?: React.ReactNode;
  handleSubmit?: any;
  submitButtonDisabled?: boolean;
  submitButtonLoading?: boolean;
  documentsData?: any;
  modal?: boolean;
  handleSearch?: (event?: any) => void;
  handleResetFilter?: (event?: any) => void;
  handleDownload?: (event?: any) => void;
  onHide?: () => void;
  handleFormClose?: () => void;
  keepInViewport?: boolean;
  dialogIdentifier?: string;
}

export const SignumGeneralDialog = ({
  show,
  setShow,
  children,
  title,
  dialogStyle,
  footer,
  handleSubmit,
  submitButtonDisabled = false,
  submitButtonLoading,
  documentsData,
  modal = true,
  handleSearch,
  handleResetFilter,
  handleDownload,
  onHide,
  handleFormClose,
  keepInViewport = true,
  dialogIdentifier,
}: Params) => {
  const { t } = useTranslation(["common"]);
  //************************************************************ */
  // To get the url parameter and open the dialog. UseEffect will be triggered when the url parameter is changed.
  const [searchParams, setSearchParams] = useSearchParams();

  const openDialog = (identifier: string) => {
    setSearchParams({ dialog: identifier });
  };
  const closeDialog = () => {
    setSearchParams({});
  };
  useEffect(() => {
    if (show === true && dialogIdentifier) {
      openDialog(dialogIdentifier);
    }
  }, [dialogIdentifier]);
  //************************************************************ */

  const submitButton = handleSubmit ? (
    <Button
      loading={submitButtonLoading}
      className="p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2"
      icon="pi pi-check"
      disabled={submitButtonDisabled}
      onClick={handleSubmit}
      title={t("Submit")}
    />
  ) : null;

  const searchButton = handleSearch && !handleSubmit ? (
    <Button
      loading={submitButtonLoading} //todo handle loading
      className="check-button p-button-help"
      icon="pi pi-search"
      onClick={handleSearch}
      style={{
        borderRadius: "50%",
        right: "2vh",
      }}
      title={t("Search")}
    />
  ) : null;

  const resetButton = handleResetFilter && !handleSubmit ? (
    <Button
      loading={submitButtonLoading} //todo handle loading
      className="check-button p-button-warning"
      icon="pi pi-filter-slash"
      onClick={handleResetFilter}
      style={{
        borderRadius: "50%",
        right: "1vh",
      }}
      title={t("Reset Filter")}
    />
  ) : null;

  const downloadButton = handleDownload && !handleSubmit ? (
    <Button
      loading={submitButtonLoading} //todo handle loading
      className="check-button p-button-secondary"
      icon="pi pi-download"
      onClick={handleDownload}
      style={{
        borderRadius: "50%",
        right: "1vh",
      }}
      title={t("Download")}
    />
  ) : null;

  return (
    <Dialog
      className="mydialogpanel mygeneraldialogpanel"
      header={title}
      visible={show}
      icons={() => {
        return (
          <>
            {handleSubmit && submitButton}
            {handleSearch && searchButton}
            {handleResetFilter && resetButton}
            {handleDownload && downloadButton}
          </>
        );
      }}
      onHide={() => {
        setShow && setShow(false);
        onHide && onHide();
        handleFormClose && handleFormClose();
        if (searchParams.get("dialog")) {
          closeDialog();
        }
      }}
      style={dialogStyle ? dialogStyle : { width: "50vw" }}
      headerStyle={{ paddingBottom: "2vh" }}
      resizable
      footer={footer}
      modal={modal}
      keepInViewport={keepInViewport}
    >
      {children}
    </Dialog>
  );
};
