import React from "react";
import { Dropdown } from "primereact/dropdown";
import { useTranslation } from "react-i18next";
import { Message } from "primereact/message";

import axios from "axios";
import useToast from "../../../hooks/useToast";
import env from '@env'

const AddPlan = ({
  submitted,
  setSubmitted,
  setPlanDia,
  selectedNodeKey,
  getFacilityStructure,
  selectedNodeParent,
}: {
  submitted: boolean;
  setSubmitted: any;
  setPlanDia: any;
  selectedNodeKey: string;
  getFacilityStructure: any;
  selectedNodeParent?: any;
}) => {
  const { toast } = useToast()
  const { t } = useTranslation(["common"]);
  const emptyPlan = "empty";
  const [options, setOptions] = React.useState<any>([
    { label: emptyPlan, value: emptyPlan },
    ...selectedNodeParent.children.filter((item: any) => item.key !== selectedNodeKey).map((item: any) => ({ label: item.name, value: item.key }))
  ]);
  const [selectedOption, setSelectedOption] = React.useState<any>(emptyPlan);

  React.useEffect(() => {
    if (submitted) {
      const url = env.VITE_API_FACILITY + "structure";
      const plannerUrl = env.VITE_API_PLANNER_SERVER + "/plan/"
      axios
        .post(plannerUrl, { key: selectedNodeKey, cloneKey: selectedOption === "empty" ? undefined : selectedOption })
        .then((res) => {
          console.log(res.data);
          axios
            .patch(url + "/addPlanToFloor/" + selectedNodeKey)
            .then((res) => {
              getFacilityStructure();
              setPlanDia(false);
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: "Plan added successfully",
                life: 3000,
              });
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: "Error",
                detail: "Error adding plan",
                life: 3000,
              });
              axios.delete(plannerUrl + selectedNodeKey);
            });
        })
        .catch((err) => {
          if (err.response) {
            if (err.response.data.message === "Plan already exist") {
              axios
                .patch(url + "/addPlanToFloor/" + selectedNodeKey)
                .then((res) => {
                  getFacilityStructure();
                  setPlanDia(false);
                  toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: "Plan added successfully",
                    life: 3000,
                  });
                })
            }
            else {
              toast?.current?.show({
                severity: "error",
                summary: "Error",
                detail: err.response.data.message,
                life: 3000,
              });
            }
          }
          else {
            toast?.current?.show({
              severity: "error",
              summary: "Error",
              detail: err.message,
              life: 3000,
            });
          }
        });
    }
    setSubmitted(false);
  }, [submitted]);

  return (
    <div id="SelectFloorBox">
      <Dropdown
        id="SelectFloorDropdown"
        style={{ width: "100%" }}
        value={selectedOption}
        options={options}
        onChange={(e) => {
          console.log(e.value);

          setSelectedOption(e.value);
        }}
        placeholder={t("Select Floor")}
        emptyMessage={t("No Data Found")}
      />
      <div className="mt-3" id="MessageInfoBox">
        <Message severity="info" text="Clone floor plan or Create empty plan" />
      </div>
    </div>
  );
};

export default AddPlan;
