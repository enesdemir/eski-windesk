import { useFloorPlansLazyQuery } from "@/graphql/queries/facility/floorPlan.queries.general.hooks";
import { IDs } from "../data";
import React, { useEffect, useMemo, useState } from "react";
import { RoomViewer } from "./Viewer/RoomViewer";
import { RoomGeneralInfo, RoomMaintenanceInfo, RoomSoftServiceInfo, RoomAccessControlInfo } from "./detailComponents";
import { FloorPlanTabs } from "../FloorPlan";
import useGetSpacesById from "@/hooks/useGetSpaces";
import { useTranslation } from "react-i18next";
import { Viewer } from "./Viewer/Viewer";
import { useLocation } from "react-router-dom";
import { useAnalytical_All_Overdue_TasksQuery } from "@/graphql/queries/hasura/allOverdueTasks.queries.general.hooks";
import { useMaintenanceScopesLazyQuery } from "@/graphql/queries/workorder/maintenanceFuturePlans.general.hooks";
import { useMaintenanceMainsQuery } from "@/graphql/queries/workorder/maintenanceMain.general.hooks";
import { useMaintenanceMainNodesQuery } from "@/graphql/queries/workorder/maintenance.queries.general.hooks";
import toast from "@/context/toast";
import { Toast } from "primereact/toast";
import { useMaintenanceMainNodes2Query } from "@/graphql/queries/workorder/maintenancemain.queries.general.hooks";
import { SiteFloorRoomGeneralInfo } from "@/pages/SitePlan/components/SiteFloorRoomGeneralInfo";

interface Params {
  activeTab: FloorPlanTabs;
  handleReset: () => void;
  selectedSpaceId: any;
  selectedSpaceName: string;
  height?: string;
  allOverdueTasksData: any;
  headerTemplateHidden?: boolean;
}
const Deneme = ({
  activeTab,
  handleReset,
  selectedSpaceId,
  selectedSpaceName,
  height,
  allOverdueTasksData,
  headerTemplateHidden,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [rooms, setRooms] = React.useState<any[]>([]);
  const [maintenanceRooms, setMaintenanceRooms] = React.useState<any[]>([]);
  const [sidebarShow, setSidebarShow] = React.useState(false);
  const location = useLocation();
  const [selectedRoom, setSelectedRoom] = useState<any>();

  const {
    data: maintenancePlanData,
    loading: getMaintenancePlanningLoading,
    error: getMaintenancePlanningError,
    refetch: getMaintenancePlanningRefetch,
  } = useMaintenanceMainNodes2Query({
    variables: {
      maintenanceMainWhere2: {
        isDeleted: false,
      },
    },
    notifyOnNetworkStatusChange: true,
  });

  useEffect(() => {
    if (location) {
      const spaceId = new URLSearchParams(location.search).get("spaceId");
      const spaceName = new URLSearchParams(location.search).get("spaceName");

      if (spaceId) {
        // console.log("spaceId", spaceId);
        setSelectedRoom({ id: spaceId, name: spaceName });
        // focusOnSpace(spaceId); // Örneğin, space'e odaklanma fonksiyonu
        // openDetailDialog(spaceId); // Detay diyalogunu açma fonksiyonu
      }
    }
  }, [location]);

  useEffect(() => {
    if (selectedSpaceId) {
      setSelectedRoom({ id: selectedSpaceId, name: selectedSpaceName });
    }
  }, [selectedSpaceId]);

  const [getFloorPlan] = useFloorPlansLazyQuery({
    variables: {
      where: {
        isDeleted: false,
        space: {
          isDeleted: false,
        },
      },
      floorPlansWhere2: {
        planSpaceId: IDs.spaceId,
      },
    },
  });

  const { detailedData, detailedLoading } = useGetSpacesById(selectedRoom?.id);

  useEffect(() => {
    if (detailedData && detailedData.length > 0) {
      const { space, floor, block, building } = detailedData[0];
      const locationName = [building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" / ");
      // console.log("floor", floor);
      setSelectedRoom({ ...space, locationName: locationName });
    }
  }, [detailedLoading, detailedData]);

  React.useEffect(() => {
    getMaintenancePlanningRefetch();
    getRooms();
  }, []);

  const handleSetSelectedRoom = (room: any) => {
    setSelectedRoom(room);
  };

  // useEffect (()=> {
  //   handleSetSelectedRoom({id:selectedRoom.id, name: selectedRoom.name});
  // }, [selectedRoom])

  const getRooms = async () => {
    await getFloorPlan().then((res: any) => {
      if (res?.data?.floorPlans?.length > 0) {
        const _rooms = res?.data?.floorPlans?.[0]?.mappedSpaces.map((room: any) => {
          let parsedCoordinates = JSON.parse(room.coordinates);
          if (typeof parsedCoordinates === "string") {
            parsedCoordinates = JSON.parse(parsedCoordinates);
          }
          return {
            ...room,
            isMapped: true,
            coordinates: parsedCoordinates,
          };
        });
        // _rooms[0].taskCount = 4
        // _rooms[1].taskCount = 8
        // _rooms[2].taskCount = 12
        setRooms(_rooms);
      }
    });
  };

  const checkHasMaintenance = async () => {
    const maintenanceFacilities =
      maintenancePlanData?.maintenanceMainNodes[0]?.MaintenanceMain.map((item: any) => item?.FacilityStructures)
        .filter((facility: any) => facility.length > 0)
        .flatMap((facility: any) =>
          facility[0]?.willBeAppliedToFacilityStructures?.map((item: any) => item?.facilityStructureOriginal),
        )
        .filter((value: any, index: number, self: any) => self.indexOf(value) === index) || [];

    const maintenanceCountMap = maintenanceFacilities.reduce((acc: any, facility: any) => {
      acc[facility.id] = (acc[facility.id] || 0) + 1;
      return acc;
    }, {});

    setMaintenanceRooms(
      rooms?.map((room: any) => {
        const taskCount = maintenanceCountMap[room.space.id] || 0;
        return {
          ...room,
          taskCount,
        };
      }),
    );
  };

  useEffect(() => {
    activeTab == "Maintenance" ? checkHasMaintenance() : () => {};
  }, [activeTab]);

  const { data: allTasksData } = useAnalytical_All_Overdue_TasksQuery({
    variables: {
      where: {
        SLA_Status: {
          _eq: 0,
        },
        Space_Name: {
          _is_null: false,
        },
      },
    },
  });

  console.log("allTasksData", allTasksData);

  return (
    <Viewer
      mode={activeTab === FloorPlanTabs.Maintenance ? "point" : "room"}
      rooms={activeTab == "Maintenance" ? maintenanceRooms : rooms}
      height={height ? height : "70vh"}
      // sideBarShow={sidebarShow}
      // setSidebarShow={setSidebarShow}
      selectedRoom={selectedRoom}
      handleSetSelectedRoom={handleSetSelectedRoom}
      allOverdueTasksData={allOverdueTasksData}
      allTasksData={allTasksData?.analytical_ASTask_Tree_Table}
      headerTemplateHidden={headerTemplateHidden}
    >
      <div>
        {activeTab === FloorPlanTabs.none ? (
          <div>
            <h1 className="text-3xl font-bold">Floor Plan</h1>
            <p className="text-lg">Click on the rooms to see more details</p>
          </div>
        ) : activeTab === FloorPlanTabs.RoomInfo ? (
          headerTemplateHidden ? <SiteFloorRoomGeneralInfo selectedRoom={selectedRoom} /> : 
          <RoomGeneralInfo selectedRoom={selectedRoom} />
        ) : activeTab === FloorPlanTabs.Maintenance ? (
          <RoomMaintenanceInfo selectedRoom={selectedRoom} />
        ) : activeTab === FloorPlanTabs.SoftServices ? (
          <RoomSoftServiceInfo selectedRoom={selectedRoom} />
        ) : //       : activeTab === FloorPlanTabs.AccessControls ? (
        // <RoomAccessControlInfo />
        // )
        null}

        {/* 
        <RoomGeneralInfo />
        <RoomMaintenanceInfo />
        <RoomSoftServiceInfo />
        <RoomAccessControlInfo /> 
        */}
      </div>
    </Viewer>
  );
};

export default Deneme;
