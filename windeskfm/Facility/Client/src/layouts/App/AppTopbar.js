import {
  NotificationBell,
  NovuProvider,
  PopoverNotificationCenter,
  useNotifications,
  useSocket,
} from "@novu/notification-center";
import axios from "axios";
import i18next from "i18next";
import debounce from "lodash/debounce";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { useResizeListener } from "primereact/hooks";
import { classNames } from "primereact/utils";
import { useEffect, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useLocation } from "react-router-dom";
import useSound from "use-sound";

import { useAppDispatch } from "@/app/hook";
import { useAppSelector } from "@/app/hook";
import { SignumLoading } from "@windesk/windeskui";
import { setDefaultWorkSpaceByRedux } from "@/features/defaultWorkSpace/defaultWorkSpaceSlice";
import { setWorkspaces } from "@/features/WorkspaceListById/worksapceListByIdSlice";
import { setLanguage } from "@/features/language/languageSlice";
import useToast from "@/hooks/useToast";
import keycloak from "@/keycloak";
import UserService from "@/services/users";
import WorkSpaceService from "@/services/workspace";
import notificationSound from "@/sounds/notif-sound.mp3";
import AppBreadcrumb from "./AppBreadcrumb";
import AppMenu from "./AppMenu";
import {
  useWorkSpacesByUserIdQuery,
  useWorkSpacesByUserIdLazyQuery,
} from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import { WorkSpaceSelect } from "./workSpaceSelect";
import UsersListSideBar from "@/components/UsersListSideBar/UsersListSideBar";
import NotificationPanel from "@/components/SignumNotification/NotificationPanel";
import { Customers, CustomerLabels } from "@/Enums/Common/common.enum";
import env from "@env";
import "./appTopBar.css";
import MicroserviceStatusPopup from "@/pages/AppInfo/AppInfo";
import { MegaMenu } from "primereact/megamenu";
import { MenuRole } from "@/Enums/User/user.enum";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { getIfmLogo } from "@/utils/customerLogo";

const AppTopbar = (props) => {
  const [eventData, setEventData] = useState({ width: 0, height: 0 });
  const [visibleLeft, setVisibleLeft] = useState(false);
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const siteEndUserHeader = useFeatureFlag("site_end_user_header");
  const location = useLocation();
  const { i18n, t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [firstLastName, setFirstLastName] = useState();
  const [defaultLoading, setDefaultLoading] = useState(false);
  const userRealmRoles = auth?.auth?.realmRoles || [];
  const userRoles = useMemo(() => userRealmRoles.concat(auth?.auth?.roles || []), [auth]);

  const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);

  const roles = new Set(userRoles ?? []);
  const isEndUser = roles.has(MenuRole.EndUser);
  const isAdmin = roles.has(MenuRole.Admin) || roles.has(MenuRole.SystemAdmin);

  const endUserButNotAdmin = isEndUser && !isAdmin;

  const showSelectWorkspace =  (!siteEndUserHeader || !endUserButNotAdmin);

  const customerCode = env.VITE_API_CUSTOMER_CODE;
  const isIfmCustomer = customerCode === Customers.IFM;
  const { src: ifmLogoSrc, alt: ifmLogoAlt } = getIfmLogo(i18n?.language);
  const topbarLogoStyle = {
    height: 44,
    width: "auto",
    maxWidth: 360,
    objectFit: "contain",
    padding: "6px 12px",
    display: "block",
  };
  const sidebarLogoStyle = {
    height: 34,
    width: "auto",
    maxWidth: 280,
    objectFit: "contain",
    marginTop: 8,
    display: "block",
  };

  const Login = () => {
    keycloak.login();
  };

  const Logout = () => {
    navigate("/");
    keycloak.logout();
    localStorage.removeItem("selectedWorkSpaceId");
  };

  const [bindWindowResizeListener, unbindWindowResizeListener] = useResizeListener({
    listener: (event) => {
      setEventData({
        width: event.currentTarget.innerWidth,
        height: event.currentTarget.innerHeight,
      });
    },
  });

  useEffect(() => {
    if (auth) {
      setFirstLastName(auth.auth.firstName + " " + auth.auth.lastName);
    }
  }, [auth]);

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
    if (localStorage.getItem("i18nextLng")?.length > 2) {
      i18next.changeLanguage("en");
    } else {
      onLanguageChange({ value: localStorage.getItem("i18nextLng") });
    }
  }, []);

  const languages = [
    { name: "EN", code: "en" },
    { name: "TR", code: "tr" },
    { name: "AR", code: "ar" },
  ];

  const filteredLanguages = customerCode === Customers.IFM ? languages.filter((lang) => lang.code !== "ar") : languages;

  const onLanguageChange = (e) => {
    i18n.changeLanguage(e.value);
    dispatch(setLanguage(e.value));
    delete axios.defaults.headers.common["language"];
    axios.defaults.headers.common["language"] = e.value;
  };

  const [
    getWorkspacesByUserId,
    { data: workspacesByUserId, loading: workspacesByUserLoading, error, refetch: workspacesRefetch },
  ] = useWorkSpacesByUserIdLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      workSpacesWhere2: {
        isDeleted: false,
        hasMemberUsersConnection_SOME: {
          node: {
            referenceId: auth.auth.id,
            isDeleted: false,
          },
          edge: {
            isDeleted: false,
          },
        },
      },
    },
  });

  const workspacesList = (res) => {
    if (!res?.workSpaces.length) return [];
    let wsData = res?.workSpaces;
    return wsData;
  };
  const memorizedWorkspacesData = useMemo(() => workspacesList(workspacesByUserId), [workspacesByUserId]);
  // Dispatch the workspace data to the Redux store
  dispatch(setWorkspaces(memorizedWorkspacesData));

  useEffect(() => {
    getWorkspacesByUserId()
      .then((res) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  }, [auth.auth.id]);

  const profileItemClassName = classNames("profile-item", {
    "active-menuitem fadeInDown": props.topbarUserMenuActive,
  });

  const profilePointItemClassName = classNames("profile-point-item", {
    "active-menuitem fadeInDown": props.topbarUserMenuActive,
  });
  const getSubscribe = () => {
    setVisibleLeft(true);
  };

  const onWorkspaceChange = async (e) => {
    setDefaultLoading(true);
    await WorkSpaceService.addDefaultWorkSpace(e.value, auth.auth.id)
      .then((res) => {
        // workspacesRefetch();
        getDefaultWorkSpace();
        dispatch(setDefaultWorkSpaceByRedux(res.data));

        setDefaultLoading(false);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Default Workspace Selected"),
          life: 3000,
        });
      })
      .catch((err) => {
        setDefaultLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    let userId = auth.auth.id;
    if (userId) {
      getDefaultWorkSpace();
    }
  }, [auth.auth.id]);

  const getDefaultWorkSpace = () => {
    WorkSpaceService.getDefaultWorkSpaceOfUser(auth.auth.id)
      .then((res) => {
        dispatch(setDefaultWorkSpaceByRedux(res.data));
      })
      .catch((err) => {
        console.log("ERROR", err);
        // toast?.current?.show({
        //   severity: "error",
        //   summary: t("Error"),
        //   detail: err.response ? err.response.data.message : err.message,
        //   life: 3000,
        // });
      });
  };

  const onConfigButtonClick = (event) => {
    props.onConfigButtonClick(event);
    event.preventDefault();
  };

  // Add useEffect to handle clicks outside menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Get the menu element
      const menuElement = document.querySelector(".megamenu-wrapper");
      const menuButton = document.querySelector(".menu-button");

      // If menu is visible and click is outside menu and menu button
      if (
        props.isMegaMenuVisible &&
        menuElement &&
        !menuElement.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        // Call the menu button click handler to close the menu
        props.onMenuButtonClick(event);
      }
    };

    // Add event listener
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [props.isMegaMenuVisible, props.onMenuButtonClick]);

  return (
    <div className="layout-topbar" style={siteEndUserHeader ? { flexWrap: "nowrap" } : {}}>
      {eventData.width <= 1091 && props.staticMenuMobileActive && (
        <>
          <div className="ifm-mobile-menu-backdrop" onClick={props.onMenuButtonClick} />
          <div
            className={isIfmCustomer ? "ifm-mobile-menu-drawer ifm-mobile-menu-drawer--wide" : "ifm-mobile-menu-drawer"}
            onClick={props.onMenuClick}
          >
            <MegaMenu className="ifm-mobile-megamenu" model={props.menu} orientation="vertical" breakpoint="960px" />
          </div>
        </>
      )}
      <div className="topbar-left" style={{ border: "none !important" }}>
        {eventData.width <= 1091 && (
          <button type="button" className="menu-button p-link" onClick={props.onMenuButtonClick}>
            <i className="pi pi-align-justify"></i>
          </button>
        )}
        <Link to="/">
          {env.VITE_API_CUSTOMER_CODE === Customers.EmlakYonetim ? (
            <img
              src="/images/logos/emlak-logo.png"
              alt="Emlak Yonetim Logo"
              className="horizontal-logo"
              style={topbarLogoStyle}
            />
          ) : env.VITE_API_CUSTOMER_CODE === Customers.IFM ? (
            <img
              src={ifmLogoSrc}
              alt={ifmLogoAlt}
              className="horizontal-logo"
              style={topbarLogoStyle}
            />
          ) : (
            <span className="left-menu-top-text horizontal-logo">
              {env.VITE_API_CUSTOMER_CODE === Customers.AlHakeem
                ? CustomerLabels.ALHAKEEM
                : env.VITE_API_CUSTOMER_CODE === Customers.IFM
                  ? CustomerLabels.IFM
                  : CustomerLabels.WINDESK}
            </span>
          )}
        </Link>
        {showSelectWorkspace && (
          <div className="layout-breadcrumb viewname" style={{ textTransform: "capitalize" }}>
            <AppBreadcrumb routers={props.routers} />
          </div>
        )}
      </div>

      {props.menuMode === "horizontal" && eventData.width > 1091 ? (
        <div>
          <button
            type="button"
            className="menu-button p-link"
            onClick={props.onMenuButtonClick}
            style={{
              background: "transparent",
              marginLeft: "10px",
              transition: "transform 0.3s ease",
            }}
          >
            <i className="pi pi-align-justify" style={{ color: "white" }}></i>
          </button>

          {props.isMegaMenuVisible && (
            <div className={isIfmCustomer ? "megamenu-wrapper megamenu-wrapper--ifm" : "megamenu-wrapper"}>
              <MegaMenu model={props.menu} orientation="vertical" breakpoint="960px" />
            </div>
          )}
        </div>
      ) : null}

      <div className="layout-mask modal-in"></div>
      <div className="topbar-right">
        <ul className="topbar-menu">
          {auth.auth.auth ? (
            <>
              <li className={profileItemClassName} style={{ borderLeft: "none", borderRight: "1px solid #dee2e6" }}>
                <Dropdown
                  value={localStorage.getItem("i18nextLng")}
                  options={filteredLanguages}
                  optionValue="code"
                  optionLabel="name"
                  onChange={onLanguageChange}
                  dropdownIcon="pi pi-globe"
                  emptyMessage={t("No Data Found")}
                >
                  <i class="pi pi-globe"></i>
                </Dropdown>
              </li>
              <li className="notifications-box px-2">
                <NotificationPanel />
              </li>
              {showSelectWorkspace && (
                <li
                  className={profileItemClassName}
                  style={{ borderLeft: "1px solid #dee2e6", borderRight: "1px solid #dee2e6" }}
                >
                  <WorkSpaceSelect
                    memorizedWorkspacesData={memorizedWorkspacesData}
                    defaultWorkSpace={defaultWorkSpace}
                    onWorkspaceChange={onWorkspaceChange}
                    defaultLoading={defaultLoading}
                    setDefaultLoading={setDefaultLoading}
                    workspacesRefetch={workspacesRefetch}
                    t={t}
                  />
                </li>
              )}

              <li className={profilePointItemClassName} style={{ paddingLeft: "1rem" }}>
                <div
                  className={"user-point col-6 justify-content-center p-link"}
                  onClick={props.onTopbarUserMenu}
                  style={{
                    background: "#64748B",
                    border: "1px solid #9FA9B7",
                    color: "white",
                    lineHeight: "2.3rem !important",
                  }}
                >
                  <span>
                    {firstLastName
                      ?.split(" ")
                      .map((name) => name[0])
                      .join("")
                      .toUpperCase()}
                  </span>
                </div>
                <ul className="profile-menu fade-in-up">
                  {/* <li>
                    <button type="button" className="p-link" onClick={() => navigate("personal-info")}>
                      <i className="pi pi-user"></i>
                      <span>{t("User Profile")}</span>
                    </button>
                  </li> */}
                  {/* <li>
                    <button type="button" className="p-link">
                      <i className="pi pi-cog"></i>
                      <span>{t("Settings")}</span>
                    </button>
                  </li> */}
                  {/* <li>
                    <button type="button" className="p-link">
                      <i className="pi pi-calendar"></i>
                      <span>{t("Calendar")}</span>
                    </button>
                  </li> */}
                  {/* <li>
                    <button type="button" className="p-link">
                      <i className="pi pi-inbox"></i>
                      <span>{t("Inbox")}</span>
                    </button>
                  </li> */}
                  {siteEndUserHeader && (
                    <li>
                      <div className="pb-2 pt-2">
                        <span>{firstLastName}</span>
                      </div>
                    </li>
                  )}

                  <li>
                    <button type="button" className="p-link" onClick={onConfigButtonClick}>
                      <i className="pi pi-cog"></i>
                      <span>{t("Theme Options")}</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" className="p-link" onClick={Logout}>
                      <i className="pi pi-power-off"></i>
                      <span>{t("Logout")}</span>
                    </button>
                  </li>
                  {userRoles?.includes(MenuRole.Admin, MenuRole.SystemAdmin) && (
                    <li>
                      <MicroserviceStatusPopup />
                    </li>
                  )}
                </ul>
              </li>
            </>
          ) : (
            <li className="right-sidebar-item">
              <Button label="Login" onClick={Login} />
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default AppTopbar;

function CustomNotificationCenter() {
  const { socket } = useSocket();
  const [play] = useSound(notificationSound);
  const navigate = useNavigate();
  const [unsnCount, setUnsnCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState("");
  const { notifications } = useNotifications();
  const { t } = useTranslation(["common"]);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const auth = useAppSelector((state) => state.auth);
  const { toast } = useToast();
  const { refetch } = useNotifications();

  useEffect(() => {
    if (notifications) {
      const filterNotifications = notifications.filter((item) => {
        return item.read === false;
      });
      setUnreadCount(filterNotifications.length);
    }
  }, [notifications]);

  const notificationDebounce = (data) => {
    play();
  };

  const debouncedNotification = debounce((v) => notificationDebounce(v), 5000);

  useEffect(() => {
    if (socket) {
      socket.on("unseen_count_changed", (data) => {
        setUnsnCount(data.unseenCount);
        if (data.unseenCount > unsnCount) {
          debouncedNotification(data);
        }
      });
      socket.on("unread_count_changed", (data) => {
        setUnreadCount(data.unreadCount);
      });
    }

    return () => {
      if (socket) {
        socket.off("unseen_count_changed");
      }
    };
  }, [socket]);

  const onNotificationClick = () => {
    navigate("/my-work-list");
  };

  const deleteAllNotification = async () => {
    setDeleteLoading(true);
    await UserService.notificationRemoveAll(auth.auth.id)
      .then(async (res) => {
        setDeleteLoading(false);
        refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("All Notifications Deleted"),
          life: 3000,
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const notificationFooter = () => {
    return (
      <div className="grid">
        {deleteLoading ? (
          <div className="text-center w-full">
            <SignumLoading />
            <span style={{ color: "#f74646" }}>
              {t("Deleting All Notifications...")} {t("Please Wait.")}
            </span>
          </div>
        ) : (
          notifications?.length !== 0 && (
            <>
              <div className="col notification-delete text-center">
                <Button className="delete-all-button" onClick={() => deleteAllNotification()}>
                  {t("Delete All")}
                </Button>
              </div>
            </>
          )
        )}
      </div>
    );
  };
  return (
    <PopoverNotificationCenter
      colorScheme={
        (localStorage.getItem("colorscheme") === "light" && "light") ||
        (localStorage.getItem("colorscheme") === "dark" && "dark")
      }
      showUserPreferences={false}
      tabs={[
        { name: t("Unread"), storeId: "read" },
        { name: t("All"), storeId: "allmessages" },
      ]}
      onNotificationClick={onNotificationClick}
      footer={notificationFooter}
    >
      {({ unseenCount }) => {
        return (
          <div className="row" style={{ display: "flex" }}>
            <NotificationBell unseenCount={unseenCount} />
          </div>
        );
      }}
    </PopoverNotificationCenter>
  );
}
