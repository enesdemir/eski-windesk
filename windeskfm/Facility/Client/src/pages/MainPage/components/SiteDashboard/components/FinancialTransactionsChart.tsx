import { Chart } from "primereact/chart";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export const FinancialTransactionsChart = () => {
  const { t } = useTranslation(["common"]);
  const [chartData, setChartData] = useState({
    labels: [t("January"), t("February"), t("March"), t("April"), t("May"), t("June"), t("July")],
    datasets: [
      {
        label: t("New"),
        data: [2, 7, 20, 9, 16, 9, 5],
        backgroundColor: "rgba(100, 181, 246, 0.2)",
        borderColor: "#64B5F6",
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
    ],
  });

  const ordersChart = {
    labels: [t("January"), t("February"), t("March"), t("April"), t("May"), t("June"), t("July")],
    datasets: [
      {
        label: t("New"),
        data: [2, 7, 20, 9, 16, 9, 5],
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
        display: true,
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
        },
      },
    },
  };

  const changeDataset = (event: any) => {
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

  const datasets = [
    [2, 7, 20, 9, 16, 9, 5],
    [2, 4, 9, 20, 16, 12, 20],
    [2, 17, 7, 15, 4, 20, 8],
    [2, 2, 20, 4, 17, 16, 20],
  ];


  const onOrderTabClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const index = parseInt(event.currentTarget.getAttribute("data-index") || "0");
    const label = event.currentTarget.getAttribute("data-label") || "";
    const stroke = event.currentTarget.getAttribute("data-stroke") || "#64B5F6";
    const fill = event.currentTarget.getAttribute("data-fill") || "rgba(100, 181, 246, 0.2)";

    setChartData({
        labels: [t("January"), t("February"), t("March"), t("April"), t("May"), t("June"), t("July")],
        datasets: [
        {
          label,
          data: datasets[index],
          backgroundColor: fill,
          borderColor: stroke,
          borderWidth: 3,
          fill: true,
          tension: 0.4,
        },
      ],
    });
  };
  return (
    <>
      <div className="card grid-nogutter orders" style={{minHeight:"40rem"}}>
        <div className="card-header mt-10">
          <h4>{t("Financial Transactions")}</h4>
          {/* <div style={{ textAlign: "right" }}>{t("Today")}</div> */}
          {/* <Menu id="orders-button" popup model={items} ref={menuRef} appendTo={document.body}></Menu>
              <Button
                type="button"
                icon="pi pi-search"
                className="p-button-text p-button-secondary"
                onClick={menuToggle}
                aria-controls="orders-button"
                aria-haspopup="true"
              ></Button> */}
        </div>
        <div className="grid">
          <div className="col-12">
            <div id="order-tabs-container" className="grid order-tabs">
              <div
                className="order-tab order-tab-new col-6 md:col-3"
                onClick={onOrderTabClick}
                data-label="New Orders"
                data-index="0"
                data-stroke="#BBDEFB"
                data-fill="rgba(100, 181, 246, 0.2)"
              >
                <i className="pi pi-plus-circle"></i>
                <span className="order-label">{t("Collection")}</span>
                <i className="stat-detail-icon icon-arrow-right-circle"></i>
                <img src="assets/demo/images/dashboard/graph-new.svg" alt="order" />
              </div>
              <div
                className="order-tab order-tab-completed col-6 md:col-3"
                onClick={onOrderTabClick}
                data-label="Completed Orders"
                data-index="1"
                data-stroke="#C5CAE9"
                data-fill="rgba(121, 134, 203, 0.2)"
              >
                <i className="pi pi-check-circle"></i>
                <span className="order-label">{t("Payment")}</span>
                <i className="stat-detail-icon icon-arrow-right-circle"></i>
                <img src="assets/demo/images/dashboard/graph-completed.svg" alt="order" />
              </div>
              <div
                className="order-tab order-tab-refunded col-6 md:col-3"
                onClick={onOrderTabClick}
                data-label="Refunded Orders"
                data-index="2"
                data-stroke="#B2DFDB"
                data-fill="rgba(224, 242, 241, 0.5)"
              >
                <i className="pi pi-refresh"></i>
                <span className="order-label">{t("Overdue Collection")}</span>
                <i className="stat-detail-icon icon-arrow-right-circle"></i>
                <img src="assets/demo/images/dashboard/graph-refunded.svg" alt="order" />
              </div>
              <div
                className="order-tab order-tab-cancelled col-6 md:col-3"
                onClick={onOrderTabClick}
                data-label="Cancelled Orders"
                data-index="3"
                data-stroke="#B2EBF2"
                data-fill="rgba(224, 247, 250, 0.5)"
              >
                <i className="pi pi-times-circle"></i>
                <span className="order-label">{t("Overdue Payment")}</span>
                <i className="stat-detail-icon icon-arrow-right-circle"></i>
                <img src="assets/demo/images/dashboard/graph-cancelled.svg" alt="order" />
              </div>
            </div>
          </div>
          <div className="col-12">
            <div className="overview-chart">
              <Chart
                type="line"
                data={chartData}
                options={ordersChartOptions}
                id="order-chart"
              ></Chart>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
