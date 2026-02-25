import React from "react";
import { useParams } from "react-router-dom";

import { ResourcesPanel } from "../Resources";

export const WorkorderResourcesPanel = () => {
  const params = useParams();
  const workspaceId = params.id || "";

  return (
    <div>
      <ResourcesPanel
        resourcesOwner="WorkSpace"
        resourceOwnerId={workspaceId}
      />
    </div>
  );
};
