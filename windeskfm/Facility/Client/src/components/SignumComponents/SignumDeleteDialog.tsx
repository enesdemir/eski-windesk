import React from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";

interface Params {
  delDia: boolean;
  setDelDia: React.Dispatch<React.SetStateAction<boolean>>;
  handleDeleteItem?: (rowData?: any) => void;
  itemName?: string;
  delAllDia?: boolean;
  setDelAllDia?: React.Dispatch<React.SetStateAction<boolean>>;
  handleDeleteMultipleItems?: () => void;
  cancel?: boolean;
  loading?: boolean;
  setLoading?: React.Dispatch<React.SetStateAction<boolean>>;
  selectedTaskType?: any;
  customMessage?: string;
  change?: boolean;
}

export function SignumDeleteDialog({
  delDia,
  setDelDia,
  handleDeleteItem,
  itemName,
  delAllDia,
  setDelAllDia,
  handleDeleteMultipleItems,
  cancel,
  loading,
  setLoading,
  selectedTaskType,
  customMessage,
  change,
}: Params) {
  const { t } = useTranslation(["common"]);
  const selectedName = selectedTaskType?.name;
  const deleteDialogFooter = (
    <React.Fragment>
      <Button label={t("No")} icon="pi pi-times" className="p-button-text" onClick={() => setDelDia(false)} />
      <Button
        label={t("Yes")}
        icon={loading ? "pi pi-loading" : "pi pi-check"}
        className="p-button-text"
        onClick={handleDeleteItem}
        loading={loading}
      />
    </React.Fragment>
  );

  const deleteAllDialogFooter = (
    <React.Fragment>
      <Button
        label={t("No")}
        icon="pi pi-times"
        className="p-button-text"
        onClick={() => {
          setDelAllDia ? setDelAllDia(false) : console.log("please implement a function for setDelAllDia");
        }}
      />
      <Button
        label={t("Yes")}
        icon={loading ? "pi pi-loading" : "pi pi-check"}
        className="p-button-text"
        // onClick={deleteMultipleContact}
        onClick={handleDeleteMultipleItems}
      />
    </React.Fragment>
  );

  return (
    <Dialog
      visible={delDia ? delDia : delAllDia && delAllDia}
      style={{ width: "450px" }}
      header={t("Confirm")}
      modal
      footer={delDia ? deleteDialogFooter : delAllDia && deleteAllDialogFooter}
      onHide={() => {
        delDia ? setDelDia(false) : delAllDia && setDelAllDia && setDelAllDia(false);
      }}
    >
      <div className="confirmation-content">
        <i className="pi pi-exclamation-triangle mr-3" style={{ fontSize: "2rem" }} />
        {delDia ? (
          <span>
            {customMessage !== undefined ? (
              customMessage
            ) : cancel ? (
              <span>
                {t("Are you sure you want to cancel ")} <b>{selectedName || itemName}</b>
              </span>
            ) : change ? (
              <span>
                {t("Are you sure you want to status change ")} <b>{selectedName || itemName}</b>
              </span>
            ) : (
              <span>
                {t("Are you sure you want to delete ")} <b>{selectedName || itemName}</b>
              </span>
            )}
          </span>
        ) : (
          delAllDia && <span> {t(" Are you sure you want to delete selected items?")} </span>
        )}
      </div>
    </Dialog>

    //  <Dialog
    //                   visible={delAllDia}
    //                   style={{width: "450px"}}
    //                   header="Confirm"
    //                   modal
    //                   footer={deleteAllDialogFooter}
    //                   onHide={() => setDelAllDia(false)}
    //               >
    //                   <div className="confirmation-content">
    //                       <i
    //                           className="pi pi-exclamation-triangle mr-3"
    //                           style={{fontSize: "2rem"}}
    //                       />
    //                       {data && (
    //                           <span>
    //               Are you sure you want to delete selected contacts?
    //             </span>
    //                       )}
    //                   </div>
    //               </Dialog>
  );
}
