import { Chart } from "primereact/chart";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export const RenevueStreamChart = () => {
  const { t } = useTranslation(["common"]);

  const revenueChart = {
    labels: [t("Demand Deposit"), t("Term Deposit"), t("POS Income"), t("Seniority Income")],
    datasets: [
      {
        data: [40, 35, 25, 20],
        backgroundColor: ["#64B5F6", "#7986CB", "#4DB6AC", "#FF8A65"],
      },
    ],
  };
  return (
    <>
      <div className="card" style={{ minHeight: "40rem" }}>
        <h4>{t("Revenue Stream")}</h4>

        {/*<p>Comparison of your revenue sources.</p>*/}
        <div className="revenue-chart-container">
          <div className="flex justify-content-center">
            <Chart
              style={{ position: "relative", width: "50%", paddingTop: "2rem" }}
              type="pie"
              id="revenue-chart"
              data={revenueChart}
            ></Chart>
          </div>
        </div>
      </div>
    </>
  );
};
