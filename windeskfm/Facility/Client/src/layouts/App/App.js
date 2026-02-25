import "primeflex/primeflex.css";
import "primeicons/primeicons.css";
import "primereact/resources/primereact.min.css";
import PrimeReact from "primereact/api";
import { Tooltip } from "primereact/tooltip";
import { ConfirmDialog } from "primereact/confirmdialog";
import { classNames } from "primereact/utils";
import React, { useEffect, useRef, useState, useMemo } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { useAppSelector } from "@/app/hook";
import { useAppDispatch } from "@/app/hook";
import { setWorkSpaceTree } from "@/features/workSpaceTreeData/workSpaceTreeDataSlice";
import { useMenuConfig } from "@/menu";
// import menuFile from "@/menu";
import WorkSpaceService from "@/services/workspace";
import AppBreadcrumb from "./AppBreadcrumb";
import AppConfig from "./AppConfig";
import AppRightMenu from "./AppRightMenu";
import AppSearch from "./AppSearch";
import AppTopbar from "./AppTopbar";
import "./App.scss";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { GlobalFloatingButton } from "@/components/GlobalFloatingButton";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { MenuRole } from "../../Enums/User/user.enum";

const App = () => {
  const [menuActive, setMenuActive] = useState(false);
  const [overlayMenuActive, setOverlayMenuActive] = useState(false);
  const [staticMenuDesktopInactive, setStaticMenuDesktopInactive] = useState(false);
  const [staticMenuMobileActive, setStaticMenuMobileActive] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [topbarUserMenuActive, setTopbarUserMenuActive] = useState(false);
  const [topbarNotificationMenuActive, setTopbarNotificationMenuActive] = useState(false);
  const [rightMenuActive, setRightMenuActive] = useState(false);
  const [configActive, setConfigActive] = useState(false);
  const [inputStyle, setInputStyle] = useState("outlined");
  const [ripple, setRipple] = useState(false);
  const [logoColor, setLogoColor] = useState("white");
  const [logoUrl, setLogoUrl] = useState(process.env.PUBLIC_URL + "/assets/layout/images/logo-dark.svg");
  const [menuMode, setMenuMode] = useState(localStorage.getItem("menumode"));
  const [colorScheme, setColorScheme] = useState(localStorage.getItem("colorscheme"));
  const [menuTheme, setMenuTheme] = useState(localStorage.getItem("menutheme"));
  const [componentTheme, setComponentTheme] = useState("pink");

  const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);

  const copyTooltipRef = useRef();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const auth = useAppSelector((state) => state.auth);

  const { items: pinnedWorkSpaceData } = useAppSelector((state) => state.pinnedWorkSpaces);

  const [menuClickYeni, setMenuClickYeni] = useState(false);
  const [isMegaMenuVisible, setIsMegaMenuVisible] = useState(false);

  const { t, i18n } = useTranslation(["common"]);
  const siteEndUserHeader = useFeatureFlag("site_end_user_header");

  const fixNodes = (nodes) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      if (i._type === "Folder") {
        i.icon = "pi pi-fw pi-folder";
      }
      if (i._type === "Project") {
        i.icon = "pi pi-fw pi-file";
      }
    }
  };
  const navigate = useNavigate(); // navigate hook'u

  const { menuFile } = useMenuConfig();
  const userId = auth?.auth?.id;
  const userRealmRoles = auth?.auth?.realmRoles || [];
  const userRoles = useMemo(() => userRealmRoles.concat(auth?.auth?.roles || []), [auth]);

  const finalMenu = useMemo(() => {
    if (!userId) return [];

    function localizeLabel(labelKey) {
      return t(labelKey);
    }

    function filterMenuItems(menuItems, userRoles) {
      return menuItems
        .filter((item) => {
          if (!item.roles) return true;
          return item.roles.some((role) => userRoles.includes(role));
        })
        .map((item) => {
          const newItem = { ...item };

          if (newItem.label) {
            newItem.label = localizeLabel(newItem.label);
          }

          if (newItem.to) {
            newItem.command = () => {
              navigate(newItem.to);
              setIsMegaMenuVisible(false);
              hideOverlayMenu();
            };
          }

          if (newItem.items) {
            if (Array.isArray(newItem.items[0])) {
              newItem.items = newItem.items
                .map((group) => filterMenuItems(group, userRoles))
                .filter((group) => group.length > 0);
            } else {
              newItem.items = filterMenuItems(newItem.items, userRoles);
            }
          }

          return newItem;
        });
    }

    return filterMenuItems(menuFile, userRoles);
  }, [userId, userRoles, t, navigate, i18n.language, menuFile]);

  // const siteEndUserMenu = useMemo(() => {
  //   const attachCommand = (item) => {
  //     const ni = { ...item };
  //     if (ni.to) {
  //       ni.command = () => {
  //         navigate(ni.to);
  //         setIsMegaMenuVisible(false);
  //       };
  //     }
  //     if (ni.items) {
  //       ni.items = Array.isArray(ni.items[0])
  //         ? ni.items.map((g) => g.map(attachCommand))
  //         : ni.items.map(attachCommand);
  //     }
  //     if (ni.label) ni.label = t(ni.label);
  //     return ni;
  //   };

  //   // örnek uç kullanıcı menüsü
  //   const raw = [
  //     { label: "Home", icon: "pi pi-home", to: "/enduser/home" },
  //     { label: "My Reservations", icon: "pi pi-calendar", to: "/enduser/reservations" },
  //     { label: "Announcements", icon: "pi pi-megaphone", to: "/enduser/announcements" },
  //     {
  //       label: "Support",
  //       icon: "pi pi-life-saver",
  //       items: [
  //         { label: "Open Ticket", icon: "pi pi-plus", to: "/enduser/support/new" },
  //         { label: "My Tickets", icon: "pi pi-inbox", to: "/enduser/support" },
  //       ],
  //     },
  //   ];

  //   return raw.map(attachCommand);
  // }, [t, navigate, setIsMegaMenuVisible]);

  // useEffect(() => {

  //   const userId = auth?.auth?.id;
  //   const userRealmRoles = auth?.auth?.realmRoles || [];
  //   const userRoles = userRealmRoles.concat(auth?.auth?.roles || []);

  //   console.log("userRoles", userRoles);

  //   if (userId) {
  //     const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
  //     const filteredMenu = deepClone(menuFile); // Menü datası buraya import edilmiş olmalı

  //     function filterMenuItems(menuItems, userRoles) {
  //       return menuItems
  //         .filter((item) => {
  //           if (!item.roles) return true;
  //           return item.roles.some((role) => userRoles.includes(role));
  //         })
  //         .map((item) => {
  //           const newItem = { ...item };

  //           // 🔁 Eğer 'to' varsa navigate işlemi için command ekle
  //           if (newItem.to) {
  //             newItem.command = () => navigate(newItem.to);
  //           }

  //           if (newItem.items) {
  //             if (Array.isArray(newItem.items[0])) {
  //               newItem.items = newItem.items
  //                 .map((group) => filterMenuItems(group, userRoles))
  //                 .filter((group) => group.length > 0);
  //             } else {
  //               newItem.items = filterMenuItems(newItem.items, userRoles);
  //             }
  //           }

  //           return newItem;
  //         });
  //     }

  //     const finalMenu = filterMenuItems(filteredMenu, userRoles,() => setIsMegaMenuVisible(false));
  //     setMenu(finalMenu);
  //   }
  // }, [auth, pinnedWorkSpaceData, defaultWorkSpace]);

  ///*************************** */

  // useEffect(() => {
  //   let userId = auth.auth.id;

  //   const userRealmRoles = auth?.auth?.realmRoles;
  //   const userRoles = userRealmRoles ? userRealmRoles.concat(auth.auth.roles) : auth.auth.roles;

  //   console.log("userRoles", userRoles);

  //   if (userId) {
  //     let filteredMenu = JSON.parse(JSON.stringify(menuFile));
  //     //menu filtered by user roles
  //     function filterMenuItems(menu, userRoles) {
  //       menu = menu.filter((item) => {
  //         if (item.roles) {
  //           for (let role of item.roles) {
  //             if (userRoles.includes(role)) {
  //               return true;
  //             }
  //           }
  //         }
  //         return false;
  //       });

  //       for (let item of menu) {
  //         if (item.items) {
  //           item.items = filterMenuItems(item.items, userRoles);
  //         }
  //       }

  //       return menu;
  //     }

  //     filteredMenu[0].items = filterMenuItems(filteredMenu[0].items, userRoles);
  //     setMenu(filteredMenu);
  //   }
  // }, [auth, pinnedWorkSpaceData, defaultWorkSpace]);

  useEffect(() => {
    let userId = auth.auth.id;
    if (userId) {
      //It checks the default work space when logged in. If the user has a default workspace, it selects it. Otherwise it doesn't appear in the menu.
      let selectedWorkSpaceId = localStorage.getItem("selectedWorkSpaceId");
      if (selectedWorkSpaceId === null || selectedWorkSpaceId === undefined) {
        WorkSpaceService.getDefaultWorkSpaceOfUser(userId)
          .then((response) => {
            let workSpaceId = response.data.id;
            localStorage.setItem("selectedWorkSpaceId", JSON.stringify(workSpaceId));
            if (workSpaceId !== undefined) {
              WorkSpaceService.getWorkSpaceWithChildren(workSpaceId)
                .then((response) => {
                  let data = response.data.root;
                  fixNodes([data]);
                  dispatch(setWorkSpaceTree(data));
                })
                .catch((err) => {
                  // toast?.current?.show({
                  //   severity: "error",
                  //   summary: "Error",
                  //   detail: err.response
                  //     ? err.response.data.message
                  //     : err.message,
                  //   life: 2000,
                  // });
                });
            }
          })
          .catch((err) => {
            // toast?.current?.show({
            //   severity: "error",
            //   summary: "Error",
            //   detail: err.response ? err.response.data.message : err.message,
            //   life: 2000,
            // });
          });
      } else {
        WorkSpaceService.getWorkSpaceWithChildren(selectedWorkSpaceId)
          .then((response) => {
            let data = response.data.root;
            if (data !== undefined) {
              fixNodes([data]);
              dispatch(setWorkSpaceTree(data));
            }
          })
          .catch((err) => {
            // toast?.current?.show({
            //   severity: "error",
            //   summary: "Error",
            //   detail: err.response ? err.response.data.message : err.message,
            //   life: 2000,
            // });
          });
      }
    }
  }, [auth]);

  if (menuMode === null) {
    setMenuMode("horizontal");
  }

  if (colorScheme === null) {
    setColorScheme("light");
  }

  if (menuTheme === null) {
    setMenuTheme("layout-sidebar-darkgray");
  }

  if (componentTheme === null) {
    setComponentTheme("blue");
  }

  let menuClick = false;
  let searchClick = false;
  let userMenuClick = false;
  let notificationMenuClick = false;
  let rightMenuClick = false;
  let configClick = false;

  const routers = [];

  useEffect(() => {
    copyTooltipRef && copyTooltipRef.current && copyTooltipRef.current.updateTargetEvents();
  }, [location]);

  useEffect(() => {
    if (staticMenuMobileActive) {
      blockBodyScroll();
    } else {
      unblockBodyScroll();
    }
  }, [staticMenuMobileActive]);

  useEffect(() => {
    changeStyleSheetUrl("layout-css", "layout-" + colorScheme + ".css", 1);
    changeStyleSheetUrl("theme-css", "theme-" + colorScheme + ".css", 1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onInputStyleChange = (inputStyle) => {
    setInputStyle(inputStyle);
  };

  const changeMenuTheme = (name, logoColor, componentTheme) => {
    onMenuThemeChange(name);
    changeStyleSheetUrl("theme-css", componentTheme, 2);
    setComponentTheme(componentTheme);
    localStorage.setItem("componenttheme", componentTheme);

    const appLogoLink = document.getElementById("app-logo");
    const appLogoUrl =
      process.env.PUBLIC_URL + `/assets/layout/images/logo-${logoColor === "dark" ? "dark" : "white"}.svg`;
    const horizontalLogoLink = document.getElementById("logo-horizontal");
    const horizontalLogoUrl =
      process.env.PUBLIC_URL + `/assets/layout/images/logo-${logoColor === "dark" ? "dark" : "white"}.svg`;

    if (appLogoLink) {
      appLogoLink.src = appLogoUrl;
    }
    if (horizontalLogoLink) {
      horizontalLogoLink.src = horizontalLogoUrl;
    }
    setLogoColor(logoColor);
  };

  const changeComponentTheme = (theme) => {
    setComponentTheme(theme);
    localStorage.setItem("componenttheme", theme);
    changeStyleSheetUrl("theme-css", theme, 3);
  };

  const changeColorScheme = (e) => {
    setColorScheme(e.value);
    localStorage.setItem("colorscheme", e.value);

    const scheme = e.value;
    changeStyleSheetUrl("layout-css", "layout-" + scheme + ".css", 1);
    changeStyleSheetUrl("theme-css", "theme-" + scheme + ".css", 1);

    changeLogo(scheme);
  };

  const changeStyleSheetUrl = (id, value, from) => {
    const element = document.getElementById(id);
    const urlTokens = element.getAttribute("href").split("/");

    if (from === 1) {
      // which function invoked this function
      urlTokens[urlTokens.length - 1] = value;
    } else if (from === 2) {
      // which function invoked this function
      if (value !== null) {
        urlTokens[urlTokens.length - 2] = value;
      }
    } else if (from === 3) {
      // which function invoked this function
      urlTokens[urlTokens.length - 2] = value;
    }

    const newURL = urlTokens.join("/");

    replaceLink(element, newURL);
  };

  const changeLogo = (scheme) => {
    const appLogoLink = document.getElementById("app-logo");
    const mobileLogoLink = document.getElementById("logo-mobile");
    const invoiceLogoLink = document.getElementById("invoice-logo");
    const footerLogoLink = document.getElementById("footer-logo");
    const horizontalLogoLink = document.getElementById("logo-horizontal");
    setLogoUrl(process.env.PUBLIC_URL + `assets/layout/images/logo-${scheme === "light" ? "dark" : "white"}.svg`);

    if (appLogoLink) {
      appLogoLink.src =
        process.env.PUBLIC_URL + `assets/layout/images/logo-${scheme === "light" ? logoColor : "white"}.svg`;
    }

    if (horizontalLogoLink) {
      horizontalLogoLink.src =
        process.env.PUBLIC_URL + `assets/layout/images/logo-${scheme === "light" ? logoColor : "white"}.svg`;
    }

    if (mobileLogoLink) {
      mobileLogoLink.src = logoUrl;
    }

    if (invoiceLogoLink) {
      invoiceLogoLink.src = logoUrl;
    }

    if (footerLogoLink) {
      footerLogoLink.src = logoUrl;
    }
  };

  const replaceLink = (linkElement, href) => {
    if (isIE()) {
      linkElement.setAttribute("href", href);
    } else {
      const id = linkElement.getAttribute("id");
      const cloneLinkElement = linkElement.cloneNode(true);

      cloneLinkElement.setAttribute("href", href);
      cloneLinkElement.setAttribute("id", id + "-clone");

      linkElement.parentNode.insertBefore(cloneLinkElement, linkElement.nextSibling);

      cloneLinkElement.addEventListener("load", () => {
        linkElement.remove();
        cloneLinkElement.setAttribute("id", id);
      });
    }
  };

  const isIE = () => {
    return /(MSIE|Trident\/|Edge\/)/i.test(window.navigator.userAgent);
  };

  const onRippleChange = (e) => {
    PrimeReact.ripple = e.value;
    setRipple(e.value);
  };

  const onDocumentClick = () => {
    if (!searchClick && searchActive) {
      onSearchHide();
    }

    if (!userMenuClick) {
      setTopbarUserMenuActive(false);
    }

    if (!notificationMenuClick) {
      setTopbarNotificationMenuActive(false);
    }

    if (!rightMenuClick) {
      setRightMenuActive(false);
    }

    if (!menuClick) {
      if (isSlim() || isHorizontal()) {
        setMenuActive(false);
      }

      if (overlayMenuActive || staticMenuMobileActive) {
        hideOverlayMenu();
      }

      unblockBodyScroll();
    }

    if (configActive && !configClick) {
      setConfigActive(false);
    }

    searchClick = false;
    configClick = false;
    userMenuClick = false;
    rightMenuClick = false;
    notificationMenuClick = false;
    menuClick = false;
  };

  const onMenuClick = () => {
    menuClick = true;
  };

  const onMenuButtonClick = (event) => {
    menuClick = true;

    // Only use MegaMenu dropdown on desktop + horizontal mode.
    // On mobile we rely on the overlay/mobile menu behavior.
    if (isDesktop() && isHorizontal()) {
      setIsMegaMenuVisible((prev) => !prev);
      setMenuClickYeni((prev) => !prev);
    } else {
      setIsMegaMenuVisible(false);
      setMenuClickYeni(false);
    }

    setTopbarUserMenuActive(false);
    setTopbarNotificationMenuActive(false);
    setRightMenuActive(false);

    if (isOverlay()) {
      setOverlayMenuActive((prevOverlayMenuActive) => !prevOverlayMenuActive);
    }

    if (isDesktop()) {
      setStaticMenuDesktopInactive((prevStaticMenuDesktopInactive) => !prevStaticMenuDesktopInactive);
    } else {
      setStaticMenuMobileActive((prevStaticMenuMobileActive) => !prevStaticMenuMobileActive);
    }

    event.preventDefault();
  };

  const onMenuitemClick = (event) => {
    if (!event.item.items) {
      hideOverlayMenu();

      if (isSlim() || isHorizontal()) {
        setMenuActive(false);
      }
    }
  };

  const onRootMenuitemClick = () => {
    setMenuActive((prevMenuActive) => !prevMenuActive);
  };

  const onMenuThemeChange = (name) => {
    setMenuTheme("layout-sidebar-" + name);
    localStorage.setItem("menutheme", "layout-sidebar-" + name);
  };

  const onMenuModeChange = (e) => {
    setMenuMode(e.value);
    localStorage.setItem("menumode", e.value);
    if (e.value === "static") {
      setStaticMenuDesktopInactive(false);
    }
  };

  const onTopbarUserMenuButtonClick = (event) => {
    userMenuClick = true;
    setTopbarUserMenuActive((prevTopbarUserMenuActive) => !prevTopbarUserMenuActive);

    hideOverlayMenu();

    event.preventDefault();
  };

  const onTopbarNotificationMenuButtonClick = (event) => {
    notificationMenuClick = true;
    setTopbarNotificationMenuActive((prevTopbarNotificationMenuActive) => !prevTopbarNotificationMenuActive);

    hideOverlayMenu();

    event.preventDefault();
  };

  const toggleSearch = () => {
    setSearchActive((prevSearchActive) => !prevSearchActive);
    searchClick = true;
  };

  const onSearchClick = () => {
    searchClick = true;
  };

  const onSearchHide = () => {
    setSearchActive(false);
    searchClick = false;
  };

  const onRightMenuClick = () => {
    rightMenuClick = true;
  };

  const onRightMenuButtonClick = (event) => {
    rightMenuClick = true;
    setRightMenuActive((prevRightMenuActive) => !prevRightMenuActive);
    hideOverlayMenu();
    event.preventDefault();
  };

  const onConfigClick = () => {
    configClick = true;
  };

  const onConfigButtonClick = () => {
    setConfigActive((prevConfigActive) => !prevConfigActive);
    configClick = true;
  };

  const hideOverlayMenu = () => {
    setOverlayMenuActive(false);
    setStaticMenuMobileActive(false);
    unblockBodyScroll();
  };

  const blockBodyScroll = () => {
    if (document.body.classList) {
      document.body.classList.add("blocked-scroll");
    } else {
      document.body.className += " blocked-scroll";
    }
  };

  const unblockBodyScroll = () => {
    if (document.body.classList) {
      document.body.classList.remove("blocked-scroll");
    } else {
      document.body.className = document.body.className.replace(
        new RegExp("(^|\\b)" + "blocked-scroll".split(" ").join("|") + "(\\b|$)", "gi"),
        " ",
      );
    }
  };

  const isSlim = () => {
    return menuMode === "slim";
  };

  const isHorizontal = () => {
    return menuMode === "horizontal";
  };

  const isOverlay = () => {
    return menuMode === "overlay";
  };

  const isDesktop = () => {
    return window.innerWidth > 1091;
  };

  const containerClassName = classNames(
    "layout-wrapper",
    {
      "layout-overlay": menuMode === "overlay",
      "layout-static": menuMode === "static",
      "layout-slim": menuMode === "slim",
      "layout-horizontal": menuMode === "horizontal",
      "layout-sidebar-dim": colorScheme === "dim",
      "layout-sidebar-dark": colorScheme === "dark",
      "layout-overlay-active": overlayMenuActive,
      "layout-mobile-active": staticMenuMobileActive,
      "layout-static-inactive": staticMenuDesktopInactive && menuMode === "static",
      "p-input-filled": inputStyle === "filled",
      "p-ripple-disabled": !ripple,
    },
    colorScheme === "light" ? menuTheme : "",
  );

  // const topbarMenu = siteEndUserHeader ? siteEndUserMenu : finalMenu;

  const roles = new Set(userRoles ?? []);
  const isEndUser = roles.has(MenuRole.EndUser);
  const isAdmin = roles.has(MenuRole.Admin) || roles.has(MenuRole.SystemAdmin);

  const isRoot = location.pathname === "/";
  const endUserButNotAdmin = isEndUser && !isAdmin;

  // siteEndUserHeader aktifse ve kullanıcı sadece end-user ise breadcrumb gösterme,
  // diğer tüm durumlarda root dışında göster.
  const showBreadcrumb = !isRoot && (!siteEndUserHeader || !endUserButNotAdmin);

  return (
    <div className={containerClassName} data-theme={colorScheme} onClick={onDocumentClick}>
      <ConfirmDialog />
      <Tooltip
        ref={copyTooltipRef}
        target=".block-action-copy"
        position="bottom"
        content="Copied to clipboard"
        event="focus"
      />

      <div className="layout-content-wrapper">
        <AppTopbar
          routers={routers}
          topbarNotificationMenuActive={topbarNotificationMenuActive}
          topbarUserMenuActive={topbarUserMenuActive}
          onMenuButtonClick={onMenuButtonClick}
          onSearchClick={toggleSearch}
          onTopbarNotification={onTopbarNotificationMenuButtonClick}
          onTopbarUserMenu={onTopbarUserMenuButtonClick}
          onRightMenuClick={onRightMenuButtonClick}
          onRightMenuButtonClick={onRightMenuButtonClick}
          menu={auth.auth.auth ? finalMenu : []}
          menuMode={menuMode}
          setMenuMode={setMenuMode}
          menuActive={menuActive}
          staticMenuMobileActive={staticMenuMobileActive}
          onMenuClick={onMenuClick}
          onMenuitemClick={onMenuitemClick}
          onRootMenuitemClick={onRootMenuitemClick}
          onConfigButtonClick={onConfigButtonClick}
          menuClickYeni={menuClickYeni}
          isMegaMenuVisible={isMegaMenuVisible}
          setIsMegaMenuVisible={setIsMegaMenuVisible}
          setMenuClickYeni={setMenuClickYeni}
        ></AppTopbar>

        <div className="layout-content">
          {showBreadcrumb && (
            <div className="layout-breadcrumb viewname" style={{ textTransform: "capitalize" }}>
              <AppBreadcrumb routers={routers} />
            </div>
          )}

          {/* {routers.map((router, index) => {
            if (router.exact) {
              return (
                <Route
                  key={`router${index}`}
                  path={router.path}
                  exact
                  component={router.component}
                  render={router.render}
                />
              );
            }

            return (
              <Route
                key={`router${index}`}
                path={router.path}
                component={router.component}
                render={router.render}
              />
            );
          })} */}
          {auth.auth.auth ? <Outlet /> : null}
        </div>

        {/* <AppFooter /> */}
      </div>

      <AppRightMenu rightMenuActive={rightMenuActive} onRightMenuClick={onRightMenuClick}></AppRightMenu>

      {/* <---  TEMA SEÇENEKLERİ ---> */}
      <AppConfig
        configActive={configActive}
        menuMode={menuMode}
        onMenuModeChange={onMenuModeChange}
        colorScheme={colorScheme}
        changeColorScheme={changeColorScheme}
        menuTheme={menuTheme}
        changeMenuTheme={changeMenuTheme}
        componentTheme={componentTheme}
        changeComponentTheme={changeComponentTheme}
        onConfigClick={onConfigClick}
        onConfigButtonClick={onConfigButtonClick}
        rippleActive={ripple}
        onRippleChange={onRippleChange}
        inputStyle={inputStyle}
        onInputStyleChange={onInputStyleChange}
      ></AppConfig>

      <AppSearch searchActive={searchActive} onSearchClick={onSearchClick} onSearchHide={onSearchHide} />

      <GlobalFloatingButton />
    </div>
  );
};

export default App;
