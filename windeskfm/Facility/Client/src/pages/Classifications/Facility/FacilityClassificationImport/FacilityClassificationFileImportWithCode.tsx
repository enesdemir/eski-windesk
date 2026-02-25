import axios from "axios";
import { FileUpload } from "primereact/fileupload";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import env from '@env'

import { useAppSelector } from "../../../../app/hook";
import useToast from "../../../../hooks/useToast";

const FacilityClassificationFileImportWithCode: React.FC = () => {
  const { toast } = useToast();
  const refUpload = useRef<any>(null);
  const auth = useAppSelector((state) => state.auth);
  const [token, setToken] = useState(auth.auth.token);
  const [spinner, setSpinner] = useState(false);
  const { t } = useTranslation(["common"]);
  const history = useNavigate();

  function backToClassification() {
    history("/classifications");
  }

  const uploadCSV = (e: any) => {
    const file = e.files[0];
    const url: any = env.VITE_API_FACILITY + "classification/addAClassificationWithCodeFromExcel";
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
        backToClassification();
      })

      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setSpinner(false);
      });

    refUpload.current.clear();
  };

  return (
    <>
      <div className="card" id="ImportCodeBox">
        {spinner ? (
          <ProgressSpinner />
        ) : (
          <>
            <h5 id="ImportCodeTitle">{t("Classification File Import With Code")}</h5>
            <p className="mt-6" id="ImportCodeP">
              <Link
                id="ImportCodeLink"
                to="/documents/classification-sample-data-with-code.xlsx"
                target="_blank"
                download
              >
                {t("Download to see a sample classification file")}
              </Link>
            </p>

            <FileUpload
              id="UploadFile"
              name="upfile[]"
              accept="/*"
              className="mt-4"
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
          </>
        )}
      </div>
    </>
  );
};

export default FacilityClassificationFileImportWithCode;
