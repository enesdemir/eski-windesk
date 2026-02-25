import { Button } from "primereact/button";
import { Divider } from "primereact/divider";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { TypeTable } from "./RequestTypeTable";

interface Params {
  resourceOwnerId: string;
  resourcesOwner?: string;
  selectedWorkspaceId?: string;
  titleHidden?: boolean
}

export const RequestTypeTable = ({ resourceOwnerId, resourcesOwner, selectedWorkspaceId, titleHidden }: Params) => {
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
        <TypeTable
          actionSelectTemplate={actionSelectTemplate}
          isActionBodyTemplatePassive={true}
          selectedAsset={selectedAsset}
          resourceOwnerId={resourceOwnerId}
          resourcesOwner={resourcesOwner}
          titleHidden={titleHidden}
        />
      </div>
    </>
  );
};
