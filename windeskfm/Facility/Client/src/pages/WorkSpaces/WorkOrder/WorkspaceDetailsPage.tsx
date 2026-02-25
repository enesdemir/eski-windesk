import React from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import FolderProjectTree from "./FolderProject/FolderProjectTree";
import TaskTree from "./Task/TaskTree";
import { WorkspaceGroupsTableOld } from "./components/GroupComponents";
import { WorkspaceUsersTable } from "./components/UserComponents/WorkspaceUsersTable";
import { DocumentsTable } from "./components";
import AdvancedTabView from "../../../components/AdvancedTabView";
import { WorkflowsPage } from "./Workflow/WorkflowsPage";
import { WorkorderResourcesPanel } from "./components/WorkorderResourcesPanel";
import { WorkspaceGroupsTable } from "../WSGroups/WorkspaceGroupsTable/WorkspaceGroupsTable";
import { WSUsersTable } from "../WSUsers/WSUsersTable/WSUsersTable";
import DmnPage from "@/pages/Dmn/DmnPage";


const WorkspaceDetailsPage = React.forwardRef(() => {
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();

  return (
    <div className="tabview-demo">
      <h2 style={{ fontWeight: "lighter" }}>
        <span style={{ fontWeight: "bold" }}>{searchParams.get("name")}</span>
      </h2>
      {/* {searchParams.get("id")} */}

      <div className="card">
        {/* <div className="pt-2 pb-4">
                    <Button onClick={() => setActiveIndex1(0)} className="p-button-text mr-1" label="Activate 1st" />
                    <Button onClick={() => setActiveIndex1(1)} className="p-button-text mr-1" label="Activate 2nd" />
                    <Button onClick={() => setActiveIndex1(2)} className="p-button-text" label="Activate 3rd" />
                </div> */}
        <AdvancedTabView
          panels={[
            // {
            //   header: t("Tasks"),
            //   content: TaskTree,
            // },
            // {
            //   header: t("Users"),
            //   content: WorkspaceUsersTable,
            //   props: {
            //     selectedWorkspaceId: searchParams.get("id"),
            //   },
            // },
            {
              header: t("Users"),
              content: WSUsersTable,
              props: {
                selectedWorkspaceId: searchParams.get("id"),
              },
            },
            // {
            //   header: t("GroupsOld"),
            //   content: WorkspaceGroupsTableOld,
            //   props: {
            //     selectedWorkspaceId: searchParams.get("id"),
            //   },
            // },
            {
              header: t("Groups"),
              content: WorkspaceGroupsTable,
              props: {
                selectedWorkspaceId: searchParams.get("id"),
              },
            },
            {
              header: t("Environment"), //Resources
              content: WorkorderResourcesPanel,
            },
            {
              header: t("Documents"),
              content: DocumentsTable,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            {
              header: t("Folder/Projects"),
              content: FolderProjectTree,
              props: {
                selectedWorkspaceId: searchParams.get("id"),
              },
            },
            {
              header: t("Workflows"),
              content: WorkflowsPage,
              props: {
                selectedWorkspaceId: searchParams.get("id"),
                selectedWorkspaceKey: searchParams.get("wsKey"),
              },
            }, {
              header: t("Decision Policies"),
              content: DmnPage,
              props: {
                selectedWorkspaceId: searchParams.get("id"),
                selectedWorkspaceKey: searchParams.get("wsKey"),
              },
            },
          ]}
        />
      </div>
    </div>
  );
});

export default WorkspaceDetailsPage;
