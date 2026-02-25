import * as React from "react";
import { useEffect, useState } from "react";
import { loadSmplrJs } from "@smplrspace/smplr-loader";
import { v4 as uuidv4 } from "uuid";
import List from "./components/List";
import { useFloorPlansLazyQuery } from "@/graphql/queries/facility/floorPlan.queries.general.hooks";
import {
  useCreateMappedSpaceMutation,
  useDeleteMappedSpaceMutation,
} from "@/graphql/mutations/facility/floorPlan.muations.hooks";
import { IDs } from "../../data";

export const RoomMapper = ({ index = 0 }) => {
  const spaceRef = React.useRef(null);
  const [queryClient, setQueryClient] = useState(null);
  const [selected, setSelected] = useState(null);
  const [viewerReady, setViewerReady] = useState(false);
  const [rooms, setRooms] = useState([]);

  const [getFloorPlan] = useFloorPlansLazyQuery({
    variables: {
      where: {
        isDeleted: false,
        space: {
          isDeleted: false,
        }
      },
      floorPlansWhere2: {
        planSpaceId: IDs.spaceId,
      },
    },
  });

  const [createMappedSpace] = useCreateMappedSpaceMutation();

  const [deleteMappedSpace] = useDeleteMappedSpaceMutation();

  const addRoom = async (spaceId) => {
    const stringifiedCoordinates = JSON.stringify(selected.data.coordinates);
    createMappedSpace({
      variables: {
        createMappedSpaceInput: {
          coordinates: stringifiedCoordinates,
          spaceId,
          sqft: 1,
          planSpaceId: IDs.spaceId,
        },
      },
    }).then((res) => {
      setSelected(null);
      getRooms();
    });
  };

  const deleteRoom = async (id, callback) => {
    deleteMappedSpace({
      variables: {
        deleteMappedSpaceInput: {
          id,
        },
      },
    }).then((res) => {
      setSelected(null);
      callback();
      getRooms();
    });
  };

  const getRooms = async () => {
    getFloorPlan().then((res) => {
      const _rooms = res.data.floorPlans[0].mappedSpaces.map((room) => {
        let parsedCoordinates = JSON.parse(room.coordinates);
        if(typeof parsedCoordinates === "string") {
          parsedCoordinates = JSON.parse(parsedCoordinates);
        }
        return {
          ...room,
          isMapped: true,
          coordinates: parsedCoordinates,
        };
      });
      setRooms(_rooms);
    });
  };

  useEffect(() => {
    getRooms();
  }, []);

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
      onPick: async ({ coordinates }) => {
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
  };

  useEffect(() => {
    if (!queryClient) {
      return;
    }

    initMapper();

    return () => {
      spaceRef.current.disablePickingMode();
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
    };
  }, [viewerReady, rooms, selected]);

  const mapData = async () => {
    spaceRef.current?.removeDataLayer("rooms");

    // const connection = await queryClient.checkApiConnection();
    // const space = await queryClient.getSpace(IDs.spaceId);

    let _rooms = rooms;

    if (selected && selected.type === "room") {
      _rooms = [...rooms, selected.data];
    }

    spaceRef.current.addDataLayer({
      id: "rooms",
      type: "polygon",
      data: _rooms,
      tooltip: (d) => `${d.space?.name}`,
      color: (d) => (d.isMapped ? "#3aa655" : "#B1B2B2"),
      alpha: 0.7,
    });
  };

  const foundRoom = rooms.find((r) => r.coordinates === selected?.data.coordinates);
  return (
    <div style={{ display: "flex", height: "75vh" }}>
      <div style={{ width: "75%" }}>
        <div className="smplr-wrapper">
          <div id={`mapper-${index}`} className="smplr-embed"></div>
        </div>
      </div>
      <div style={{ padding: "0 20px", width: "25%" }}>
        <div>
          <List showAddDia={selected ? true : false} rooms={rooms} handleAddItem={addRoom} handleDelete={deleteRoom} />
        </div>
      </div>
    </div>
  );
};
