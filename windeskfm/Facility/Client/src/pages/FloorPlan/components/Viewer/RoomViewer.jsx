import * as React from "react";
import { useEffect, useState } from "react";
import { loadSmplrJs } from "@smplrspace/smplr-loader";
import { Sidebar } from "primereact/sidebar";
import { IDs } from "../../data";

// interface Params{
//   height: string;
//   index: number;
//   children: React.ReactNode;
//   rooms: any;
//   sideBarShow: boolean;
//   setSidebarShow: React.Dispatch<React.SetStateAction<boolean>>;
//   selectedRoom: any;
//   handleSetSelectedRoom: (room: any) => void;
// }

export const RoomViewer = ({
  height = "80%",
  index = 0,
  children,
  rooms,
  sideBarShow = false,
  setSidebarShow = (bool) => { },
  selectedRoom,
  handleSetSelectedRoom,
}) => {
  const spaceRef = React.useRef();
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
    };
  }, [viewerReady, rooms]);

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
      tooltip: (d) => d.space.name,
      onClick: (d, e) => {
        setSidebarShow(true);
        console.log("d", d);
        handleSetSelectedRoom(d?.space);
      },
      onHover: (d, e) => {
        console.log("hover", d);
      },
    });
  };

  // render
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
        style={{ width: "24%" }}
      >
        {children}
      </Sidebar>
    </>
  );
};
