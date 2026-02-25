import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import DashboardService from "../../../services/dashboard";

interface Params {
  myTaskData: any;
  ourTaskData: any;
  allPendingTaskData: any;
}

export const TasksDashboard = ({ myTaskData, ourTaskData, allPendingTaskData }: Params) => {
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "ASC",
    orderByColumn: ["updatedAt"],
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  const [dashboardData, setDashboardData] = useState<any>([]);
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    DashboardService.findTaskCounts({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.orderBy,
      orderByColumn: lazyParams.orderByColumn,
    })
      .then((response) => {
        setDashboardData(response.data);
        // setMonthsData(response.data.months)
      })
      .catch((err) => {
        // toast.current?.show({
        //   severity: "error",
        //   summary: t("Error"),
        //   detail: err.response ? err.response.data.message : err.message,
        //   life: 3000,
        // });
      });
  }, []);

  return (
    <div className="grid" style={{ paddingLeft: "1rem" }}>
      <div className="col-4">
        <div className="card grid-nogutter widget-overview-box widget-overview-box-1">
          <span className="overview-icon">
            <i className="pi pi-calendar"></i>
          </span>
          <span className="overview-title"> {t("Work Orders on Me")} </span>
          <div className="grid overview-detail">
            <div className="col-12">
              <div className="overview-number">{dashboardData.assignedToMetotalCount}</div>
              <div className="overview-subtext">{t("In the process")}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-4">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-3"
          style={{ paddingBottom: "2.3rem" }}
        >
          <span className="overview-icon">
            <i className="pi pi-users"></i>
          </span>
          <span className="overview-title">{t("Work Orders in My Group")}</span>
          <div className="grid overview-detail">
            <div className="col-6">
              <div className="overview-number">{dashboardData.openJobsTotalCount}</div>
              <div className="overview-subtext">{t("Open")}</div>
            </div>
            <div className="col-6">
              <div className="overview-number">{dashboardData.ourGroupContinueTasks}</div>
              <div className="overview-subtext">{t("In the process")}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-4">
        <div className="card grid-nogutter widget-overview-box widget-overview-box-4">
          <span className="overview-icon">
            <i className="pi pi-comment"></i>
          </span>
          <span className="overview-title">{t("Awaiting Approval")}</span>
          <div className="grid overview-detail">
            <div className="col-12">
              <div className="overview-number">{dashboardData.waitingApproveCount}</div>
              <div className="overview-subtext">{t("In the process")}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
