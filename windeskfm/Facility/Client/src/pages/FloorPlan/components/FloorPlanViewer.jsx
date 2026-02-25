import * as React from "react";
import { useEffect, useState } from "react";
import { loadSmplrJs } from "@smplrspace/smplr-loader";
import env from "@env";
import { Card } from "primereact/card";
import { Sidebar } from "primereact/sidebar";

const IDs = {
  // spaceId: "db9d9643-670c-4b19-99cf-52a1096ed559",
  spaceId: "7ddd1ef6-638a-4e02-8da5-c1e663aade6a",
  clientToken: env.VITE_API_FLOOR_PLAN_CLIENT_TOKEN,
  organizationId: env.VITE_API_FLOOR_PLAN_ORGANIZATION_ID,
  containerId: "viewer",
};

export const FloorPlanViewer = ({ height = "80%", index = 0 }) => {
  const spaceRef = React.useRef();

  const [dialog, setDialog] = useState({
    visible: false,
    mappedRoom: null,
  });
  const [viewerReady, setViewerReady] = useState(false);

  // start viewer
  useEffect(() => {
    // we recommend using the default value 'esm' in your code but stackblitz required 'umd'
    loadSmplrJs()
      .then((smplr) => {
        spaceRef.current = new smplr.Space({ ...IDs, containerId: "viewer" + index });
        spaceRef.current?.startViewer({
          preview: true,
          allowModeChange: true,
          onReady: () => setViewerReady(true),
          onError: (error) => console.error("Could not start viewer", error),
        });
      })
      .catch((error) => console.error(error));
  }, []);

  // show data when viewer ready
  useEffect(() => {
    if (!viewerReady) {
      return;
    }
    mapData();
    return () => {
      spaceRef.current?.removeDataLayer("rooms");
      spaceRef.current?.removeDataLayer("desks");
    };
  }, [viewerReady]);

  const mapData = () => {
    spaceRef.current?.removeDataLayer("rooms");
    spaceRef.current?.removeDataLayer("desks");
    spaceRef.current.addDataLayer({
      id: "rooms",
      type: "polygon",
      data: rooms,
      color: "#3aa655",
      alpha: 0.7,
      height: 2.9,
      tooltip: (d) => d.mappedName,
      onClick: (d, e) => {
        setDialog({
          visible: true,
          mappedRoom: d,
        });
      },
      onHover: (d, e) => {
        console.log("hover", d);
      },
    });
    console.log("desks", desks);
    spaceRef.current?.addDataLayer({
      id: "desks",
      type: "furniture",
      data: desks,
      color: "#3aa655",
      onClick: (d) => {
        setDialog(true);
      },
    });
  };

  // render
  return (
    <>
      <div className="smplr-wrapper" style={{ height }}>
        <div id={"viewer" + index} className="smplr-embed" style={{ height: "100%" }}></div>
      </div>

      <Sidebar header="Room" visible={dialog.visible} onHide={() => setDialog(false)} position="right">
        <RoomDialog mappedRoom={dialog.mappedRoom} />
      </Sidebar>
    </>
  );
};

export const RoomDialog = ({ mappedRoom }) => {
  console.log("mappedRoom", mappedRoom);
  const header = <img alt="Card" src={mappedRoom?.image || ""} />;

  return (
    <Card title={mappedRoom?.mappedName || ""} header={header}>
      <p className="m-0">
        Lorem ipsum dolor sit amet, consectetur adipisicing elit. Inventore sed consequuntur error repudiandae numquam
        deserunt quisquam repellat libero asperiores earum nam nobis, culpa ratione quam perferendis esse, cupiditate
        neque quas!
      </p>
    </Card>
  );
};

export const rooms = [
  {
    id: "bc16d529-4d2b-4db2-b721-3b24599e12a1",
    image: "https://ofisalsancak.com/wp-content/uploads/2019/04/toplanti-odasi-izmir-1B.jpg",
    coordinates: [
      [
        { x: 45.555, z: -35.119, levelIndex: 0 },
        { x: 52.553, z: -35.119, levelIndex: 0 },
        { x: 52.553, z: -29.304, levelIndex: 0 },
        { x: 45.555, z: -29.304, levelIndex: 0 },
        { x: 45.555, z: -35.119, levelIndex: 0 },
      ],
    ],
    sqft: 438.0234346799995,
    mappedName: "Toplantı Odası 9",
  },
  {
    id: "da51ad91-3c78-490f-8ffd-d3abc831267d",
    image: "https://www.ozyegin.edu.tr/sites/default/files/upload/idari-isler/idari-isler-yemekhane.png",
    coordinates: [
      [
        { x: 9.269, z: -30.596, levelIndex: 0 },
        { x: 9.837, z: -30.596, levelIndex: 0 },
        { x: 22.513, z: -30.596, levelIndex: 0 },
        { x: 22.513, z: -24.082, levelIndex: 0 },
        { x: 22.513, z: -19.018, levelIndex: 0 },
        { x: 22.513, z: -17.651, levelIndex: 0 },
        { x: 9.269, z: -17.651, levelIndex: 0 },
        { x: 9.269, z: -30.596, levelIndex: 0 },
      ],
    ],
    sqft: 1845.41869512,
    mappedName: "Teras",
  },
];

export const desks = [];
