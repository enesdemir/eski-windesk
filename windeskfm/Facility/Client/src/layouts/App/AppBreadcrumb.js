import { BreadCrumb } from "primereact/breadcrumb";
import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

function withRouter(Component) {
  function ComponentWithRouterProp(props) {
    let location = useLocation();
    let navigate = useNavigate();
    let params = useParams();
    return <Component {...props} router={{ location, navigate, params }} />;
  }

  return ComponentWithRouterProp;
}

// Sayfa path'ine göre özel breadcrumb
// navigateTo: tıklanabilir link, null ise tıklanamaz (disabled)
const PATH_BREADCRUMB_OVERRIDES = {
  "/asset-types": [
    { labelKey: "Asset Management", navigateTo: null },
    { labelKey: "asset-definitions", navigateTo: "/asset-definitions" },
    { labelKey: "asset-types", navigateTo: null },
  ],
  "/system-component": [
    { labelKey: "Asset Management", navigateTo: null },
    { labelKey: "asset-definitions", navigateTo: "/asset-definitions" },
    { labelKey: "system-component", navigateTo: null },
  ],
  "/asset-classifications": [
    { labelKey: "Asset Management", navigateTo: null },
    { labelKey: "asset-definitions", navigateTo: "/asset-definitions" },
    { labelKey: "asset-classifications", navigateTo: null },
  ],
};

const AppBreadcrumb = (props) => {
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const pathname = location.pathname;
  const temp = pathname.split("/");
  var paths = pathname.split("/");

  if (searchParams.get("selectedMaintenancePlanningName")) {
    // console.log(paths.pop())
    paths.pop();
    paths.push(searchParams.get("selectedMaintenancePlanningName"));
  }
  if (searchParams.get("name")) {
    // console.log(paths.pop())
    paths.pop();
    paths.push(searchParams.get("name"));
  }

  // var paths = [pathname.split("/"), searchParams.get("selectedMaintenancePlanningName")];
  // console.log(paths, "22222paths");
  paths = paths.filter((item) => item !== "");
  let name = temp[1];
  // let name = pathTitle
  if (props.routers) {
    let currentRouter = props.routers.find((router) => router.path === pathname);
    name = currentRouter ? currentRouter.meta.breadcrumb[0].label : name;
  }

  const navigate = props.router?.navigate;

  let breadcrumbModel;
  const pathOverride = PATH_BREADCRUMB_OVERRIDES[pathname];
  if (pathOverride) {
    breadcrumbModel = pathOverride.map((item) => {
      if (item.navigateTo) {
        return {
          label: t(item.labelKey),
          command: () => navigate && navigate(item.navigateTo),
          disabled: false,
        };
      }
      return {
        label: t(item.labelKey),
        disabled: true,
      };
    });
  } else {
    breadcrumbModel = paths.map((item) => {
      // console.log(item, "item");
      return {
        label: t(`${item}`),
        url: "/" + paths.slice(0, paths.indexOf(item) + 1).join("/"),
        disabled: true,
      };
    });
  }

  const home = {
    icon: "pi pi-home",
    url: "/",
    // label:t("Home Page") /// PRIME REACT GÜNCELLENDİĞİNDE LABEL AÇILACAK ICON KAPANACAK ALT VERSİYONLARDA LABEL KABUL ETMİYOR
  };
  return <BreadCrumb model={breadcrumbModel} home={home} />;
  // return (
  //   <span>
  //     <span>
  //       <Link to={"/"}>Home</Link>
  //     </span>
  //     {paths.map((item, index) => (
  //       <span key={index}>
  //         {" "}
  //         / <Link to={"/" + paths.slice(0, index + 1).join("/")}>{item}</Link>
  //       </span>
  //     ))}
  //   </span>
  // );
};

export default withRouter(AppBreadcrumb);
