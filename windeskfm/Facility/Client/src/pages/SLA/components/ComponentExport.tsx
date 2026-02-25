import React from "react";
import { MultiSelect } from "primereact/multiselect";
import { useTranslation } from "react-i18next";
import useToast from "../../../hooks/useToast";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import ComponentService from "../../../services/components";



export const ComponentExport = (
  { typesData, setExportDia, exportDia, setSubmitted, submitted }:
    { typesData: any; setExportDia: any; exportDia: any; setSubmitted: any; submitted: any }) => {
  
  const { toast } = useToast()
  const [selectedTypes, setSelectedTypes] = React.useState<any>([]);
  const { t } = useTranslation(["common"]);

  const exportComponent = () => {
    ComponentService.exportComponents({
      typeKeys: selectedTypes.map((item: any) => {
        if (item.key) {
          return item.key;
        }
      }),
    })
      .then(async (res) => {
        let blob = new Blob([res.data])
        let link = document.createElement('a')
        link.href = window.URL.createObjectURL(blob)
        link.download = 'Components.xlsx'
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

    setSubmitted(false);

  }

  return (
    <Dialog
    id="ExportDialog"
      header={t("Export")}
      visible={exportDia}
      style={{ width: "40vw" }}
      footer={() => (
        <div id="ExportBox">
          <Button
          id="ExportCancelBtn"
            label={t("Cancel")}
            icon="pi pi-times"
            onClick={() => {
              setExportDia(false);
            }}
            className="p-button-text"
          />
          <Button
          id="exportBtn"
            label={t("Export")}
            icon="pi pi-check"
            onClick={() => exportComponent()}
            autoFocus
          />
        </div>
      )}
      onHide={() => {
        setExportDia(false);
      }}
    >
      <div id="SelectTypeBox">
        <h5 id="SelectTypeTitle">{t("Select Type")}</h5>
        <MultiSelect
        id="SelectTypeMultiSelect"
          style={{ width: "100%" }}
          filter
          value={selectedTypes}
          options={typesData}
          onChange={(e) => setSelectedTypes(e.value)}
          optionLabel="name"
          placeholder=""
          display="chip"
        />
      </div>
    </Dialog>
  );
};


