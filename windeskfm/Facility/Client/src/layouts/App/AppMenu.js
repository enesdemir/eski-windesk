import { useResizeListener } from "primereact/hooks";
import { Tree } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { createSearchParams, useNavigate } from "react-router-dom";

import { useAppSelector } from "../../app/hook";
import "./AppMenu.scss";
import AppSubmenu from "./AppSubmenu";
import { Customers, CustomerLabels } from "@/Enums/Common/common.enum";

// import { useWorkSpaceByIdQuery } from "../../graphql/queries/workorder/workSpaces.queries.general.hooks";

const AppMenu = (props) => {
  // const [search, setSearch] = React.useState("");
  // const menumode = React.useMemo(
  //   () => {
  //     if(!(localStorage.getItem("menumode") === "static" || localStorage.getItem("menumode") === "overlay")){
  //       setSearch("")
  //     }
  //     return localStorage.getItem("menumode")
  //   },
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  //   [localStorage.getItem("menumode")]
  // );

  const [expandedKeys, setExpandedKeys] = useState({});
  const [selectedWorkSpaceId, setSelectedWorkSpaceId] = useState();
  const [eventData, setEventData] = useState({ width: 0, height: 0 });
  const navigate = useNavigate();
  const menuBackgroundImage = "/images/menu/ifm_dikey_menu.jpg";

  // const {
  //   data: selectedWorkSpaceData,
  //   loading,
  //   error,
  // } = useWorkSpaceByIdQuery({
  //   variables: {
  //     where: {
  //       id: selectedWorkSpaceId,
  //     },
  //   },
  // });

  // const getWorkspaceBySelectedWsId = () => {
  //   return selectedWorkSpaceData?.workSpaces[0];
  // };
  // const workspaceProps = useMemo(() => getWorkspaceBySelectedWsId(), [selectedWorkSpaceData]);

  // console.log(workspaceProps, "workspacePropsworkspaceProps");

  const { items: treeData } = useAppSelector((state) => state.workSpaceTreeData);

  const [bindWindowResizeListener, unbindWindowResizeListener] = useResizeListener({
    listener: (event) => {
      setEventData({
        width: event.currentTarget.innerWidth,
        height: event.currentTarget.innerHeight,
      });
    },
  });

  const auth = useAppSelector((state) => state.auth);
  const userRealmRoles = auth?.auth?.realmRoles;
  const userRoles = userRealmRoles ? userRealmRoles.concat(auth.auth.roles) : auth.auth.roles;

  useEffect(() => {
    setEventData({ width: window.innerWidth, height: window.innerHeight });
  }, []);

  useEffect(() => {
    bindWindowResizeListener();

    return () => {
      unbindWindowResizeListener();
    };
  }, [bindWindowResizeListener, unbindWindowResizeListener]);

  useEffect(() => {
    setExpandedKeys((prev) => ({ ...prev, [treeData.key]: true }));
    setSelectedWorkSpaceId(treeData._id.low);
  }, [treeData]);

  return (
    <>
      {props.menuMode === "horizontal" ? (
        <div className="layout-sidebar" style={{height: "100%"}} onClick={props.onMenuClick}>
          <div>
            <AppSubmenu
              items={props.model}
              menuMode={props.menuMode}
              parentMenuItemActive
              menuActive={props.active}
              mobileMenuActive={props.mobileMenuActive}
              root
              onMenuitemClick={props.onMenuitemClick}
              onRootMenuitemClick={props.onRootMenuitemClick}
            ></AppSubmenu>
          </div>
        </div>
      ) : (
        <div className="layout-sidebar" onClick={props.onMenuClick}>
          <div
            className="grid grid-nogutter"
            style={{
              backgroundImage: `url(${menuBackgroundImage}`,
              // backgroundSize: "cover",
              backgroundSize: "17.14rem 100vh",
            }}
          >
            <div
              className="col"
              style={props.menuMode !== "slim" || eventData.width <= 1091 ? { height: "100vh" } : {}}
            >
              <div className="layout-menu-container">
                <div className="left-menu-top-text-container">
                    <span className="left-menu-top-text">
                      {env.VITE_API_CUSTOMER_CODE === Customers.AlHakeem
                        ? CustomerLabels.ALHAKEEM
                        : env.VITE_API_CUSTOMER_CODE === Customers.IFM
                          ? CustomerLabels.IFM
                          : env.VITE_API_CUSTOMER_CODE === Customers.EmlakYonetim
                            ? CustomerLabels.EMLAKYONETIM
                            : CustomerLabels.WINDESK}
                  </span>
                  {/* <span className="left-menu-top-text">SIGNUM DEMO</span> */}
                </div>
                <div className="left-menu-top-brace-container">
                  <span className="left-menu-top-brace">
                    <img src={"/images/menu/menu_top_brace.svg"} alt="menu-brace" />
                  </span>
                </div>
                <AppSubmenu
                  items={props.model}
                  menuMode={props.menuMode}
                  parentMenuItemActive
                  menuActive={props.active}
                  mobileMenuActive={props.mobileMenuActive}
                  root
                  onMenuitemClick={props.onMenuitemClick}
                  onRootMenuitemClick={props.onRootMenuitemClick}
                ></AppSubmenu>
                {/* BURASI PINNED WS'İ VERİYOR */}
                {/* {props.model.length > 0 && treeData.key !== "" && userRoles?.includes("global_admin") && (
                  <Tree
                    selectionMode="single"
                    value={[treeData]}
                    expandedKeys={expandedKeys}
                    onToggle={(e) => {
                      setExpandedKeys(e.value);
                    }}
                    className={treeData?.children?.length > 0 ? "menuTree" : "menuTreeNoChild"}
                    onSelect={(e) => {
                      navigate({
                        pathname:
                          e.node._type === "WorkSpace"
                            ? `workspaces/${e.node._id.low}`
                            : `folderproject/${e.node._id.low}`,
                        search: createSearchParams({
                          id: e.node._id.low,
                          name: e.node.name,
                          type: e.node._type,
                          wsId: selectedWorkSpaceId,
                          wsKey: e.node.key,
                        }).toString(),
                      });
                    }}
                    nodeTemplate={(data, options) => (
                      <span className="flex align-items-center treetext">
                        {data.label}
                        {data.name}{" "}
                      </span>
                    )}
                  />
                )} */}
                <div className="left-menu-bottom-text-container">
                  {/* <span className="left-menu-bottom-text">&#169; Signum TTE - 2023</span> */}
                </div>
              </div>
            </div>
            {eventData.width > 1091 && (
              <div className="col-fixed flex" style={{ width: "2.15rem", height: "100vh" }}>
                {props.menuMode === "static" && (
                  <div
                    className="menu-close-button"
                    onClick={() => {
                      props.setMenuMode("slim");
                    }}
                  >
                    <img src={"/images/menu/menu_close_icon.svg"} alt="close-icon" />
                  </div>
                )}
                {props.menuMode === "slim" && (
                  <div
                    className="menu-close-button ml-1"
                    onClick={() => {
                      props.setMenuMode("static");
                    }}
                  >
                    <img src={"/images/menu/menu_open_icon.svg"} alt="open-icon" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AppMenu;
