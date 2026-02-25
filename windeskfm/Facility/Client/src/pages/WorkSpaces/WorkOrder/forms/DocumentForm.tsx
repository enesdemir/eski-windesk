import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { FileUpload } from "primereact/fileupload";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "@/hooks/useToast";
import WorkSpaceService from "@/services/workspace";
import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import FileViewerComponent from "../../../WorkOrderGraphQL/components/FileViewer/FileViewerComponent";

interface Params {
  addDia: boolean;
  editDia: boolean;
  getDocuments: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedFolderProjectId: string;
  selectedFolderProjectType: string;
  handleEditData: any;
}

const DocumentForm = ({
  addDia,
  editDia,
  getDocuments,
  setAddDia,
  setEditDia,
  selectedFolderProjectId,
  selectedFolderProjectType,
  handleEditData,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>(editDia === true ? handleEditData : "");
  const [submitted, setSubmitted] = useState(false);
  const [visible, setVisible] = useState<boolean>(false);
  const [selectedDocUrl, setSelectedDocUrl] = useState<any>("");
  const [docVisible, setDocVisible] = useState<boolean>(false);
  const [selectedDoc, setSelectedDoc] = useState<any>("");

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    file: addDia
      ? yup.mixed().test("required", t("This field is required"), (value) => {
          return value;
        })
      : yup.mixed(),
  });

  const {
    register,
    handleSubmit,
    // watch,
    reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};
      newNode = {
        label: [selectedFolderProjectType],
        identifier: selectedFolderProjectId,
        name: data?.name,
        description: data?.description,
        tag: data?.tag,
      };

      const formData = new FormData();

      formData.append("file", data.file);
      formData.append("parent", JSON.stringify(newNode));

      WorkSpaceService.createDocument(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Document Created"),
            life: 3000,
          });
          getDocuments();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });

      setAddDia(false);
    } else {
      let updateNode: any = {};
      updateNode = {
        label: [selectedFolderProjectType],
        identifier: selectedFolderProjectId,
        name: data?.name,
        description: data?.description,
        tag: data?.tag,
        isPublic: data?.isPublic,
        id: data?.id,
      };

      const formData = new FormData();

      formData.append("file", data.file);
      formData.append("id", data?.id);
      formData.append("parent", JSON.stringify(updateNode));

      WorkSpaceService.updateDocument(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Document Updated"),
            life: 3000,
          });
          getDocuments();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });

      setEditDia(false);
    }
  };

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            reset({
              name: "",
              description: "",
            });
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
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
    <form>
      <Dialog
        header={editDia ? t("Edit Item") : addDia && t("Add Item")}
        visible={editDia ? editDia : addDia && addDia}
        style={{ width: "40vw" }}
        footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
        }}
      >
        <TabView>
          <TabPanel header={t("Form")}>
            <div className="field">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("File")}
              </h5>
              <FileUpload
                {...register("file")}
                maxFileSize={10000000} //10mb
                customUpload={true}
                onSelect={(e: any) => {
                  setValue("file", e.originalEvent.target.files[0]);
                }}
                auto={true}
                chooseLabel={t("Choose")}
                cancelLabel={t("Cancel")}
                itemTemplate={itemTemplate}
                invalidFileSizeMessageSummary={""}
                invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
              />
              <p style={{ color: "red" }}>{errors.file?.message}</p>
            </div>

            {visible && (
              <div className="card flex justify-content-center">
                <Dialog
                  header={t("Document")}
                  visible={visible}
                  style={{ width: "50vw" }}
                  onHide={() => setVisible(false)}
                >
                  <img src={selectedDocUrl} style={{ width: "100%" }} />
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      window.location.href = selectedDocUrl;
                    }}
                  >
                    {t("Download")}
                  </Button>
                </Dialog>
              </div>
            )}

            {docVisible && (
              <div className="card flex justify-content-center">
                <Dialog
                  header={t("Document")}
                  visible={docVisible}
                  style={{ width: "50vw" }}
                  onHide={() => setDocVisible(false)}
                >
                  {selectedDocUrl.split(".").pop() === "pdf" && (
                    <DocViewer
                      pluginRenderers={DocViewerRenderers}
                      prefetchMethod="GET"
                      documents={[
                        {
                          uri: `${selectedDocUrl}`,
                          fileType: `${selectedDocUrl.split(".").pop()}`, //this viewer does not show the file without seeing the type
                          fileName: `${selectedDoc.name}`,
                        },
                      ]}
                      style={{ height: "35vw" }}
                    />
                  )}

                  {selectedDocUrl.split(".").pop() === "docx" && (
                    <FileViewerComponent
                      selectedFilePath={selectedDocUrl}
                      selectedFileType={selectedDocUrl.split(".").pop()}
                    />
                  )}

                  {selectedDocUrl.split(".").pop() === "xlsx" && (
                    <FileViewerComponent
                      selectedFilePath={selectedDocUrl}
                      selectedFileType={selectedDocUrl.split(".").pop()}
                    />
                  )}
                </Dialog>
              </div>
            )}

            <div className="field">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Name")}
              </h5>
              <InputText
                className="required"
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
                defaultValue={data?.name || ""}
              />
              <p style={{ color: "red" }}>{errors.name?.message}</p>
            </div>

            <div className="field">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Description")}</h5>
              <InputText
                autoComplete="off"
                {...register("description")}
                style={{ width: "100%" }}
                defaultValue={data?.description || ""}
              />
              <p style={{ color: "red" }}>{errors.description?.message}</p>
            </div>

            <div className="field structureChips">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Tag")}</h5>
              <Controller
                defaultValue={data?.tag || []}
                name="tag"
                control={control}
                render={({ field }) => (
                  <Chips
                    value={field.value}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    style={{ width: "100%" }}
                    placeholder={t("Press Enter to add tag")}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.tag?.message}</p>
            </div>
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default DocumentForm;
