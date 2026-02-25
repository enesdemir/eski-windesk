import React from "react";

import { WorkflowTable } from "./components/WorkflowTable";

interface Params {
  selectedWorkspaceKey: string;
}
export const WorkflowsPage = ({ selectedWorkspaceKey }: Params) => {
  return (
    <div>
      <div>
        <WorkflowTable selectedWorkspaceKey={selectedWorkspaceKey} />
      </div>
    </div>
  );
};
