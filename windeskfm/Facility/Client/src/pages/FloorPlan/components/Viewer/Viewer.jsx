import * as React from "react";
import { useEffect, useState } from "react";
import { loadSmplrJs } from "@smplrspace/smplr-loader";
import { Sidebar } from "primereact/sidebar";
import { IDs } from "../../data";
import PropTypes from "prop-types";

export const Viewer = ({
  rooms = [any],
  selectedRoom,
  handleSetSelectedRoom,
  children,
  mode = "room",
  height = "100%",
  index = 0,
  allOverdueTasksData,
  allTasksData,
  headerTemplateHidden
}) => {
  const spaceRef = React.useRef(null);
  const [viewerReady, setViewerReady] = useState(false);
  const [layers, setLayers] = useState([]);
  const [sideBarShow, setSidebarShow] = useState(false);

 

  // start viewer
  useEffect(() => {
    loadSmplrJs()
      .then((smplr) => {
        spaceRef.current = new smplr.Space({
          ...IDs,
          containerId: "viewer" + index,
        });
        spaceRef.current
          .startViewer({
            preview: false,
            allowModeChange: true,
            onReady: () => setViewerReady(true),
            onError: (error) => console.error("Could not start viewer", error),
          })
          .catch((error) => console.error(error));
      })
      .catch((error) => console.error(error));

    return () => {
      if (spaceRef.current) {
        spaceRef.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (selectedRoom) {
      setSidebarShow(true);
    }
  }, [selectedRoom]);

  useEffect(() => {
    if (!viewerReady) {
      return;
    }
    const roomWithFloor = rooms.filter((r) => r?.space?.id == selectedRoom?.id);
    const levelIndex = roomWithFloor.length > 0 ? roomWithFloor?.[0]?.coordinates?.[0]?.[0]?.levelIndex : null;
    removeDataLayers();
    if (mode === "room") {
      mapRoomData(levelIndex);
    }
    if (mode === "point") {
      mapPointData();
    }
    return () => {
      removeDataLayers();
    };
  }, [viewerReady, rooms, mode]);

  const removeDataLayers = () => {
    layers.forEach((layer) => {
      spaceRef.current.removeDataLayer(layer);
    });
    setLayers([]);
  };

  const mapRoomData = (levelIndex) => {
    spaceRef.current.addDataLayer({
      id: "rooms",
      type: "polygon",
      data: rooms,
      // color: "#3aa655",
      // color: "#ff3f34",
      color: (d) => {
        const isOverdueTask = allOverdueTasksData?.some((task) => task.Space_Id === d.space.id);
        const isTaskExist = allTasksData?.some((task) => task.Space_Id === d.space.id);
    
        if (isOverdueTask) {
          return "#ff3f34";  // Gecikmiş görev için kırmızı
        } else if (isTaskExist) {
          return "#ff3f34"; //TODO diğer görevleri de yönetmeliyiz
          // return "#f1c40f";  // Diğer görevler için sarı (veya istediğiniz başka bir renk)
        } else {
          return "#3aa655";  // Görev olmayanlar için yeşil
        }
      },
      alpha: 0.7,
      height: 2.9,
      tooltip: (d) => d.space.name,
      onClick: (d, e) => {
        setSidebarShow(true);
        handleSetSelectedRoom(d?.space);
      },
    });
    if (levelIndex !== null) {
      spaceRef.current.showUpToLevel(levelIndex);
    }
    setLayers((prev) => [...prev, "rooms"]);
  };

  const mapPointData = () => {
    function calculatePolygonCentroid(polygon) {
      let area = 0;
      let centerX = 0;
      let centerZ = 0;

      const points = polygon;
      const numPoints = points.length;

      const levelIndex = points[0].levelIndex;

      for (let i = 0; i < numPoints; i++) {
        const current = points[i];
        const next = points[(i + 1) % numPoints];

        const crossProduct = current.x * next.z - next.x * current.z;

        area += crossProduct;
        centerX += (current.x + next.x) * crossProduct;
        centerZ += (current.z + next.z) * crossProduct;
      }

      area *= 0.5;
      centerX /= 6 * area;
      centerZ /= 6 * area;

      return { x: centerX, z: centerZ, levelIndex, elevation: 1 };
    }

    // Oda için Shoelace ile merkez bulma
    function calculateRoomCenter(room) {
      const polygon = room.coordinates[0];
      return calculatePolygonCentroid(polygon);
    }

    const pointsData = rooms.map((room) => ({
      ...room,
      position: calculateRoomCenter(room),
    }));

    const mapDiameterToRooms = {};

    for (let i = 0; i < pointsData.length; i++) {
      const room = pointsData[i];
      if (room.taskCount) {
        const diameter = room.taskCount > 12 ? 3 : (room.taskCount * 0.25);
        if (!mapDiameterToRooms[diameter]) {
          mapDiameterToRooms[diameter] = [];
        }
        mapDiameterToRooms[diameter] = [...mapDiameterToRooms[diameter], room];
      }
      else if(room.taskCount === 0) {
        continue;
      }
      else {
        if (!mapDiameterToRooms[0.5]) {
          mapDiameterToRooms[0.5] = [];
        }
        mapDiameterToRooms[0.5] = [...mapDiameterToRooms[0.5], room];
      }
    }

    const diameters = Object.keys(mapDiameterToRooms);

    for (let i = 0; i < diameters.length; i++) {
      const diameter = diameters[i];
      const rooms = mapDiameterToRooms[diameter];
      spaceRef.current.addDataLayer({
        id: `points${i}`,
        type: "point",
        shape: "sphere",
        data: rooms,
        diameter: parseFloat(diameter),
        anchor: "bottom",
        tooltip: (d) => d.taskCount ? `${d.space.name} - ${d.taskCount} tasks` : d.space.name,
        onClick: (d, e) => {
          setSidebarShow(true);
          handleSetSelectedRoom(d?.space);
        },
      });
      setLayers((prev) => [...prev, `points${i}`]);
    }
  };

  return (
    <>
      <div className="smplr-wrapper" style={{ height }}>
        <div id={"viewer" + index} className="smplr-embed" style={{ height: "100%" }}></div>
      </div>

      <Sidebar
        header="Room"
        visible={sideBarShow}
        onHide={() => sideBarShow && setSidebarShow(false)}
        position="right"
        modal={false}
        dismissable={false}
        style={{ width: headerTemplateHidden ? "40%" : "21%" }}
        
      >
        {children}
      </Sidebar>
    </>
  );
};

Viewer.propTypes = {
  rooms: PropTypes.array,
  selectedRoom: PropTypes.object,
  handleSetSelectedRoom: PropTypes.func.isRequired,
  children: PropTypes.node,
  mode: PropTypes.oneOf(["room", "point"]),
  height: PropTypes.string,
  index: PropTypes.number,
};

export default Viewer;
