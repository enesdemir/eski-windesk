import { SourceModule } from "@/Enums/Common/common.enum";
import { IssueTabLabel, TabType } from "@/Enums/Workorder/workorder.enum";
import { useLocationsQuery } from "@/graphql/queries/facility/getSpacesData.queries.general.hooks";
import { AllOpenIssuesTable } from "@/pages/HelpDesk/components/AllOpenIssuesTable";
import { ApproveIssuesTable } from "@/pages/HelpDesk/components/ApproveIssuesTable";
import { CompletedIssuesTable } from "@/pages/HelpDesk/components/CompletedIssuesTable";
import { MyIssuesTable } from "@/pages/HelpDesk/components/MyIssuesTable";
import { OurIssuesTable } from "@/pages/HelpDesk/components/OurIssuesTable";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

interface FacilityStructureTechnicalRequestsProps {
  spaceId: string; // Facility structure id/key
  nodeType?: string; // Space, Floor, Block, Building
  nodeData?: any; // Node data from SetFacilityStructureDetailLazy
}

const FacilityStructureTechnicalRequests: React.FC<FacilityStructureTechnicalRequestsProps> = ({
  spaceId,
  nodeType,
  nodeData,
}) => {
  const { t } = useTranslation(["common"]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [refetchTableData, setRefetchTableData] = useState(false);
  const [newlyCreatedIssue, setNewlyCreatedIssue] = useState<any>(null);

  // Get space referenceId from GraphQL if nodeType is Space
  const shouldFetchSpace = nodeType === "Space" && spaceId;
  const { data: spaceData, loading: spaceLoading } = useLocationsQuery({
    variables: {
      where: { isDeleted: false, key: spaceId },
      floorOfSpaceWhere2: { isDeleted: false },
      blockOfFloorWhere2: { isDeleted: false },
      buildingOfBlockWhere2: { isDeleted: false },
      buildingOfFloorWhere2: { isDeleted: false },
    },
    skip: !shouldFetchSpace,
    fetchPolicy: "cache-first",
  });

  // Extract space referenceId (id) from GraphQL response
  const spaceReferenceId = useMemo(() => {
    if (nodeType === "Space" && spaceData?.spaces?.[0]?.id) {
      return String(spaceData.spaces[0].id);
    }
    // If nodeData has id, try to use it
    if (nodeData?.id) {
      return String(nodeData.id);
    }
    return undefined;
  }, [nodeType, spaceData, nodeData]);

  // Initialize refresh handler
  const handleRefreshTable = () => {
    setRefetchTableData((prev) => !prev);
  };

  const handleRefreshTaskLists = (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => {
    setRefetchTableData(true);

    const getTabIndex = (tabName: HelpDeskTabType | TabType) => {
      switch (tabName) {
        case HelpDeskTabType.OurIssues:
          return 0;
        case HelpDeskTabType.MyIssues:
          return 1;
        case HelpDeskTabType.AllOpenIssues:
          return 2;
        case HelpDeskTabType.ApproveIssues:
          return 3;
        case HelpDeskTabType.CompletedIssues:
          return 4;
        default:
          return 0;
      }
    };

    if (tabName !== undefined) {
      setActiveIndex(getTabIndex(tabName));
    }
    setNewlyCreatedIssue(createdIssue);
  };

  // Show loading if we're fetching space data
  if (shouldFetchSpace && spaceLoading) {
    return (
      <div style={{ padding: "2rem", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <ProgressSpinner />
      </div>
    );
  }

  // If nodeType is not Space, show message or handle differently
  if (nodeType !== "Space") {
    return (
      <div style={{ padding: "1rem", color: "#6c757d" }}>
        {t("Technical requests are only available for Space nodes.")}
      </div>
    );
  }

  // If spaceReferenceId is not available, show error
  if (!spaceReferenceId) {
    return (
      <div style={{ padding: "1rem", color: "#dc3545" }}>
        {t("Unable to load space information. Please try again.")}
      </div>
    );
  }

  return (
    <div>
      <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Our Issues Title")}>
              {t(IssueTabLabel.OurIssues)}
            </span>
          }
        >
          <OurIssuesTable
            setActiveIndex={setActiveIndex}
            refetchTableData={refetchTableData}
            setRefetchTableData={setRefetchTableData}
            handleRefreshTaskLists={handleRefreshTaskLists}
            sourceModule={SourceModule.TechnicalHelpDesk}
            newlyCreatedIssue={newlyCreatedIssue}
            setNewlyCreatedIssue={setNewlyCreatedIssue}
            onRefresh={handleRefreshTable}
            defaultSpaceFilter={spaceReferenceId ? [spaceReferenceId] : undefined}
          />
        </TabPanel>
        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("My Issues Title")}>
              {t(IssueTabLabel.MyIssues)}
            </span>
          }
        >
          <MyIssuesTable
            setActiveIndex={setActiveIndex}
            refetchTableData={refetchTableData}
            setRefetchTableData={setRefetchTableData}
            newlyCreatedIssue={newlyCreatedIssue}
            setNewlyCreatedIssue={setNewlyCreatedIssue}
            sourceModule={SourceModule.TechnicalHelpDesk}
            handleRefreshTaskLists={handleRefreshTaskLists}
            onRefresh={handleRefreshTable}
            defaultSpaceFilter={spaceReferenceId ? [spaceReferenceId] : undefined}
          />
        </TabPanel>

        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("All Open Issues Title")}>
              {t(IssueTabLabel.AllOpenIssues)}
            </span>
          }
        >
          <AllOpenIssuesTable
            setActiveIndex={setActiveIndex}
            refetchTableData={refetchTableData}
            setRefetchTableData={setRefetchTableData}
            sourceModule={SourceModule.TechnicalHelpDesk}
            onRefresh={handleRefreshTable}
            defaultSpaceFilter={spaceReferenceId ? [spaceReferenceId] : undefined}
          />
        </TabPanel>

        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Pending Issues Title")}>
              {t(IssueTabLabel.ApproveIssues)}
            </span>
          }
        >
          <ApproveIssuesTable
            setActiveIndex={setActiveIndex}
            refetchTableData={refetchTableData}
            setRefetchTableData={setRefetchTableData}
            handleRefreshTaskLists={handleRefreshTaskLists}
            sourceModule={SourceModule.TechnicalHelpDesk}
            onRefresh={handleRefreshTable}
            defaultSpaceFilter={spaceReferenceId ? [spaceReferenceId] : undefined}
          />
        </TabPanel>

        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Completed Issues Title")}>
              {t(IssueTabLabel.CompletedIssues)}
            </span>
          }
        >
          <CompletedIssuesTable
            setActiveIndex={setActiveIndex}
            refetchTableData={refetchTableData}
            setRefetchTableData={setRefetchTableData}
            sourceModule={SourceModule.TechnicalHelpDesk}
            onRefresh={handleRefreshTable}
            defaultSpaceFilter={spaceReferenceId ? [spaceReferenceId] : undefined}
          />
        </TabPanel>
      </TabView>
    </div>
  );
};

export default FacilityStructureTechnicalRequests;
