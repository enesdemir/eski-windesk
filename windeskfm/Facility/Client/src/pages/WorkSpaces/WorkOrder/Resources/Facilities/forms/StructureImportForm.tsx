import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../../../../hooks/useToast";
import FacilityStructureLazyService from "../../../../../../services/facilitystructurelazy";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";
import { Dropdown } from "primereact/dropdown";
import { ProgressSpinner } from "primereact/progressspinner";
import { FileUpload } from "primereact/fileupload";
import axios from "axios";
import { useAppSelector } from "@/app/hook";
import env from "@env";

interface Params {
  setShowAddDocumentDia: React.Dispatch<React.SetStateAction<boolean>>;
  showAddDocumentDia: boolean;
  resourceOwnerId: string;
}
export const StructureImportForm = ({ setShowAddDocumentDia, showAddDocumentDia, resourceOwnerId }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [selectedKeys, setSelectedKeys] = useState<any | null>(null);
  const [selectedNode, setSelectedNode] = useState<any>([]);
  const refUpload = useRef<any>(null);
  const auth = useAppSelector((state) => state.auth);
  const [token, setToken] = useState(auth.auth.token);
  const [spinner, setSpinner] = useState(false);
  const [mainStructure, setMainStructure] = useState<any | null>(null);

  useEffect(() => {
    getStructures();
  }, []);
  const getStructures = () => {
    const config = {
      headers: {
        "content-type": "multipart/form-data",
        Authorization: "Bearer " + token,
      },
    };
    axios
      .get(env.VITE_API_FACILITY + "structure/main/structure", config)
      .then((res) => {
        setMainStructure(res.data);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const uploadExcel = (e: any) => {
    const file = e.files[0];
    const allowedExtensions = ["xls", "xlsx"];
    const fileExtension = file.name.split(".").pop().toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Only .xls or .xlsx files are allowed."),
        life: 3000,
      });
      refUpload.current.clear();
      return;
    }
    const url =
      env.VITE_API_N8N +
      "7cbb8a25-27b6-4541-bcc7-cf50635184c0?resourceOwnerId=" +
      resourceOwnerId +
      "&mainStructureId=" +
      mainStructure?.properties?.key;
    console.log("Upload URL:", url);
    const formData = new FormData();
    formData.append("data", file);
    //formData.append("fileName", file.name);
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
        setShowAddDocumentDia(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setShowAddDocumentDia(false);
      });

    refUpload.current.clear();
  };

  useEffect(() => {
    if (!showAddDocumentDia) {
      setSelectedKeys(null);
      setSelectedNode([]);
    }
  }, [showAddDocumentDia]);

  return (
    <>
      <Dialog
        id="ImportComponentDialog"
        header={t("Import Excel")}
        visible={showAddDocumentDia}
        style={{ width: "40vw" }}
        modal
        dismissableMask
        onHide={() => {
          setShowAddDocumentDia(false);
        }}
      >
        <br />
        <div className="card" id="SelectFileBox">
          {spinner ? (
            <ProgressSpinner />
          ) : (
            <FileUpload
              name="upfile[]"
              accept="xlsx/*"
              maxFileSize={10000000}
              chooseLabel={t("Select File")}
              uploadLabel={t("Upload")}
              cancelLabel={t("Cancel")}
              customUpload={true}
              uploadHandler={uploadExcel}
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
