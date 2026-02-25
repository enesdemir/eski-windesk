import React from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { DocumentUpload } from "./DocumentUpload/DocumentUpload";
import { ImageUpload } from "./ImageUpload/ImageUpload";

interface Params {
  data: any;
  control: any;
  deleteFiles: any;
  setDeleteFiles: React.Dispatch<React.SetStateAction<any>>;
  uploadFiles: any;
  setUploadFiles: React.Dispatch<React.SetStateAction<any>>;
  errorMessage: string;
  uploadType: string;
}

export function SignumUploadPanel({
  data,
  control,
  deleteFiles,
  setDeleteFiles,
  uploadFiles,
  setUploadFiles,
  errorMessage,
  uploadType,
}: Params) {
  const { t } = useTranslation(["common"]);

  return (
    <div className="formgrid grid">
      {uploadType === "image" ? (
        <div className="field col-12">
          <h5 style={{ marginBottom: "0.5em" }}>{t("Images")}</h5>
          <Controller
            defaultValue={data?.images || []}
            name="images"
            control={control}
            render={({ field }) => (
              <ImageUpload
                label={"images"}
                value={field.value}
                onChange={(e: any) => {
                  field.onChange(e);
                }}
                deleteFiles={deleteFiles}
                setDeleteFiles={setDeleteFiles}
                uploadFiles={uploadFiles}
                setUploadFiles={setUploadFiles}
              />
            )}
          />
          {/* <p style={{ color: "red" }}>{errorMessage}</p> */}
        </div>
      ) : uploadType === "document" ? (
        <div className="field col-12">
          <h5 style={{ marginBottom: "0.5em" }}>{t("Documents")}</h5>
          <Controller
            defaultValue={data?.documents || []}
            name="documents"
            control={control}
            render={({ field }) => (
              <DocumentUpload
                label={"documents"}
                value={field.value}
                onChange={(e: any) => {
                  field.onChange(e);
                }}
                deleteFiles={deleteFiles}
                setDeleteFiles={setDeleteFiles}
                uploadFiles={uploadFiles}
                setUploadFiles={setUploadFiles}
              />
            )}
          />
          {/* <p style={{ color: "red" }}>{errorMessage}</p> */}
        </div>
      ) : null}
    </div>
  );
}
