import * as React from "react";
import { useEffect, useState } from "react";
import { loadSmplrJs } from "@smplrspace/smplr-loader";
import { v4 as uuidv4 } from "uuid";
import env from "@env";

const IDs = {
  spaceId: "db9d9643-670c-4b19-99cf-52a1096ed559",
  clientToken: env.VITE_API_FLOOR_PLAN_CLIENT_TOKEN,
  organizationId: env.VITE_API_FLOOR_PLAN_ORGANIZATION_ID,
  containerId: "mapper",
};

export const FloorPlanMapper = ({ index = 0 }) => {
  const spaceRef = React.useRef(null);
  const [queryClient, setQueryClient] = useState(null);
  const [furnitureId, setFurnitureId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [selected, setSelected] = useState(null);

  const [viewerReady, setViewerReady] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [furnitures, setFurnitures] = useState([]);
  const [allFurnitures, setAllFurnitures] = useState([]);

  // start viewer
  useEffect(() => {
    // we recommend using the default value 'esm' in your code but stackblitz required 'umd'
    loadSmplrJs()
      .then((smplr) => {
        spaceRef.current = new smplr.Space({ ...IDs, containerId: `mapper-${index}` });
        spaceRef.current?.startViewer({
          preview: false,
          allowModeChange: true,
          onReady: () => {
            setViewerReady(true);
            const client = new smplr.QueryClient({
              spaceId: IDs.spaceId,
              clientToken: IDs.clientToken,
              organizationId: IDs.organizationId,
            });
            setQueryClient(client);
          },
          onError: (error) => console.error("Could not start viewer", error),
        });
      })
      .catch((error) => console.error(error));
  }, []);

  const initMapper = async () => {
    spaceRef.current.enablePickingMode({
      onPick: async ({ coordinates, ...deneme }) => {
        console.log(deneme);
        const room = await queryClient.getRoomAtPoint({
          spaceId: IDs.spaceId,
          point: coordinates,
        });
        if (!room) {
          return;
        }
        const area = queryClient.getPolygonArea({
          polygon: room.room,
          unit: "sqft",
        });

        const newRoom = {
          id: uuidv4(),
          coordinates: room.coordinates,
          sqft: area,
          isMapped: false,
        };

        if (rooms.find((r) => r.coordinates === room.coordinates)) {
          return;
        }
        setSelected({ type: "room", data: newRoom });
      },
    });

    let _furnitures = await queryClient.getAllFurnitureInSpace(IDs.spaceId);
    _furnitures = _furnitures.map((f) => ({ ...f, furnitureId: f.id }));
    console.log(_furnitures);
    setAllFurnitures(_furnitures);
    spaceRef.current?.addDataLayer({
      id: "furnitures",
      type: "furniture",
      data: _furnitures,
      color: (d) => (d.isMapped === undefined ? "white" : d.isMapped ? "#50b268" : "#B1B2B2"),
      onClick: (d) => {
        const newFurniture = {
          ...d,
          furnitureId: d.id,
          isMapped: false,
        };
        setSelected({ type: "furniture", data: newFurniture });
      },
      onHover: () => {},
    });
  };

  useEffect(() => {
    if (!queryClient) {
      return;
    }

    initMapper();

    return () => {
      spaceRef.current.disablePickingMode();
      spaceRef.current?.removeDataLayer("init_furnitures");
    };
  }, [queryClient]);

  // show data when viewer ready
  useEffect(() => {
    if (!viewerReady) {
      return;
    }
    mapData();
    return () => {
      spaceRef.current?.removeDataLayer("rooms");
      spaceRef.current?.removeDataLayer("furnitures");
    };
  }, [viewerReady, rooms, furnitures, selected]);

  const mapData = async () => {
    spaceRef.current?.removeDataLayer("rooms");
    spaceRef.current?.removeDataLayer("furnitures");

    // const connection = await queryClient.checkApiConnection();
    // const space = await queryClient.getSpace(IDs.spaceId);

    let _rooms = rooms;
    let _furnitures = allFurnitures;

    _furnitures = _furnitures.map((f) => {
      const mappedFurniture = furnitures.find((m) => m.id === f.id);
      if (mappedFurniture) {
        return mappedFurniture;
      }
      return f;
    });

    if (selected && selected.type === "room") {
      _rooms = [...rooms, selected.data];
    } else if (selected && selected.type === "furniture") {
      _furnitures = _furnitures.map((f) => (f.id === selected.data.id ? selected.data : f));
    }

    spaceRef.current.addDataLayer({
      id: "rooms",
      type: "polygon",
      data: _rooms,
      // tooltip: (d) => `${d.name} - ${d.available ? 'free' : 'occupied'}`,
      color: (d) => (d.isMapped ? "#3aa655" : "#B1B2B2"),
      alpha: 0.7,
    });

    spaceRef.current?.addDataLayer({
      id: "furnitures",
      type: "furniture",
      data: _furnitures,
      color: (d) => {
        return d.isMapped === undefined ? "white" : d.isMapped ? "#50b268" : "#B1B2B2";
      },
      onClick: (d) => {
        const newFurniture = {
          ...d,
          furnitureId: d.id,
          isMapped: false,
        };
        setSelected({ type: "furniture", data: newFurniture });
      },
      onHover: () => {},
    });

    spaceRef.current?.addDataLayer({
      id: "beacons",
      type: "point",
      shape: "sphere",
      data: [
        {
          id: "Beacon 1",
          range: 2.25,
          position: {
            levelIndex: 1,
            x: 14.45210559557818,
            z: -4.1573452380302545,
            elevation: 3,
          },
        },
        {
          id: "Beacon 2",
          range: 2.25,
          position: {
            levelIndex: 1,
            x: 9.458147707329466,
            z: 0.3986517852996698,
            elevation: 0.95,
          },
        },
      ],
      tooltip: (d) => `${d.id} - range: ${d.range}m`,
      color: "#3a3c3c",
      diameter: 0.25,
      onClick: (d) => {
        alert(`Beacon ${d.id} clicked`);
      },
    });

    spaceRef.current?.addDataLayer({
      id: "beacons-range",
      type: "point",
      shape: "sphere",
      data: [
        {
          id: "Beacon 1",
          range: 2.25,
          position: {
            levelIndex: 1,
            x: 14.45210559557818,
            z: -4.1573452380302545,
            elevation: 3,
          },
        },
      ],
      color: "#727676",
      alpha: 0.3,
      diameter: (d) => d.range * 3,
    });
  };

  const mapRoom = async () => {
    const newRoom = {
      ...selected.data,
      mappedName: roomId,
      isMapped: true,
    };

    setRooms((prev) => [...prev, newRoom]);
    setSelected(null);
    setRoomId("");
  };

  const mapFurniture = async () => {
    const newFurniture = {
      ...selected.data,
      mappedName: furnitureId,
      isMapped: true,
    };

    setFurnitures((prev) => [...prev, newFurniture]);
    setSelected(null);
    setFurnitureId("");
  };

  // render
  const foundFurniture = furnitures.find((f) => f.id === selected?.data.id);

  const foundRoom = rooms.find((r) => r.coordinates === selected?.data.coordinates);
  return (
    <div style={{ display: "flex", height: "75vh" }}>
      <div style={{ width: "75%" }}>
        <div className="smplr-wrapper">
          <div id={`mapper-${index}`} className="smplr-embed"></div>
        </div>

        {selected &&
          selected.type === "room" &&
          (foundRoom ? (
            <div>
              <div>
                <span>Room Id: {foundRoom.id}</span>
              </div>
              <div>
                <span>Mapped Room Name: {foundRoom.mappedName}</span>
              </div>
              <button
                onClick={() => {
                  setRooms((prev) => prev.filter((r) => r.id !== foundRoom.id));
                  setSelected(null);
                }}
              >
                Remove
              </button>
            </div>
          ) : (
            <div>
              <input type="text" placeholder="Name" value={roomId} onChange={(e) => setRoomId(e.target.value)} />
              <button onClick={mapRoom}>Map Room</button>
            </div>
          ))}

        {selected &&
          selected.type === "furniture" &&
          (foundFurniture ? (
            <div>
              <div>
                <span>Furniture Id: {foundFurniture.id}</span>
              </div>
              <div>
                <span>Mapped Furniture Name: {foundFurniture.mappedName}</span>
              </div>
              <button
                onClick={() => {
                  setFurnitures((prev) => prev.filter((f) => f.id !== foundFurniture.id));
                  setSelected(null);
                }}
              >
                Remove
              </button>
            </div>
          ) : (
            <div>
              <input
                type="text"
                placeholder="Name"
                value={furnitureId}
                onChange={(e) => setFurnitureId(e.target.value)}
              />
              <button onClick={mapFurniture}>Map Furniture</button>
            </div>
          ))}
      </div>
      <div style={{ padding: "0 20px", width: "25%" }}>
        <div>
          <h3>Furnitures</h3>
          {furnitures.map((f) => (
            <div key={f.id}>
              <span>{f.mappedName}</span>
              <button
                style={{ marginLeft: "10px" }}
                onClick={() => {
                  setFurnitures((prev) => prev.filter((furniture) => furniture.id !== f.id));
                }}
              >
                x
              </button>
            </div>
          ))}
        </div>
        <div>
          <h3>Rooms</h3>
          {rooms.map((r) => (
            <div key={r.id}>
              <span>{r.mappedName}</span>
              <button
                style={{ marginLeft: "10px" }}
                onClick={() => {
                  setRooms((prev) => prev.filter((room) => room.id !== r.id));
                }}
              >
                x
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={() => {
            const exportedJson = {
              rooms: rooms,
              furnitures: furnitures,
            };

            // download as json
            const element = document.createElement("a");
            const file = new Blob([JSON.stringify(exportedJson)], { type: "application/json" });
            element.href = URL.createObjectURL(file);
            element.download = "exported.json";
            document.body.appendChild(element); // Required for this to work in FireFox
            element.click();
            element.remove();
          }}
        >
          export
        </button>
      </div>
    </div>
  );
};
