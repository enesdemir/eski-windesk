import React, { useEffect } from "react";
import { MultiSelect } from "primereact/multiselect";
import { useTranslation } from "react-i18next";
import ExportService from "../../../services/export";
import useToast from "../../../hooks/useToast";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";



export const TypeExport = (
  { typesData, setExportDia, exportDia, setSubmitted, submitted }:
    { typesData: any; setExportDia: any; exportDia: any; setSubmitted: any; submitted: any }) => {

  const { toast } = useToast()
  const [selectedBuildings, setSelectedBuildings] = React.useState<any>([]);
  const { t } = useTranslation(["common"]);

  React.useEffect(() => {
    if (submitted && selectedBuildings.length > 0) {
      ExportService.exportTypes({
        typeKeys: selectedBuildings.map((item: any) => {
          if (item.key) {
            return item.key;
          }
        }),
      })
        .then(async (res) => {
          let blob = new Blob([res.data])
          let link = document.createElement('a')
          link.href = window.URL.createObjectURL(blob)
          link.download = 'Types.xlsx'
          link.click()
          setExportDia(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    }
    setSubmitted(false);

  }, [submitted])

  useEffect(() => {
    console.log("exportDia", exportDia)
  }, [exportDia])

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
            }}
            className="p-button-text"
          />
          <Button
            label={t("Export")}
            icon="pi pi-check"
            onClick={() => setSubmitted(true)}
            autoFocus
          />
        </div>
      )}
      onHide={() => {
        setExportDia(false);
      }}
    >
      <div>
        <h5>{t("Select Type")}</h5>
        <MultiSelect
          style={{ width: "100%" }}
          filter
          value={selectedBuildings}
          options={typesData}
          onChange={(e) => setSelectedBuildings(e.value)}
          optionLabel="name"
          placeholder=""
          display="chip"
        />
      </div>
    </Dialog>
  );
};


