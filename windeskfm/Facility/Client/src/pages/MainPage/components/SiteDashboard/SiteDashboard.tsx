import React, { useState, useEffect, useRef } from "react";
// import { Dropdown } from "primereact/dropdown";
// import { Menu } from "primereact/menu";
import { useTranslation } from "react-i18next";
// import ProductService from "../../layouts/App/service/ProductService";
// import { ProgressBar } from "primereact/progressbar";
// import { PackagesChart } from "./components/PackagesChart";
import { Card } from "primereact/card";
import { TopCardsComponent } from "./components/TopCardsComponent";
import { FinancialTransactionsChart } from "./components/FinancialTransactionsChart";
import { RenevueStreamChart } from "./components/RenevueStreamChart";
import { SitePersonnelDistributionChart } from "./components/SitePersonnelDistributionChart";
import { CommunicationCenterProgressList } from "./components/CommunicationCenterProgressList";
import { MostComplaints } from "./components/MostComplaints";
import { MonthlySiteActivitySummary } from "./components/MonthlySiteActivitySummary";
// import { RevenueChart } from "./components/RevenueChart";
// import { NewCustomerCard } from "./components/NewCustomerCard";
// import HourHeatmap from "./components/HeatmapChart";
// import { SalesByTypesChart } from "./components/SalesByTypesChart";
// import { ReportDashboardCards } from "./components/ReportDashboardCards";
// import { SalesBySpace } from "./components/SalesBySpace";

const SiteDashboard = () => {
  const orderWeek = [
    { name: "This Week", code: "0" },
    { name: "Last Week", code: "1" },
  ];

  const { t } = useTranslation(["common"]);

  const [products, setProducts] = useState(null);
  const [productsThisWeek, setProductsThisWeek] = useState(null);
  const [productsLastWeek, setProductsLastWeek] = useState(null);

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

  const menuRef = useRef(null);
  const chartRef = useRef(null);

  //   useEffect(() => {
  //     const productService = new ProductService();
  //     productService.getProducts().then((data) => setProducts(data));
  //     productService.getProducts().then((data) => setProductsThisWeek(data));
  //     productService.getProductsMixed().then((data) => setProductsLastWeek(data));
  //   }, []);

  const options = {
    plugins: {
      legend: {
        display: false, //label 'Bugün'ü gizledi'
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const dashboardData: any = [
    {
      name: t("Audit"),
      type: "Site",
      subTitle: t("Number of Audits"),
      quite: 30,
      total: 50,
    },
    {
      name: t("Issue Resolution"),
      type: "Site",
      subTitle: t("Number of Resolutions"),
      quite: 40,
      total: 60,
    },
  ];

  return (
    <div className="layout-dashboard">
      <div className="grid p-3" style={{ margin: "-1rem" }}>
        <div className="col-12 xl:col-12 p-3">
          <div className="grid">
            <TopCardsComponent />

            <div className="col-12">
              <div className="grid">
                <div className="col-6 md:col-6">
                  <FinancialTransactionsChart />
                </div>
                <div className="col-6 md:col-6">
                  <RenevueStreamChart />
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="grid">
                <div className="col-4 md:col-4">
                  <CommunicationCenterProgressList />
                </div>
                <div className="col-4 md:col-4">
                  <SitePersonnelDistributionChart />
                </div>
                <div className="col-4 md:col-4">
                  <div className="grid">
                    {dashboardData.map((item: any, i: any) => (
                      <div className="col-12 md:col-12 lg:col-12" key={i}>
                        <div className="card" style={{ width: "100%", height: "14rem" }}>
                          <div className="flex">
                            <div
                              className="flex align-items-center justify-content-center"
                              style={{
                                width: "2.5rem",
                                height: "2.5rem",
                                borderRadius: "50%",
                                backgroundColor: "#85a1e180",
                              }}
                            >
                              <i className="pi pi-arrow-right text-xl" style={{ color: "white" }}></i>
                            </div>
                            <div className="pl-5">
                              <div className="text-900 font-medium text-xl">{t(`${item?.name}`)}</div>
                              <span className="block text-500 font-medium mb-3">{t(`${item?.type}`)}</span>
                            </div>
                          </div>
                          <span className="text-500"> {item?.subTitle}: </span>
                          <span className="text-green-500 font-medium">
                            {item?.quite} / {item?.total}{" "}
                          </span>

                          {/* <ProgressBar value={item.quite} displayValueTemplate={valueTemplate}></ProgressBar> */}

                          <div className="flex align-items-center mt-5">
                            {Array.from({ length: 10 }, (_, index) => (
                              <div
                                key={index}
                                className={`bar ${index < (item.quite / item.total) * 10 ? "filled" : ""}`}
                                style={{
                                  width: "6%", // Her bir şeridin genişliği
                                  height: "0.5rem", // Şeridin yüksekliği
                                  backgroundColor: index < (item.quite / item.total) * 10 ? "#85A1E1" : "lightgray",
                                  marginRight: "0.2rem",
                                  borderRadius: 5,
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="grid">
                <div className="col-4 md:col-4">
                  <MostComplaints />
                </div>
                <div className="col-8 md:col-8">
                  <MonthlySiteActivitySummary />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(SiteDashboard);
