import { Dropdown } from "primereact/dropdown";
import { FileUpload } from "primereact/fileupload";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../hooks/useToast";
import ExportService from "../../services/export";
import FacilityStructureLazyService from "../../services/facilitystructurelazy";

const ImportZone = ({ setImportDia }: { setImportDia: any }) => {
  const { toast } = useToast();
  const [buildings, setBuildings] = useState([]);
  const refUpload = useRef<any>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);
  const { t } = useTranslation(["common"]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    FacilityStructureLazyService.findAll().then((res) => {
      setBuildings(res.data.children);
      setLoading(false);
    });
  }, []);

  const uploadCSV = (e: any) => {
    if (selectedBuilding) {
      setLoading(true);
      const file = e.files[0];

      const formData = new FormData();

      formData.append("file", file);
      formData.append("buildingKey", selectedBuilding.key);
      ExportService.importZones(formData)
        .then((res) => {
          setLoading(false);
          setImportDia(false);

          toast?.current?.show({
            severity: "success",
            summary: "Successful",
            detail: "Zones Imported",
            life: 3000,
          });
        })
        .catch((err) => {
          setLoading(false);
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message, //
            life: 2000,
          });
        });
    } else {
      toast?.current?.show({
        severity: "error",
        summary: "Error",
        detail: t("Please select building"),
        life: 2000,
      });
    }
  };

  return (
    <div id="SelectBuildingsBox">
      <h5 id="SelectBuildingsTitle">{t("Select Buildings")}</h5>
      {loading ? (
        <ProgressSpinner />
      ) : (
        <div>
          <div className="field" id="SetSelectedBuildingBox">
            <Dropdown
              id="SetSelectedBuildingDropdown"
              style={{ width: "100%" }}
              value={selectedBuilding}
              options={buildings}
              onChange={(e) => setSelectedBuilding(e.value)}
              optionLabel="name"
              placeholder=""
              emptyMessage={t("No Data Found")}

            />
          </div>
          <div className="field" id="SelectFileBox">
            <FileUpload
              id="SelectFileUpload"
              name="upfile[]"
              accept="csv/*"
              maxFileSize={10000000}
              chooseLabel="Select File"
              customUpload={true}
              uploadHandler={uploadCSV}
              ref={refUpload}
              disabled={loading}
              invalidFileSizeMessageSummary={""}
              invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportZone;
