import { MultiSelect } from "primereact/multiselect";
import React from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import ExportService from "../../../services/export";
import FacilityStructureLazyService from "../../../services/facilitystructurelazy";

export enum ExportType {
  Space,
  Zone,
  JointSpace,
}

const Export = ({
  submitted,
  setSubmitted,
  setExportDia,
  exportType,
}: {
  submitted: boolean;
  setSubmitted: any;
  setExportDia: any;
  exportType: ExportType;
}) => {
  const { toast } = useToast();
  const [buildings, setBuildings] = React.useState([]);
  const [selectedBuildings, setSelectedBuildings] = React.useState<any>([]);
  const { t } = useTranslation(["common"]);

  React.useEffect(() => {
    FacilityStructureLazyService.findAll()
      .then((res) => {
        setBuildings(res.data.children);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  }, []);

  React.useEffect(() => {
    if (submitted && selectedBuildings.length > 0) {
      if (exportType === ExportType.Space) {
        ExportService.exportSpaces({
          buildingKeys: selectedBuildings.map((item: any) => {
            if (item.key) {
              return item.key;
            }
          }),
        })
          .then(async (res) => {
            let blob = new Blob([res.data]);
            let link = document.createElement("a");
            link.href = window.URL.createObjectURL(blob);
            link.download = "Spaces.xlsx";
            link.click();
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
      } else if (exportType === ExportType.Zone) {
        ExportService.exportZones({
          buildingKeys: selectedBuildings.map((item: any) => {
            if (item.key) {
              return item.key;
            }
          }),
        })
          .then(async (res) => {
            //await DownloadExcel(res.data, "test", "zones-deneme");
            let blob = new Blob([res.data]);
            let link = document.createElement("a");
            link.href = window.URL.createObjectURL(blob);
            link.download = "Zones.xlsx";
            link.click();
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
      } else if (exportType === ExportType.JointSpace) {
        ExportService.exportJointSpaces({
          buildingKeys: selectedBuildings.map((item: any) => {
            if (item.key) {
              return item.key;
            }
          }),
        })
          .then(async (res) => {
            //await DownloadExcel(res.data, "test", "joint-space-deneme");
            let blob = new Blob([res.data]);
            let link = document.createElement("a");
            link.href = window.URL.createObjectURL(blob);
            link.download = "Zones.xlsx";
            link.click();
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
      } else {
        setSubmitted(false);
      }
    }
    setSubmitted(false);
  }, [submitted]);

  return (
    <div id="SelectBuildingsBox">
      <h5 id="SelectBuildingsTitle">{t("Select Buildings")}</h5>
      <MultiSelect
        id="SelectBuildingsMultiSelect"
        style={{ width: "100%" }}
        value={selectedBuildings}
        options={buildings}
        onChange={(e) => setSelectedBuildings(e.value)}
        optionLabel="name"
        placeholder=""
        display="chip"
      />
    </div>
  );
};

export default Export;
