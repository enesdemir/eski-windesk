
import { t } from "i18next";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumToolbar } from "../../../components/SignumComponents";
import { CheckListSupportTable } from "../components/CheckListSupportTable";

interface Params {
  register?: any;
  checkListsData: any;
  setCheckListsData: any;
  schedulerData: any;
  checkItemsWithSchedule: any;
  setCheckItemsWithSchedule: React.Dispatch<React.SetStateAction<any>>;
  scheduleValues: any;
  setScheduleValues: React.Dispatch<React.SetStateAction<any>>;
  editDia: any;
  setEditDia: any;
}
export const CheckListsSupportTabForm = ({
  register,
  checkListsData,
  setCheckListsData,
  schedulerData,
  checkItemsWithSchedule,
  setCheckItemsWithSchedule,
  scheduleValues,
  setScheduleValues,
  editDia,
  setEditDia,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [addFromChecklistDia, setAddFromChecklistDia] = useState<boolean>(false);
  // const [scheduleValues, setScheduleValues] = useState<any>([]);

  const handleDropdownChange = (rowId: any, newValue: any) => {
    setScheduleValues((prevValues: any) => ({
      ...prevValues,
      [rowId]: newValue,
    }));
  };

  useEffect(() => {
    let filteredCheckListsData = checkListsData.map((checkList: any) => {
      return {
        checklist: {
          id: +checkList?.id,
          labels: checkList?.labels,
        },
        scheduleUID: scheduleValues[checkList?.id]?.uid,
      };
    });

    setCheckItemsWithSchedule(filteredCheckListsData);
  }, [checkListsData, scheduleValues]);

  const schedules = [
    { name: "Schedule1", code: "s1" },
    { name: "Schedule2", code: "s2" },
    { name: "Schedule3", code: "s3" },
  ];

  const handleRemoveCheckItem = (rowData: any) => {
    const filteredCheckListsData = checkListsData.filter((checkItem: any) => checkItem.id !== rowData.id);
    setCheckListsData(filteredCheckListsData);
  };
  const renderScheduleDropdown = (rowData: any) => {
    return (
      <>
        <Dropdown
          id={rowData?.id}
          value={scheduleValues[rowData?.id] || ""}
          optionLabel="name"
          // options={schedules}
          options={schedulerData}
          onChange={(e: any) => {
            handleDropdownChange(rowData?.id, e?.value);
          }}
          placeholder={t("Select a schedule")}
          className="w-full md:w-14rem"
          filter
          emptyMessage={t("No Data Found")}
          disabled={editDia}
        />
      </>
    );
  };

  const renderRemoveButton = (rowData: any) => {
    return (
      <React.Fragment>
        <Button
          style={{ color: "white", height: "2rem", width: "2rem" }}
          icon="pi pi-minus"
          className="p-button-rounded p-button-secondary mr-2"
          onClick={() => {
            handleRemoveCheckItem(rowData);
            setScheduleValues((prevValues: any) => {
              const newValues = { ...prevValues };
              delete newValues[rowData?.id];
              return newValues;
            });
          }}
          title={t("Remove")}
        />
      </React.Fragment>
    );
  };


   useEffect(() => {
     if (checkListsData.length > 0 && editDia) {
       const initialScheduleValues: any = {};
       checkListsData.forEach((checkList: any) => {
         const scheduleID = checkList.scheduleID;
         if (scheduleID) {
            const matchedSchedule = schedulerData.find(
             (schedule: any) => schedule.id === scheduleID
           );
           if (matchedSchedule) {
             initialScheduleValues[checkList.id] = matchedSchedule;
           }
         }
       });
       setScheduleValues((prev: any) => ({ ...prev, ...initialScheduleValues }));
     }
   }, [checkListsData, schedulerData]);

  return (
    <>
      <div>
        {!editDia && ( 
           <SignumToolbar
            addTitle={t("Add Check List")} 
            handleAdd={() => setAddFromChecklistDia(true)} />
         )}
        <div className="card">
          <DataTable
            value={checkListsData}
            tableStyle={{ minWidth: "20rem" }}
            emptyMessage={t("Check Lists Not Found")}
          >
            <Column field="name" header={t("Name")} style={{ width: "10rem" }}></Column>
            <Column
              body={renderScheduleDropdown}
              exportable={false}
              style={{ width: "5rem" }}
              filter={false}
              header={t("Related Schedule")}
            ></Column>
           {!editDia && (
            <Column
              body={renderRemoveButton}
              bodyStyle={{ textAlign: "center", overflow: "visible" }}
              exportable={false}
              style={{ width: "5rem" }}
              filter={false}
              header={""}
            />)}
          </DataTable>
        </div>

        <CheckListSupportTable
          selectedCheckListsData={checkListsData}
          setSelectedCheckListsData={setCheckListsData}
          addFromChecklistDia={addFromChecklistDia}
          setAddFromChecklistDia={setAddFromChecklistDia}
        />
      </div>
    </>
  );

};
