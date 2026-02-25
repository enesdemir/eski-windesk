import { t } from "i18next";
import { useState } from "react";

import { SignumToolbar } from "../../../components/SignumComponents";
import { SchedulerSupportForm } from "../forms/SchedulerSupportForm";
import { SchedulerSupportTable } from "./SchedulerSupportTable";

interface Params {
  schedulerData: any;
  setSchedulerData: any;
  startDate: any;
  endDate: any;
  register: any;
  workspace: any;
  addDia: any;
  setAddDia: any;
  selectedSupportPlanning: any;
  editDia: any;
  setEditDia: any;
}
export const SchedulerSupportTab = ({ schedulerData, workspace, setSchedulerData, startDate, endDate , editDia,setEditDia}: Params) => {
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [editSchDia, setEditSchDia] = useState<boolean>(false);

  return (
    <>
      <div>
        {!editDia && (
        <SignumToolbar
          addTitle={t("Add Schedule")}
          handleAdd={() => {
            setVisible(true);
          }}
        />     )}
      </div>
      <div className="card">
        <SchedulerSupportTable
          schedulerData={schedulerData}
          setSchedulerData={setSchedulerData}
          setSubmitted={setSubmitted}
          setVisible={setVisible}
          visible={visible}
          workspace={workspace}
          startDateGeneral={startDate}
          endDateGeneral={endDate}
          editSchDia={editSchDia}
          setEditSchDia={setEditSchDia}
          editDia={editDia}
          setEditDia={setEditDia}
        ></SchedulerSupportTable>
        {/* 
        <SchedulerSupportForm
          schedulerData={schedulerData}
          setSchedulerData={setSchedulerData}
          setSubmitted={setSubmitted}
          setVisible={setVisible}
          visible={visible}
          startDateGeneral={startDate}
          endDateGeneral={endDate}
          workspace={workspace}
          editSchDia={editSchDia}
          setEditSchDia={setEditSchDia}
        ></SchedulerSupportForm> */}
      </div>
    </>
  );
};
