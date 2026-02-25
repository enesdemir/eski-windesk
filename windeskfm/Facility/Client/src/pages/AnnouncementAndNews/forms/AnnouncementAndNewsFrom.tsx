import { Dialog } from "primereact/dialog";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { ProgressSpinner } from "primereact/progressspinner";
import { FileUpload } from "primereact/fileupload";
import axios from "axios";
import { useAppSelector } from "@/app/hook";
import env from "@env";
import useToast from "@/hooks/useToast";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { Dropdown } from "primereact/dropdown";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { useCreateAnnouncementMutation } from "@/graphql/mutations/site/announcementsAndNews.mutation.hooks";
import Button from "@mui/material/Button/Button";
import CommonFileUpload from "@/components/FileUpload/CommonFileUpload/CommonFileUpload";
import Tooltip from "@mui/material/Tooltip/Tooltip";
import { useUpdateAnnouncementsMutation } from "@/graphql/mutations/site/updateAnnouncementsAndNews.mutation.general.hooks";

interface Params {
  selectedItem: null | any;
  addDia: boolean;
  editDia: boolean;
  setAddDia: (value: boolean) => void;
  setEditDia: (value: boolean) => void;
  siteUid: string;
  refetchTable: () => void;
}

export const AnnouncementAndNewsForm = ({
  selectedItem,
  addDia,
  editDia,
  setAddDia,
  setEditDia,
  siteUid,
  refetchTable,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const refUpload = useRef<any>(null);
  const auth = useAppSelector((state) => state.auth);
  const [token, setToken] = useState(auth.auth.token);
  const [spinner, setSpinner] = useState(false);
  const [data, setData] = useState<any>();
  const [loading, setLoading] = useState<boolean>(false);
  const [imageFlag, setImageFlag] = useState<boolean>(true);
  const [file, setFile] = useState<any>(null);
  const [files, setFiles] = useState<any[]>([]);

  const schema = yup.object({
    title: yup.string().required(t("This field is required")),
    content: yup.string().required(t("This field is required")),
    typeValue: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });
  const [createAnnouncementMutation, { data: createdData, loading: createdLoading, error: createdError }] =
    useCreateAnnouncementMutation();

  const [updateAnnouncementsMutation, { data: updatedData, loading: updatedLoading, error: updatedError }] =
    useUpdateAnnouncementsMutation();

  useEffect(() => {
    if (refUpload.current) {
      refUpload.current.setUploadedFiles(files);
    }
  }, [files]);

  useEffect(() => {
    setData(selectedItem);
    if (selectedItem) {
      reset(selectedItem);
    }
    if (editDia && selectedItem && selectedItem.documentUrl && selectedItem.documentName) {
      const fileObj = {
        name: selectedItem.documentName,
        objectURL: selectedItem.documentUrl,
        url: selectedItem.documentUrl,
        type: "image",
        size: 0,
      };
      setFiles([fileObj]);
      if (refUpload.current) {
        refUpload.current.setUploadedFiles([fileObj]);
      }
    } else if (editDia) {
      setFiles([]);
      if (refUpload.current) {
        refUpload.current.setUploadedFiles([]);
      }
    }
  }, [editDia, selectedItem]);

  const onSelect = async (e: any) => {
    const file = e.files[0];
    const allowedExtensions = ["png", "jpeg", "jpg"];
    const fileExtension = file.name.split(".").pop().toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Only .png, .jpeg or .jpg files are allowed."),
        life: 3000,
      });
      refUpload.current.clear();
      return;
    }
    const url = env.VITE_API_SITE + "document/createDocumentWithUpload";

    const formData = new FormData();
    formData.append("files", file);
    const config = {
      headers: {
        "content-type": "multipart/form-data",
        Authorization: "Bearer " + token,
      },
    };
    setSpinner(true);
    setLoading(true);
    await axios
      .post(url, formData, config)
      .then((response) => {
        setSpinner(false);

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("File uploaded"),
          life: 3000,
        });
        setFile(response.data);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
      });
    setFiles(e.files);
    setImageFlag(false);
  };
  const onEditSubmit = async (formValues: any) => {
    try {
      setLoading(true);
      await updateAnnouncementsMutation({
        variables: {
          where: { uid: selectedItem.uid },
          update: {
            title: formValues.title,
            content: formValues.content,
            link: formValues.link,
            type: formValues.typeValue,
            Document: [
              {
                disconnect: [
                  {
                    where: {
                      NOT: {
                        node: {
                          uid: selectedItem.uid,
                        },
                      },
                    },
                  },
                ],
                create: [
                  {
                    node: {
                      name: file?.documents[0].fileName || formValues?.documentName || "",
                      url: file?.documents[0].url || formValues?.documentUrl || "",
                    },
                  },
                ],
              },
            ],
          },
        },
      });
      toast.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t(formValues.type) + t(" updated successfully"),
        life: 3000,
      });
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t(formValues.type) + t(" update failed"),
        life: 3000,
      });
    } finally {
      reset();
      setAddDia(false);
      setEditDia(false);
      setLoading(false);
      refetchTable();
    }
  };

  const onSubmit = async (formValues: any) => {
    try {
      setLoading(true);
      const res = await createAnnouncementMutation({
        variables: {
          input: {
            content: formValues.content,
            link: formValues.link,
            siteUids: [siteUid],
            title: formValues.title,
            type: formValues.typeValue,
            document: [
              {
                name: file?.documents[0].fileName || "",
                url: file?.documents[0].url || "",
              },
            ],
          },
        },
      });

      if (res) {
        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t(formValues.type) + t(" created successfully"),
          life: 3000,
        });
        refetchTable();
        reset();
        setAddDia(false);
        setEditDia(false);
      }
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t(formValues.type) + t(" creation failed"),
        life: 3000,
      });
      reset();
      setAddDia(false);
      setEditDia(false);
    } finally {
      setLoading(false);
    }
  };
  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;
    return (
      <div className="flex align-items-center flex-wrap">
        <div className="flex align-items-center" style={{ width: "40%" }}>
          <img alt={file.name} role="presentation" src={file.objectURL} width={100} />
          <span className="flex flex-column text-left ml-3">
            {file.name}
            <small>{new Date().toLocaleDateString()}</small>
          </span>
        </div>
        <Button
          type="button"
          className="p-button-outlined p-button-rounded p-button-danger ml-auto"
          onClick={() => {
            refUpload.current.clear();
          }}
        >
          <span className="pi pi-times"></span>
        </Button>
      </div>
    );
  };

  return (
    <>
      <form id="AnnouncementsForm">
        <SignumGeneralDialog
          title={editDia ? t("Edit Announcement") : addDia ? t("Add Announcement") : ""}
          show={true}
          handleFormClose={() => {
            setAddDia(false);
            setEditDia(false);
          }}
          handleSubmit={addDia ? handleSubmit(onSubmit) : editDia ? handleSubmit(onEditSubmit) : undefined}
          submitButtonLoading={loading}
        >
          <div className="formgrid grid mt-4" id="AnnouncementsFormGrid">
            <div className="field col-12 md:col-12">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Title")}
              </h5>
              <InputText
                className="required"
                autoComplete="off"
                {...register("title")}
                style={{ width: "100%" }}
                defaultValue={data?.title || ""}
              />
              <p style={{ color: "red" }}>{errors.title?.message}</p>
            </div>
            <div className="field col-12 md:col-12">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Content")}
              </h5>
              <InputTextarea
                className="required"
                autoComplete="off"
                {...register("content")}
                style={{ width: "100%", resize: "vertical" }}
                defaultValue={data?.content || ""}
              />
              <p style={{ color: "red" }}>{errors.content?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Link")}
              </h5>
              <InputText
                autoComplete="off"
                {...register("link")}
                style={{ width: "100%" }}
                defaultValue={data?.link || ""}
              />
            </div>
            <div className="field col-12 md:col-6">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Type")}
              </h5>

              <Controller
                name="typeValue"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    className="required"
                    options={[
                      { label: t("News"), value: "News" },
                      { label: t("Announcement"), value: "Announcement" },
                    ]}
                    placeholder={t("Select Type")}
                    style={{ width: "100%" }}
                    value={field.value}
                    defaultValue={data?.type || ""}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.type?.message}</p>
            </div>
          </div>

          {spinner ? (
            <ProgressSpinner />
          ) : (
            <div className="field col-12 maintenance-file-upload-div pt-3">
              <div className="card">
                <h6 style={{ marginBottom: "0.5em" }}>{t("Upload Images")}</h6>

                <FileUpload
                  ref={refUpload}
                  maxFileSize={10000000}
                  customUpload={true}
                  onSelect={onSelect}
                  auto={false}
                  multiple={false}
                  accept="image/*"
                  emptyTemplate={<p className="m-0 text-center"> {t("Select File")} </p>}
                  invalidFileSizeMessageSummary={""}
                  itemTemplate={itemTemplate}
                  invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
                  chooseLabel={t("Select File")}
                  uploadOptions={{ style: { display: "none" } }}
                  cancelOptions={{ style: { display: "none" } }}
                />
                <br />
                {imageFlag && editDia && files.length > 0 && (
                  <div className="p-mt-2">
                    {files.map((file, idx) => (
                      <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <img src={file.objectURL} alt={file.name} width={100} />
                        <span>{file.name}</span>
                        <Button
                          type="button"
                          className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                          onClick={() => {
                            setFiles([]);
                            if (refUpload.current) refUpload.current.clear();
                          }}
                        >
                          <span className="pi pi-times"></span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </SignumGeneralDialog>
      </form>
    </>
  );
};
