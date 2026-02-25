import { RequestTypeTable } from "@/pages/WorkSpaces/WorkOrder/Resources/RequestType_Deprecated/components/RequestTypeTab";
import React from "react";
import { useParams } from "react-router-dom";

export const SiteServices = () => {
  const params = useParams();
  const siteId = params.id || "";

  const resourceOwnerId = siteId;
  const resourcesOwner = "WorkSpace";
  const selectedWorkspaceId = siteId;
  return (
    <RequestTypeTable
      resourceOwnerId={resourceOwnerId}
      resourcesOwner={resourcesOwner}
      selectedWorkspaceId={selectedWorkspaceId}
      titleHidden={true}
    />
  );
};
