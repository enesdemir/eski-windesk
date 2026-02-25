import { embedDashboard } from "@superset-ui/embedded-sdk";
import { Chart } from "primereact/chart";
import { Menu } from "primereact/menu";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import env from "@env";

import { SignumLoading } from "../../components/SignumComponents";
import { SignumSuperset } from "../../components/SignumComponents/SignumSuperset";
import { useGetSupersetTokenQuery } from "../../graphql/queries/user/userGuestToken.hooks";
import useToast from "../../hooks/useToast";
import DashboardService from "../../services/dashboard";
import getSupersetToken from "../../services/users";
import { AnnouncementTable } from "../Announcement/components";


// const revenueChart = {
//   labels: ['Direct', 'Promoted', 'Affiliate'],
//   datasets: [
//     {
//       data: [40, 35, 25],
//       backgroundColor: ['#64B5F6', '#7986CB', '#4DB6AC'],
//     },
//   ],
// };

const Dashboard = () => {
  const { t } = useTranslation(["common"]);
  const orderWeek = [
    { name: "This Week", code: "0" },
    { name: "Last Week", code: "1" },
  ];

  // const [selectedOrderWeek, setSelectedOrderWeek] = useState(orderWeek[0]);
  // const [products, setProducts] = useState(null);
  // const [productsThisWeek, setProductsThisWeek] = useState(null);
  // const [productsLastWeek, setProductsLastWeek] = useState(null);
  const [dashboardData, setDashboardData] = useState([]);
  const [monthsData, setMonthsData] = useState([]);

  const items = [
    {
      label: "Shipments",
      items: [
        { label: "Tracker", icon: "pi pi-compass" },
        { label: "Map", icon: "pi pi-map-marker" },
        { label: "Manage", icon: "pi pi-pencil" },
      ],
    },
  ];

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

  const { toast } = useToast();
  const menuRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    DashboardService.findTaskCounts({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.orderBy,
      orderByColumn: lazyParams.orderByColumn,
    })
      .then((response) => {
        // console.log(response.data, "dataaaaaaaaaaaaaaa");
        setDashboardData(response.data);
        setMonthsData(response.data.months);
      })
      .catch((err) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  }, []);

  const monthsDataArr = Object.values(monthsData);
  // console.log(monthsDataArr, "dashboard data")
  const ordersChart = {
    labels: [
      t("January"),
      t("February"),
      t("March"),
      t("April"),
      t("May"),
      t("June"),
      t("July"),
      t("August"),
      t("September"),
      t("October"),
      t("November"),
      t("December"),
    ],
    datasets: [
      {
        label: t("Work Order"),
        // data: [2, 7, 20, 9, 16, 9, 35, 0, 0, 0, 0, 0, 0],
        data: monthsDataArr,
        backgroundColor: ["rgba(100, 181, 246, 0.2)"],
        borderColor: ["#64B5F6"],
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const ordersChartOptions = {
    maintainAspectRatio: false,
    aspectRatio: 0.8,
    plugins: {
      legend: {
        display: false,
      },
    },
    responsive: true,
    hover: {
      mode: "index",
    },
    scales: {
      y: {
        ticks: {
          min: 0,
          max: 20,
          precision: 0,
        },
      },
    },
  };

  const changeDataset = (event) => {
    const dataSet = [
      [2, 7, 20, 9, 16, 9, 5],
      [2, 4, 9, 20, 16, 12, 20],
      [2, 17, 7, 15, 4, 20, 8],
      [2, 2, 20, 4, 17, 16, 20],
    ];

    ordersChart.datasets[0].data = dataSet[parseInt(event.currentTarget.getAttribute("data-index"))];
    ordersChart.datasets[0].label = event.currentTarget.getAttribute("data-label");
    ordersChart.datasets[0].borderColor = event.currentTarget.getAttribute("data-stroke");
    ordersChart.datasets[0].backgroundColor = event.currentTarget.getAttribute("data-fill");
  };

  // const recentSales = (event) => {
  //   if (event.value.code === "0") {
  //     setProducts(productsThisWeek);
  //   } else {
  //     setProducts(productsLastWeek);
  //   }

  //   setSelectedOrderWeek(event.value);
  // };

  // const menuToggle = (event) => {
  //   menuRef.current.toggle(event);
  // };

  const refreshDataset = (event) => {
    chartRef.current.reinit(event);
  };

  const formatCurrency = (value) => {
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });
  };

  // const onOrderTabClick = (event) => {
  //   changeDataset(event);
  //   refreshDataset(event);
  // };

  // const bodyTemplate = (data, props) => {
  //   return (
  //     <>
  //       <span className="p-column-title">{props.header}</span>
  //       {data[props.field]}
  //     </>
  //   );
  // };

  // const statusBodyTemplate = (data) => {
  //   return (
  //     <>
  //       <span className="p-column-title">Status</span>
  //       <span className={`product-badge status-${data.inventoryStatus.toLowerCase()}`}>{data.inventoryStatus}</span>
  //     </>
  //   );
  // };

  // const priceBodyTemplate = (data) => {
  //   return (
  //     <>
  //       <span className="p-column-title">Price</span>
  //       {formatCurrency(data.price)}
  //     </>
  //   );
  // };

  return (
    <>
      {/* //! ------------------------------------ Iframe container */}
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_LANDING_PAGE}></SignumSuperset>
      {/* //! ------------------------------------ Iframe container */}
    </>
  );
};

export default React.memo(Dashboard);
