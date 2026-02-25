import React from "react";
import { useTranslation } from "react-i18next";
import { Panel } from "primereact/panel";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { RoomMapper } from "./components/Mapper/RoomMapper";
import Deneme from "./components/Deneme";

export enum FloorPlanTabs {
  RoomInfo = "RoomInfo",
  Maintenance = "Maintenance",
  SoftServices = "SoftServices",
  AccessControls = "AccessControls",
  none = "none",
}

interface FloorPlanProps {
  selectedSpaceId?: any;
  selectedSpaceName?: any;
  height?: string;
  allOverdueTasksData?: any;
  headerTemplateHidden?: boolean;
}

export const FloorPlan: React.FC<FloorPlanProps> = ({
  selectedSpaceId,
  selectedSpaceName,
  height,
  allOverdueTasksData,
  headerTemplateHidden,
}) => {
  const [visible, setVisible] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<FloorPlanTabs>(FloorPlanTabs.RoomInfo);
  const { t } = useTranslation(["common"]);

  const handleActveTab = (tab: FloorPlanTabs) => {
    setActiveTab(tab);
  };

  const handleReset = () => {
    setActiveTab(FloorPlanTabs.none);
  };

  const headerTemplate = (options: any) => {
    const className = `${options.className}`;

    return (
      <div className={className}>
        {/* NOT: headerTemplateStatus emlak için gönderildi tab'leri görmesin diye */}
        {!headerTemplateHidden ? (
          <>
            <Button
              label={t("Rooms")}
              icon="pi pi-building"
              outlined
              className={activeTab === FloorPlanTabs.RoomInfo ? "text-blue-400" : "text-500 ml-2"}
              onClick={() => handleActveTab(FloorPlanTabs.RoomInfo)}
            />
            <Button
              label={t("Maintenances")}
              icon="pi pi-wrench"
              outlined
              className={"ml-2 " + (activeTab === FloorPlanTabs.Maintenance ? "text-blue-400" : "text-500")}
              onClick={() => handleActveTab(FloorPlanTabs.Maintenance)}
            />
            <Button
              label={t("Soft Services")}
              icon="pi pi-briefcase"
              outlined
              className={"ml-2 " + (activeTab === FloorPlanTabs.SoftServices ? "text-blue-400" : "text-500")}
              onClick={() => handleActveTab(FloorPlanTabs.SoftServices)}
            />
          </>
        ) : null}

        {/* <Button
          label={t("Access Control Points")}
          icon="pi pi-users"
          outlined
          className={"ml-2 " + (activeTab === FloorPlanTabs.AccessControls ? "text-blue-400" : "text-500")}
          onClick={() => handleActveTab(FloorPlanTabs.AccessControls)}
        /> */}

        <button
          className="p-panel-header-icon p-link mr-2"
          style={{ marginLeft: "auto" }}
          onClick={(e) => {
            e.preventDefault();
            setVisible(true);
          }}
        >
          <span className="pi pi-sitemap"></span>
        </button>
      </div>
    );
  };

  return (
    <>
      {!visible && (
        <Panel
          headerTemplate={headerTemplate}
          toggleable
          style={{
            width: "100%",
            height: "100%",
          }}
        >
          <Deneme
            activeTab={activeTab}
            handleReset={handleReset}
            selectedSpaceId={selectedSpaceId}
            selectedSpaceName={selectedSpaceName}
            height={height}
            allOverdueTasksData={allOverdueTasksData}
            headerTemplateHidden={headerTemplateHidden}
          />
        </Panel>
      )}
      <Dialog
        header={t("Floor Plan Mapper")}
        visible={visible}
        style={{ width: "90vw" }}
        onHide={() => setVisible(false)}
        maximizable
      >
        <RoomMapper />
      </Dialog>
    </>
  );
};

export default FloorPlan;
