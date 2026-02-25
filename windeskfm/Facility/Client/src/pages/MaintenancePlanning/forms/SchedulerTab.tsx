import { yupResolver } from "@hookform/resolvers/yup";
import { t } from "i18next";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";

import { SignumToolbar } from "../../../components/SignumComponents/SignumToolbar";
import { SchedulerTable } from "../components/SchedulerTable";
import { SchedulerForm } from "./SchedulerForm";

interface Time {
  name: string;
  code: string;
}
interface Category {
  name: string;
  key: string;
}
interface Params {
  schedulerData: any;
  setSchedulerData: any;
  startDate: any;
  endDate: any;
  workspace: any;
  register: any;
  editDia: any;
  setEditDia: any;
  selectedMaintenancePlanning: any;
  addDia: any;
  setAddDia: any;
  endDateGeneral: any;
  startDateGeneral: any;
}
export const SchedulerTab = ({
  schedulerData,
  setSchedulerData,
  startDate,
  endDate,
  register,
  workspace,
  editDia,
  setEditDia,
  selectedMaintenancePlanning,
  addDia,
  setAddDia,
  endDateGeneral,
  startDateGeneral,
}: Params) => {
  const schema = yup.object().shape({});
  // Facility/Client/src/pages/MaintenancePlanning/forms/SchedulerTab.tsx:
  const {
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });
  const [editSchDia, setEditSchDia] = useState<boolean>(false);

  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState<boolean>(false);

  return (
    <>
      <div>

        {!editDia && (
          <SignumToolbar
            addTitle={t("Add Schedule")}
            handleAdd={() => {
              setVisible(true);
            }}
          />
        )}
      </div>
      <div className="card">
        <SchedulerTable
          schedulerData={schedulerData}
          setSchedulerData={setSchedulerData}
          setSubmitted={setSubmitted}
          setVisible={setVisible}
          visible={visible}
          workspace={workspace}
          startDateGeneral={startDateGeneral}
          endDateGeneral={endDateGeneral}
          editSchDia={editSchDia}
          setEditSchDia={setEditSchDia}
          editDia={editDia}
          setEditDia={setEditDia}
        ></SchedulerTable>
      </div>
    </>
  );
};
