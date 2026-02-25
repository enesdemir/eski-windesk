import { Button } from "primereact/button";
import { FileUpload } from "primereact/fileupload";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import TaskService from "@/services/tasks";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
  handleRefresh?: () => void;
}

export const AddFileActions = ({ show, setShow, task, handleRefresh }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [submitted, setSubmitted] = useState(false);
  const [documents, setDocuments] = useState<any[]>([]);
  const [documentLoading, setDocumentLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({});

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  type TurkishCharMap = {
    [key: string]: string;
  };

  const turkishChars: TurkishCharMap = {
    ı: "i",
    ş: "s",
    ğ: "g",
    ü: "u",
    ö: "o",
    ç: "c",
    İ: "I",
    Ş: "S",
    Ğ: "G",
    Ü: "U",
    Ö: "O",
    Ç: "C",
  };

  const turkishToEnglish = (str: string) => {
    return str.replace(/[\u0130\u00de\u011e\u00dc\u00d6\u00c7ışğüöç]/g, (c) => turkishChars[c] || c);
  };

  const onSubmit = async () => {
    const formData = new FormData();

    // for (let i = 0; i < documents.length; i++) {
    //   formData.append("document", documents[i]);
    // }

    for (let i = 0; i < documents.length; i++) {
      const originalFilename = documents[i].name;
      const englishFilename = turkishToEnglish(originalFilename);
      formData.append("document", documents[i], originalFilename); // FormData'ya eklenen belgenin dosya adı
    }

    setDocumentLoading(true);
    await TaskService.addFileToTask(task?.id, task?.key, formData)
      .then(async () => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Added File"),
          life: 3000,
        });
        setShow(false);
        setDocuments([]);
        setDocumentLoading(false);
        handleRefresh && handleRefresh();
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

  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;

    return (
      <div className="flex align-items-center flex-wrap">
        <div className="flex align-items-center">
          {file.objectURL ? (
            <img alt={file.name} title={file.name} role="presentation" src={file.objectURL} width={100} />
          ) : file.name.split(".").pop() === "pdf" ||
            file.name.split(".").pop() === "doc" ||
            file.name.split(".").pop() === "docx" ||
            file.name.split(".").pop() === "xlsx" ||
            file.name.split(".").pop() === "xls" ? (
            <img
              alt={file.name}
              title={file.name}
              role="presentation"
              width={100}
              src={"/documentIcons/" + file.name.split(".").pop() + ".png"}
            />
          ) : (
            <img
              alt={file.name}
              title={file.name}
              role="presentation"
              width={100}
              src={"/documentIcons/" + "null-doc.png"}
            />
          )}
          <span className="flex flex-column text-left ml-3">
            {file.name.substring(0, 35)}
            <small>{new Date().toLocaleDateString()}</small>
          </span>
        </div>
        <Button
          type="button"
          icon="pi pi-times"
          className="p-button-outlined p-button-rounded p-button-danger ml-auto"
          onClick={() => props.onRemove()}
        />
      </div>
    );
  };

  return (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Add Document")}
      handleSubmit={() => {
        handleSubmit(onSubmit)();
      }}
      dialogStyle={{ width: "30vw" }}
      modal={false}
      submitButtonDisabled={!documents.length}
      submitButtonLoading={documentLoading}
      onHide={() => {
        setDocumentLoading(false);
        setDocuments([]);
      }}
    >
      <div className="field">
        <FileUpload
          {...register("file")}
          maxFileSize={10000000} //10mb
          customUpload={true}
          className="file-upload-container-create-task"
          onSelect={(e: any) => {
            for (let i = 0; i < e.originalEvent.target.files.length; i++) {
              const selectedFile = e.originalEvent.target.files[i];
              // 10MB kontrolü
              if (selectedFile && selectedFile.size <= 10000000) {
                if (!documents.find((file) => file.name === selectedFile.name)) {
                  setDocuments((prev: any) => [...prev, selectedFile]);
                }
              }
            }
          }}
          onRemove={(e: any) => {
            setDocuments((prev) => prev.filter((item) => item.name !== e.file.name));
          }}
          auto={true}
          multiple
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
        <p style={{ color: "red" }}>{errors.file?.message}</p>
      </div>
    </SignumSlidingDialog>
  );
};
