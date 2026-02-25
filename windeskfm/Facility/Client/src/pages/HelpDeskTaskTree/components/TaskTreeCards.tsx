import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { TabView, TabPanel } from "primereact/tabview";
import "../style/style.css";
import { TaskTreeCardsProps } from "./TaskTreeCards.types";
import { LocationBasedSummary } from "./LocationBasedSummary";
import { SLABasedSummary } from "./SLABasedSummary";

/**
 * TaskTreeCards - Container component that manages tab navigation
 * Each tab renders a sub-component that fetches only the data it needs
 * Apollo's cache handles shared data automatically
 */
export function TaskTreeCards({
  totals,
  allOverdueTasks,
  setOpenTaskTab,
  setSelectedTaskData,
  supportTaskTypeTemplate,
  defaultTemplate,
  priorityBodyTemplate,
  formatDate,
  formatTargetEndDate,
  allOnTimeTasks,
  requestedTypeBodyTemplate,
  allOnTimeTasksLoading,
  allOverdueTasksLoading,
  allOverdueTasksTotalRecords,
  allOnTimeTasksTotalRecords,
  lazyParams,
  onPage,
  onSort,
  helpDeskType,
  createdDateFilter,
  setCreatedDateFilter,
  onActiveTabChange,
}: TaskTreeCardsProps) {
  const { t } = useTranslation(["common"]);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const handleTabChange = (e: { index: number }) => {
    setActiveTabIndex(e.index);
    onActiveTabChange?.(e.index);
  };

  // Notify parent of initial tab
  React.useEffect(() => {
    onActiveTabChange?.(activeTabIndex);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <TabView activeIndex={activeTabIndex} onTabChange={handleTabChange}>
        <TabPanel
          header={
            <span>
              <i className="pi pi-map-marker mr-2"></i>
              {t("Location based summary")}
            </span>
          }
        >
          <LocationBasedSummary
            totals={totals}
            allOverdueTasks={allOverdueTasks}
            allOnTimeTasks={allOnTimeTasks}
            allOverdueTasksLoading={allOverdueTasksLoading}
            allOnTimeTasksLoading={allOnTimeTasksLoading}
            allOverdueTasksTotalRecords={allOverdueTasksTotalRecords}
            allOnTimeTasksTotalRecords={allOnTimeTasksTotalRecords}
            lazyParams={lazyParams}
            onPage={onPage}
            onSort={onSort}
            helpDeskType={helpDeskType}
            createdDateFilter={createdDateFilter}
            setCreatedDateFilter={setCreatedDateFilter}
            setOpenTaskTab={setOpenTaskTab}
            setSelectedTaskData={setSelectedTaskData}
            supportTaskTypeTemplate={supportTaskTypeTemplate}
            defaultTemplate={defaultTemplate}
            priorityBodyTemplate={priorityBodyTemplate}
            formatDate={formatDate}
            formatTargetEndDate={formatTargetEndDate}
            requestedTypeBodyTemplate={requestedTypeBodyTemplate}
          />
        </TabPanel>
        <TabPanel
          header={
            <span>
              <i className="pi pi-clock mr-2"></i>
              {t("SLA based summary")}
            </span>
          }
        >
          <SLABasedSummary />
        </TabPanel>
      </TabView>
    </div>
  );
}
