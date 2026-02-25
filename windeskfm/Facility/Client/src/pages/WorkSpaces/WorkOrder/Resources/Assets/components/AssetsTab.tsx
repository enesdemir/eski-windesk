import { Button } from "primereact/button";
import { Divider } from "primereact/divider";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { SystemTable } from "./SystemTable";
import { TypeTable } from "./TypeTable";

interface Params {
  resourceOwnerId: string;
  resourcesOwner?: string;
  selectedWorkspaceId?: string;
}

export const AssetTable = ({ resourceOwnerId, resourcesOwner, selectedWorkspaceId }: Params) => {
  const { t } = useTranslation(["common"]);
  const [selectedAsset, setSelectedAsset] = useState<any>("Types");

  const actionSelectTemplate = (rowData: any) => {
    return (
      <>
        <Button
          // disabled={newMaterialList.length === 1}
          icon="pi pi-plus"
          className="p-button-rounded p-button-success mr-2"
          onClick={() => {
            // handleAddToTable(rowData)
            console.log("rowData", rowData);
          }}
          title={t("Add")}
        />
      </>
    );
  };

  return (
    <>
      <div className="mb-5">
        <SystemTable
          actionSelectTemplate={actionSelectTemplate}
          isActionBodyTemplatePassive={true}
          selectedAsset={selectedAsset}
          resourceOwnerId={resourceOwnerId}
          resourcesOwner={resourcesOwner}
        />
      </div>

      <Divider />
      <div className="">
        <TypeTable
          actionSelectTemplate={actionSelectTemplate}
          isActionBodyTemplatePassive={true}
          selectedAsset={selectedAsset}
          resourceOwnerId={resourceOwnerId}
          resourcesOwner={resourcesOwner}
          selectedWorkspaceId={selectedWorkspaceId}
        />
      </div>
    </>
  );
};
