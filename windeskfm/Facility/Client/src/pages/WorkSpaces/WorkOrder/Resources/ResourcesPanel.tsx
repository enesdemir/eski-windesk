import { TabPanel, TabView } from "primereact/tabview";
import { useTranslation } from "react-i18next";

import { AssetTable } from "./Assets/components/AssetsTab";
import { StructureTable } from "./Facilities/components/StructureTable";
import { RequestTypeTable } from "./RequestType/components";

interface Params {
  resourcesOwner: string; //resourcesOwner = "WorkSpace" | "Folder" | "Project"
  resourceOwnerId: string;
  selectedWorkspaceId?: string;
  folderProjectType?: string; //folderProjectType = "Asset" | "Facility"
}

export const ResourcesPanel = ({ resourcesOwner, resourceOwnerId, selectedWorkspaceId, folderProjectType }: Params) => {
  const { t } = useTranslation(["common"]);

  if (folderProjectType === "Facility") {
    return (
      <TabView>
        <TabPanel header={t("Facility")} leftIcon="pi pi-building mr-2">
          <StructureTable resourceOwnerId={resourceOwnerId} resourcesOwner={resourcesOwner} />
        </TabPanel>
      </TabView>
    );
  } else if (folderProjectType === "Asset") {
    return (
      <TabView>
        <TabPanel header={t("Assets")} leftIcon="pi pi-briefcase mr-2">
          <AssetTable
            resourceOwnerId={resourceOwnerId}
            resourcesOwner={resourcesOwner}
            selectedWorkspaceId={selectedWorkspaceId}
          />
        </TabPanel>
      </TabView>
    );
  } else if (folderProjectType === "Request Type") {
    return (
      <TabView>
        <TabPanel header={t("Request Type")} leftIcon="pi pi-send mr-2">
          <AssetTable
            resourceOwnerId={resourceOwnerId}
            resourcesOwner={resourcesOwner}
            selectedWorkspaceId={selectedWorkspaceId}
          />
        </TabPanel>
      </TabView>
    );
  } else {
    return (
      <TabView>
        <TabPanel header={t("Facility")} leftIcon="pi pi-building mr-2">
          <StructureTable resourceOwnerId={resourceOwnerId} resourcesOwner={resourcesOwner} />
        </TabPanel>
        <TabPanel header={t("Assets")} leftIcon="pi pi-briefcase mr-2">
          <AssetTable
            resourceOwnerId={resourceOwnerId}
            resourcesOwner={resourcesOwner}
            selectedWorkspaceId={selectedWorkspaceId}
          />
        </TabPanel>
        <TabPanel header={t("Request Type")} leftIcon="pi pi-send mr-2">
          <RequestTypeTable
            resourceOwnerId={resourceOwnerId}
            resourcesOwner={resourcesOwner}
            selectedWorkspaceId={selectedWorkspaceId}
          />
        </TabPanel>
      </TabView>
    );
  }
};
