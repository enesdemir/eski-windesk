import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export const TopCardsComponent = () => {
  const { t } = useTranslation(["common"]);

  return (
    <>
      <div className="col-12 sm:col">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-1"
          style={{ padding: "1rem", marginBottom: "10px", cursor: "pointer" }}
          // onClick={() => setShowOnTimeTasksDialog(true)}
        >
          <span className="overview-icon">
            <i className="pi pi-building"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Gelir")}</span>
          <div className="grid overview-detail">
            <div className="col-6">
              <div className="overview-number">456</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Pending")}</div>
            </div>
            <div className="col-6">
              <div className="overview-number">56</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Completed")}</div>
            </div>
          </div>
        </div>
        <div className="grid">
          <div className="col-12 sm:col-6">
            <div className="card bg-blue-300 text-white flex items-start">
              <div className="overview-info flex-1 min-w-0">
                <h5 className="m-0 mb-2 text-xs sm:text-base break-all">2.273.314.233,05</h5>
                <h6 className="m-0 mb-2 text-sm sm:text-base" style={{ minHeight: "2.5rem" }}>
                  {t("Beklenen Gelir")}
                </h6>
                <h1 className="m-0 flex-shrink-0 text-2xl sm:text-3xl text-right">₺</h1>
              </div>
            </div>
          </div>
          <div className="col-12 sm:col-6">
            <div className="card bg-green-300 text-white flex items-start">
              <div className="overview-info flex-1 min-w-0">
                <h5 className="m-0 mb-2 text-xs sm:text-base break-all">1.800.001.450,00</h5>
                <h6 className="m-0 mb-2 text-sm sm:text-base" style={{ minHeight: "2.5rem" }}>
                  {t("Tahsilat")}
                </h6>
                <h1 className="m-0 flex-shrink-0 text-2xl sm:text-3xl text-right">₺</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-12 sm:col">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-2"
          style={{ padding: "1rem", marginBottom: "10px", cursor: "pointer" }}
          // onClick={() => setShowOnTimeTasksDialog(true)}
        >
          <span className="overview-icon">
            <i className="pi pi-building"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Gider")}</span>
          <div className="grid overview-detail">
            <div className="col-6">
              <div className="overview-number">456</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Expenses")}</div>
            </div>
            <div className="col-6">
              <div className="overview-number">56</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Income")}</div>
            </div>
          </div>
        </div>
        <div className="grid">
          <div className="col-12 sm:col-6">
            <div className="card bg-yellow-300 text-white flex items-start">
              <div className="overview-info flex-1 min-w-0">
                <h5 className="m-0 mb-2 text-xs sm:text-base break-all">2.100.000.000,03</h5>
                <h6 className="m-0 mb-2 text-sm sm:text-base" style={{ minHeight: "2.5rem" }}>
                  {t("Planlanan Gider")}
                </h6>
                <h1 className="m-0 flex-shrink-0 text-2xl sm:text-3xl text-right">₺</h1>
              </div>
            </div>
          </div>
          <div className="col-12 sm:col-6">
            <div className="card bg-cyan-300 text-white flex items-start">
              <div className="overview-info flex-1 min-w-0">
                <h5 className="m-0 mb-2 text-xs sm:text-base break-all">1.100.000.000,03</h5>
                <h6 className="m-0 mb-2 text-sm sm:text-base" style={{ minHeight: "2.5rem" }}>
                  {t("Gerçekleşen Gider")}
                </h6>
                <h1 className="m-0 flex-shrink-0 text-2xl sm:text-3xl text-right">₺</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-12 sm:col">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-3"
          style={{ padding: "1rem", marginBottom: "10px", cursor: "pointer" }}
          // onClick={() => setShowOnTimeTasksDialog(true)}
        >
          <span className="overview-icon">
            <i className="pi pi-building"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Müşteriler")}</span>
          <div className="grid overview-detail">
            <div className="col-6">
              <div className="overview-number">456</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Active")}</div>
            </div>
            <div className="col-6">
              <div className="overview-number">56</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Registered")}</div>
            </div>
          </div>
        </div>
        <div className="grid">
          <div className="col-6">
            <div className="card bg-pink-300 text-white flex justify-content-between pt-4">
              <div className="overview-info">
                <h1 className="m-0 text-white mb-4">855</h1>
                <h6 className="m-0 mb-1 text-white">{t("Site Sayısı")}</h6>
              </div>
            </div>
          </div>
          <div className="col-6">
            <div className="card bg-indigo-300 text-white flex justify-content-between pt-4">
              <div className="overview-info">
                <h1 className="m-0 text-white mb-4">25.814</h1>
                <h6 className="m-0 mb-1 text-white">{t("Üye Sayısı")}</h6>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-12 sm:col">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-4"
          style={{ padding: "1rem", marginBottom: "10px", cursor: "pointer" }}
          // onClick={() => setShowOnTimeTasksDialog(true)}
        >
          <span className="overview-icon">
            <i className="pi pi-building"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Aylık İletişim")}</span>
          <div className="grid overview-detail">
            <div className="col-6">
              <div className="overview-number">456</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("New")}</div>
            </div>
            <div className="col-6">
              <div className="overview-number">56</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Responded")}</div>
            </div>
          </div>
        </div>
        <div className="grid">
          <div className="col-6">
            <div className="card bg-teal-300 text-white flex justify-content-between pt-4">
              <div className="overview-info">
                <h1 className="m-0 text-white mb-4">37</h1>
                <h6 className="m-0 mb-1 text-white">{t("Bu Ay Gelen")}</h6>
              </div>
            </div>
          </div>
          <div className="col-6">
            <div className="card bg-orange-300 text-white flex justify-content-between pt-4">
              <div className="overview-info">
                <h1 className="m-0 text-white mb-4">321</h1>
                <h6 className="m-0 mb-1 text-white">{t("Toplam Açık")}</h6>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
