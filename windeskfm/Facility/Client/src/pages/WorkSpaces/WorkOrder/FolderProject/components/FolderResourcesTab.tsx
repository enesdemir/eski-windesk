import { useParams, useSearchParams } from "react-router-dom";
import { ResourcesPanel } from "../../Resources";

export const FolderResourcesTab = () => {
  
  const params = useParams();
  const projectOrFolderId = params.id || "";

  const [searchParams] = useSearchParams();

  const selectedWorkspaceId = searchParams.get("wsId") || "";
  const projectOrFolderType = searchParams.get("type") || "";
  const folderProjectType = searchParams.get("folderProjectType") || "";


  return (
    <ResourcesPanel
      resourcesOwner={projectOrFolderType || "Folder"}
      resourceOwnerId={projectOrFolderId}
      selectedWorkspaceId={selectedWorkspaceId}
      folderProjectType={folderProjectType}
    />
  );
};
