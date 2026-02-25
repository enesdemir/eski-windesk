import axios from "axios";
import { Dialog } from "primereact/dialog";
import { FileUpload } from "primereact/fileupload";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import env from '@env'

import { useAppSelector } from "../../app/hook";
import useToast from "../../hooks/useToast";

interface Params {
  importDia: boolean;
  setImportDia: React.Dispatch<React.SetStateAction<boolean>>;

  getSystems: () => void;
}
export const SystemImport = ({ setImportDia, importDia, getSystems }: Params) => {
  const { toast } = useToast();
  const refUpload = useRef<any>(null);
  const auth = useAppSelector((state) => state.auth);
  const [token, setToken] = useState(auth.auth.token);
  const [spinner, setSpinner] = useState(false);
  const { t } = useTranslation(["common"]);

  const uploadCSV = (e: any) => {
    const file = e.files[0];
    const url = env.VITE_API_ASSET + "systems/importWithExcel";
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", file.name);
    const config = {
      headers: {
        "content-type": "multipart/form-data",
        Authorization: "Bearer " + token,
      },
    };
    setSpinner(true);
    axios
      .post(url, formData, config)
      .then((response) => {
        setSpinner(false);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("File uploaded"),
          life: 3000,
        });
        setImportDia(false);
        getSystems();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setImportDia(false);
        getSystems();
      });

    refUpload.current.clear();
  };
  return (
    <>
      <Dialog
        header={t("Import System")}
        visible={importDia}
        style={{ width: "40vw" }}
        onHide={() => {
          setImportDia(false);
        }}
      >
        <br />
        <div className="card">
          {spinner ? (
            <ProgressSpinner />
          ) : (
            <FileUpload
              name="upfile[]"
              accept="csv/*"
              maxFileSize={10000000}
              chooseLabel={t("Select File")}
              uploadLabel={t("Upload")}
              cancelLabel={t("Cancel")}
              customUpload={true}
              uploadHandler={uploadCSV}
              ref={refUpload}
              invalidFileSizeMessageSummary={""}
              invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
            />
          )}
        </div>
      </Dialog>
    </>
  );
};
