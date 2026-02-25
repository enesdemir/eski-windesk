import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../hooks/useToast";
import SystemsService from "../../services/systems";

export const SystemExport = ({
  data,
  setExportDia,
  exportDia,
  setSubmitted,
  submitted,
}: {
  data: any;
  setExportDia: any;
  exportDia: any;
  setSubmitted: any;
  submitted: any;
}) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [selectedSystemKey, setSelectedSystemKey] = useState<any>(null);
  const [selectedSystemKeys, setSelectedSystemKeys] = React.useState<any>([]);

  const exportSystems = () => {
    if (selectedSystemKeys.length > 0) {
      console.log(selectedSystemKeys);
      SystemsService.exportSystems({
        systemKeys: selectedSystemKeys,
      })
        .then(async (res) => {
          let blob = new Blob([res.data]);
          let link = document.createElement("a");
          link.href = window.URL.createObjectURL(blob);
          link.download = "Systems.xlsx";
          link.click();
          setExportDia(false);
          setSelectedSystemKeys("");
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    } else {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Please Select System"),
        life: 3000,
      });
    }

    setSelectedSystemKey(null);
    setSelectedSystemKeys("");
  };

  useEffect(() => {
    if (selectedSystemKey) {
      setSelectedSystemKeys(Object.keys(selectedSystemKey));
      console.log(".");
    }
  }, [selectedSystemKey]);

  return (
    <Dialog
      header={t("Export")}
      visible={exportDia}
      style={{ width: "40vw" }}
      footer={() => (
        <div>
          <Button
            label={t("Cancel")}
            icon="pi pi-times"
            onClick={() => {
              setExportDia(false);
              setSelectedSystemKey(null);
            }}
            className="p-button-text"
          />
          <Button label={t("Export")} icon="pi pi-check" onClick={() => exportSystems()} autoFocus />
        </div>
      )}
      onHide={() => {
        setExportDia(false);
        setSelectedSystemKey(null);
      }}
    >
      <div>
        <h5>{t("Select Systems")}</h5>
        <TreeSelect
          style={{ width: "100%" }}
          value={selectedSystemKey}
          options={data}
          onChange={(e) => {
            setSelectedSystemKey(e.value);
          }}
          selectionMode="multiple"
          metaKeySelection={false}
          placeholder=""
        ></TreeSelect>
      </div>
    </Dialog>
  );
};
