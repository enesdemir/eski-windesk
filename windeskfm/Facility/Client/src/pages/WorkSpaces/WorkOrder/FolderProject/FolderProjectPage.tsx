import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import AdvancedTabView from "../../../../components/AdvancedTabView";
import TaskTree from "../Task/TaskTree";
import { DocumentsTable, FolderGroupsTable, FolderUsersTable } from "../components";
import { FolderResourcesTab } from "./components/FolderResourcesTab";
import { FolderProjectGroupsTable } from "../../FolderProjectGroups/FolderProjectGroupsTable/FolderProjectGroupsTable";

function FolderProjectPage() {
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();

  return (
    <div className="tabview-demo">
      <div className="card">
        <h3>{searchParams.get("name")}</h3>
        <p className="text-400">{searchParams.get("type")}</p>

        <AdvancedTabView
          panels={[
            // {
            //   header: t("Tasks"),
            //   content: TaskTree,
            // },
            {
              header: t("Users"),
              content: FolderUsersTable,
              props: {
                selectedWorkspaceId: searchParams.get("wsId"),
                selectedFolderId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            {
              header: t("Groups"),
              content: FolderProjectGroupsTable,
              props: {
                selectedWorkspaceId: searchParams.get("wsId"),
                selectedFolderProjectId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            {
              header: t("Environment"),
              content: FolderResourcesTab,
              props: {
                selectedType: searchParams.get("type"), // "Folder" or "Project"
                selectedProjectOrFolderId: searchParams.get("id"),
                selectedWorkspaceId: searchParams.get("wsId"),
                folderProjectType: searchParams.get("folderProjectType"), //"Asset" or "Facility"
              },
            },
            {
              header: t("Documents"),
              content: DocumentsTable,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
          ]}
        />
      </div>
    </div>
  );
}

export default FolderProjectPage;
