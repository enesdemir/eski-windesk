import React, { useState, useEffect } from "react";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { Documents } from "@/pages/WorkOrderGraphQL/taskTabs/TaskDetails/Documents";
import { Countdown } from "@/pages/WorkOrderGraphQL/components/SLA/Countdown";
import { SLALine } from "@/pages/WorkOrderGraphQL/components/SLA/SLALine";
import { TaskHistory } from "@/pages/WorkOrderGraphQL/components/TaskHistory/TaskHistory";
import { Notes } from "@/pages/WorkOrderGraphQL/taskTabs/TaskDetails/Notes";
import { Fieldset } from "primereact/fieldset";
import { Splitter, SplitterPanel } from "primereact/splitter";
import { useTranslation } from "react-i18next";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import moment from "moment";

interface Params {
  openTaskTab: boolean;
  setOpenTaskTab: any;
  setSelectedTaskData: any;
  userPhoto: string;
  memorizedUserData: any;
  memorizedTaskDetailData: any;
  memorizedSubSlaData: any;
  showSla: any;
  subSlaLoading: boolean;
  taskHistoryData: any;
  taskHistoryLoading: boolean;
  loading: boolean;
  setUserPhoto: any;
  delDia?: any;
  setDelDia?: any;
  handleDeleteNodeFromTask?: any;
}

export function TaskDetailSplitterPanel({
  openTaskTab,
  setOpenTaskTab,
  setSelectedTaskData,
  userPhoto,
  memorizedUserData,
  memorizedTaskDetailData,
  memorizedSubSlaData,
  showSla,
  subSlaLoading,
  taskHistoryData,
  taskHistoryLoading,
  loading,
  setUserPhoto,
  delDia,
  setDelDia,
  handleDeleteNodeFromTask,
}: Params) {
  const { t } = useTranslation(["common"]);

  const [formattedDate, setFormattedDate] = useState<string | null>(null);

  useEffect(() => {
    if (memorizedTaskDetailData?.hasuraTaskTargetEndDate) {
      formatDate();
    }
  }, [memorizedTaskDetailData?.hasuraTaskTargetEndDate]);

  const formatDate = () => {
    const date = memorizedTaskDetailData.hasuraTaskTargetEndDate;
    const convertDate = convertToLocalDateTimeFromUTC(date, memorizedTaskDetailData?.hasuraTaskTimeZone);
    const parsedDate = moment(convertDate, "YYYY-MM-DD HH:mm:ss");
    const formattedConvertedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");
    setFormattedDate(formattedConvertedDate);
  };

  return (
    <SignumSlidingDialog
      show={openTaskTab}
      setShow={setOpenTaskTab}
      modal={false}
      dialogStyle={{ width: "70%" }}
      onHide={() => {
        setSelectedTaskData(null);
        setUserPhoto("");
      }}
    >
      <Splitter style={{ height: "100%" }}>
        <SplitterPanel className="flex p-3" size={25}>
          <div className="row " style={{ width: "100%" }}>
            <div className="col-12 lg:col-2" style={{ width: "100%", textAlign: "center" }}>
              <div className="grid formgrid p-fluid image-upload-wrapper" id="ClientComponentFormNameBox">
                <div className="field col-12 sm:col-12 md:col-6 lg:col-6 image-upload-container">
                  {userPhoto && <img src={userPhoto} alt="Profil" className="uploaded-image" />}
                </div>
              </div>
              <p>
                {memorizedUserData?.users?.[0]?.parentOfUsers?.[0]?.firstName}{" "}
                {memorizedUserData?.users?.[0]?.parentOfUsers?.[0]?.lastName}
              </p>
            </div>
            <div className="col">
              <div
                className="card flex flex-column justify-content-between bg-no-repeat bg-cover border-round-2xl shadow-none relative p-4 overflow-hidden"
                style={{
                  backgroundImage: "url('/assets/demo/images/card-1-bg.svg')",
                  maxHeight: "300px",
                }}
              >
                <div className="flex w-full align-items-center">
                  {/* <img src="/assets/demo/images/card-1-bg.svg" alt="mastercard" className="w-4rem mr-2" /> */}
                  <span>
                    {memorizedTaskDetailData?.hasuraPriority === "Acil - Kritik Durum"
                      ? "🔴"
                      : memorizedTaskDetailData?.hasuraPriority === "Orta"
                        ? "🟡"
                        : memorizedTaskDetailData?.hasuraPriority === "Düşük"
                          ? "🟢"
                          : memorizedTaskDetailData?.hasuraPriority === "Belirsiz Öncelik"
                            ? "🔵"
                            : ""}
                  </span>
                  <span className="text-2xl font-semibold white-space-nowrap">{memorizedTaskDetailData?.taskCode}</span>
                </div>
                {memorizedTaskDetailData?.hasuraTaskTargetEndDate && (
                  <div className="row pt-3 pb-2">
                    <div className="font-bold white-space-nowrap">{t("Target End Date")}</div>
                    <div className="font-semibold white-space-nowrap">{formattedDate}</div>
                  </div>
                )}

                <div
                  className="row mb-3 mt-2"
                  style={{
                    overflowY: "auto",
                    maxHeight: "200px",
                    scrollbarWidth: "thin",
                    scrollbarColor: "rgba(155, 155, 155, 0.5) transparent",
                    msOverflowStyle: "none",
                  }}
                >
                  <style>
                    {`
                    .row::-webkit-scrollbar {
                      width: 6px;
                    }
                    .row::-webkit-scrollbar-track {
                      background: transparent;
                    }
                    .row::-webkit-scrollbar-thumb {
                      background-color: rgba(155, 155, 155, 0.5);
                      border-radius: 20px;
                      border: transparent;
                    }
                  `}
                  </style>
                  <span className="font-bold">{t("Description")}</span>
                  <div>{memorizedTaskDetailData?.description}</div>
                </div>
                <span
                  className="h-3rem w-8 absolute bottom-0 left-0"
                  // style="border-bottom-left-radius: 1rem; background-color: rgb(77, 182, 172);"
                ></span>
                <span
                  className="h-3rem w-4 absolute bottom-0 left-0"
                  // style="border-bottom-right-radius: 1rem; background-color: rgba(77, 182, 172, 0.3);"
                ></span>
              </div>
            </div>
          </div>
        </SplitterPanel>

        <SplitterPanel className="flex justify-content-center" size={75}>
          <div className="row" style={{ width: "100%" }}>
            <div className="p-3">
              <Fieldset legend={t("Service Level")} toggleable>
                <div className="m-0">
                  {memorizedSubSlaData ? (
                    <div className="tab-title-container grid">
                      {showSla.current && !subSlaLoading ? (
                        <div className="col-12 flex mt-4">
                          <div className="h-2rem mt-4">
                            <SLALine memorizedSubSlaData={memorizedSubSlaData} />
                          </div>
                          <div className="ml-4 h-4rem">
                            <Countdown memorizedSubSlaData={memorizedSubSlaData} />
                          </div>
                        </div>
                      ) : showSla.current && subSlaLoading ? (
                        <div className="col-12 flex h-7rem text-lg font-semibold ml-4">Loading...</div>
                      ) : null}
                    </div>
                  )
                  :
                  <div>
                    {t("No Service Level")}
                  </div>
                  }
                </div>
              </Fieldset>
            </div>
            <div className="p-3">
              <Fieldset legend={t("History")} toggleable collapsed>
                <div className="m-0">
                  <TaskHistory taskData={memorizedTaskDetailData} />
                </div>
              </Fieldset>
            </div>
            <div className="p-3">
              <Fieldset legend={t("Notes")} toggleable collapsed>
                <div className="m-0">
                  <Notes taskData={memorizedTaskDetailData} loading={loading} delDia={delDia} setDelDia={setDelDia} handleDeleteNodeFromTask={handleDeleteNodeFromTask} />
                </div>
              </Fieldset>
            </div>
            <div className="p-3">
              <Fieldset legend={t("Documents")} toggleable collapsed>
                <div>
                  <Documents taskData={memorizedTaskDetailData} loading={loading} />
                </div>
              </Fieldset>
            </div>
          </div>
        </SplitterPanel>
      </Splitter>
    </SignumSlidingDialog>
  );
}
