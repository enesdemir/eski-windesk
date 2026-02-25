import { Chart } from "primereact/chart";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export const SitePersonnelDistributionChart = () => {
  const { t } = useTranslation(["common"]);
  const [chartData, setChartData] = useState({});
  const [chartOptions, setChartOptions] = useState({});

  useEffect(() => {
    const documentStyle = getComputedStyle(document.documentElement);
    const data = {
      labels: [
        t("Site Manager"),
        t("Accounting"),
        t("Public Relations"),
        t("Technical"),
        t("Block Attendant"),
        t("Other"),
      ],
      datasets: [
        {
          data: [300, 50, 100, 150, 200, 80],
          backgroundColor: [
            documentStyle.getPropertyValue("--blue-400"),
            documentStyle.getPropertyValue("--yellow-400"),
            documentStyle.getPropertyValue("--pink-400"),
            documentStyle.getPropertyValue("--green-400"),
            documentStyle.getPropertyValue("--orange-400"),
            documentStyle.getPropertyValue("--purple-400"),
          ],
          hoverBackgroundColor: [
            documentStyle.getPropertyValue("--blue-300"),
            documentStyle.getPropertyValue("--yellow-300"),
            documentStyle.getPropertyValue("--pink-300"),
            documentStyle.getPropertyValue("--green-300"),
            documentStyle.getPropertyValue("--orange-300"),
            documentStyle.getPropertyValue("--purple-300"),
          ],
        },
      ],
    };
    const options = {
      cutout: "50%",
    };

    setChartData(data);
    setChartOptions(options);
  }, []);

  return (
    <>
      <div className="card" style={{minHeight:"30rem"}}>
        <h4>{t("Site Personnel Distribution")}</h4>

        <div className="flex justify-content-center">
          <Chart type="doughnut" data={chartData} options={chartOptions} className="w-full md:w-25rem" />
        </div>
      </div>
    </>
  );
};
