import { Chart } from "primereact/chart";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export const CommunicationCenterProgressList = () => {
  const { t } = useTranslation(["common"]);

  return (
    <>
      <div className="card" style={{minHeight:"30rem"}}>
        {/* SUPPORT DASHBOARDDAKİ ÖRNEK:
        <div className="card widget-tasks h-full">
          <h4>{t("Trend Topics Today")}</h4>
          {memorizedHelpdeskReportNewReqList.length ? (
            <div>
              {groupedData.map((item: any, index: any) => {
                const percentage = ((item?.value / totalValue) * 100).toFixed(1); // Yüzde hesapla ve 1 ondalık basamakla göster
                return (
                  <div key={index} className={`task task-${index + 1}`}>
                    <div className="task-name">
                      <span>{item?.title}</span> ({item?.value})
                    </div>
                    <ProgressBar
                      className="task-progress"
                      style={{ height: "1rem", fontSize: "12px" }}
                      value={percentage}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <p>{t("There is no data to display")}</p>
            </div>
          )}
        </div> */}
        <div className=" widget-tasks">
          <h4>{t("Communication Center")}</h4>
          <p>En çok iletilen konular</p>
          <div>
            <div className="task task-1">
              <div className="task-name">Asansör Şikayeti</div>
              <div className="task-progress">
                <div></div>
              </div>
            </div>
            <div className="task task-2">
              <div className="task-name">Temizlik Şikayeti</div>
              <div className="task-progress">
                <div></div>
              </div>
            </div>
            <div className="task task-3">
              <div className="task-name">
                <span>4 Rapor</span> revize edilmesi gereken
              </div>
              <div className="task-progress">
                <div></div>
              </div>
            </div>
            <div className="task task-4">
              <div className="task-name">
                <span>6 Soru</span> yanıtlanması gereken
              </div>
              <div className="task-progress">
                <div></div>
              </div>
            </div>
            <div className="task task-5">
              <div className="task-name">
                <span>2 İbraz</span> incelenmesi gereken
              </div>
              <div className="task-progress">
                <div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
