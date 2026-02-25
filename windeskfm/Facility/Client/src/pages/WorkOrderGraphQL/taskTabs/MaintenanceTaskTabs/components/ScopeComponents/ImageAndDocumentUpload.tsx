import React, { useState } from "react";
import { Button } from "primereact/button";
import { Divider } from "primereact/divider";
import { FileUpload } from "primereact/fileupload";
import { ProgressSpinner } from "primereact/progressspinner";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import MaintenanceService from "@/services/maintenance";
import { confirmDialog } from "primereact/confirmdialog";

interface Params {
  uploadDialogShow: boolean;
  setUploadDialogShow: React.Dispatch<React.SetStateAction<boolean>>;
  onlyImages?: boolean;
  uploadDocumentParams: any;
  savedFiles?: any[];
  getCheckItemDocsLoading?: boolean;
  onHandleSubmit?: () => void;
}
export const ImageAndDocumentUpload = ({
  uploadDialogShow,
  setUploadDialogShow,
  onlyImages = false,
  uploadDocumentParams,
  savedFiles,
  getCheckItemDocsLoading,
  onHandleSubmit,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [files, setFiles] = useState<any[]>([]);
  const [documentUploadLoading, setDocumentUploadLoading] = useState(false);

  const uploadDocuments = async () => {
    const filesInput = {
      id: +uploadDocumentParams?.id,
      labels: uploadDocumentParams?.labels,
      key: uploadDocumentParams?.key,
    };
    const formData: any = new FormData();

    for (let i = 0; i < files.length; i++) {
      formData.append("documents", files[i]);
    }
    formData.append("body", JSON.stringify(filesInput));
    setDocumentUploadLoading(true);
    await MaintenanceService.addFiles(formData)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Files uploaded successfully"),
          life: 3000,
        });
        setDocumentUploadLoading(false);
        setUploadDialogShow(false);
        onHandleSubmit && onHandleSubmit();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setDocumentUploadLoading(false);
      });
  };
  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;

    return (
      <div className="flex align-items-center flex-wrap">
        <div className="flex align-items-center" style={{ width: "80%" }}>
          {file.objectURL ? (
            <img alt={file.name} title={file.name} role="presentation" src={file.objectURL} width={100} />
          ) : file.name.split(".").pop() === "pdf" ||
            file.name.split(".").pop() === "doc" ||
            file.name.split(".").pop() === "docx" ||
            file.name.split(".").pop() === "xlsx" ||
            file.name.split(".").pop() === "xls" ? (
            <>
              <img
                alt={file.name}
                title={file.name}
                role="presentation"
                width={100}
                src={"/documentIcons/" + file.name.split(".").pop() + ".png"}
              />
            </>
          ) : null}
          <span className="flex flex-column text-left ml-3">
            {file.name}
            <small>{new Date().toLocaleDateString()}</small>
          </span>
        </div>
        <Button
          type="button"
          icon="pi pi-times"
          className="p-button-outlined p-button-rounded p-button-danger ml-auto"
          onClick={() => props.onRemove()} //todo remove the related file from files array
        />
      </div>
    );
  };

  const handleDeleteFile = (file: any) => {
    console.log(file, "filefilefile");
    if (file?.id) {
      const acceptDelete = () => {
        let singleDeleteFile = {
          id: file?.id.toString(),
          labels: (file.__typename === "Image" && ["Image"]) || (file.__typename === "Document" && ["Document"]),
        };

        let mainNodeData: any = [
          {
            id: "1791",
            labels: ["CheckItemValue"],
          },
        ];

        let fileUploadData = {
          idLabel: [singleDeleteFile],
          mainNode: mainNodeData,
        };

        MaintenanceService.deleteFiles(fileUploadData)
          .then(async (res) => {
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("File Deleted"),
              life: 3000,
            });
            // docRefetch();
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });
      };
      confirmDialog({
        message: t("Are you sure you want to delete file?"),
        header: t("Confirm"),
        icon: "pi pi-exclamation-triangle",
        accept: acceptDelete,
      });
    }
  };

  return (
    <SignumGeneralDialog
      show={uploadDialogShow}
      setShow={setUploadDialogShow}
      title={onlyImages ? t("Upload Images") : t("Upload Documents")}
      modal={false}
      onHide={() => {
        setFiles([]);
      }}
      handleSubmit={() => {
        uploadDocuments();
      }}
      submitButtonLoading={documentUploadLoading}
      submitButtonDisabled={files.length === 0}
    >
      <FileUpload
        className="file-upload-container-create-task"
        maxFileSize={10000000} //10mb
        customUpload={true}
        onSelect={(e: any) => {
          const selectedFile = e.originalEvent.target.files[0];
          if (selectedFile && selectedFile.size <= 10000000) {
            // 10MB kontrolü
            setFiles((prev: any) => [...prev, selectedFile]);
          }
        }}
        auto={true}
        multiple
        accept={onlyImages ? "image/*" : "/*"}
        chooseOptions={{
          icon: "pi pi-fw pi-upload",
          label: t("Choose"),
          className: "p-button-text file-upload-create-task",
          iconOnly: true,
        }}
        emptyTemplate={<p className="m-0 text-center"> {t("Select File")} </p>}
        itemTemplate={itemTemplate}
        invalidFileSizeMessageSummary={""}
        invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
      />

      <div className="card mt-2">
        <p className="text-lg font-semibold	">{t("Saved Files")}</p>
        {console.log(savedFiles, "savedFilessavedFiles")}{" "}
        {savedFiles?.map((file: any) => {
          if (getCheckItemDocsLoading) return <ProgressSpinner />;
          return (
            <div className="flex align-items-center flex-wrap m-1">
              <div className="flex align-items-center" style={{ width: "80%" }}>
                {file.__typename === "Image" ? (
                  <img alt={file.name} title={file.name} role="presentation" src={file.url} width={100} />
                ) : file.url.split(".").pop() === "pdf" ||
                  file.url.split(".").pop() === "doc" ||
                  file.url.split(".").pop() === "docx" ||
                  file.url.split(".").pop() === "xlsx" ||
                  file.url.split(".").pop() === "xls" ? (
                  <>
                    <img
                      alt={file.name}
                      title={file.name}
                      role="presentation"
                      width={100}
                      src={"/documentIcons/" + file.url.split(".").pop() + ".png"}
                    />
                  </>
                ) : null}
                <span className="flex flex-column text-left ml-3">
                  {file.name}
                  <small>{new Date().toLocaleDateString()}</small>
                </span>
              </div>
              <Button
                type="button"
                icon="pi pi-times"
                className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                onClick={() => handleDeleteFile(file)}
              />
              <Divider />
            </div>
          );
        })}
      </div>
    </SignumGeneralDialog>
  );
};
