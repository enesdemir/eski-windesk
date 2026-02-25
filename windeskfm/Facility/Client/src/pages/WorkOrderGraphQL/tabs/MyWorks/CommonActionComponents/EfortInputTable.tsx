import moment from "moment";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  convertServerLocalDateTime
} from "../../../../../utils/timezone.utils";

import useToast from "../../../../../hooks/useToast";
import TaskService from "../../../../../services/tasks";
import { useAppSelector } from "@/app/hook";
import { InputNumber } from "primereact/inputnumber";
import { convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import WorkSpaceGroupUsers from "../components/WorkSpaceGroupUsers/WorkSpaceGroupUsers";

const language = localStorage.getItem("i18nextLng")?.toString();

interface Params {
  children?: React.ReactNode;
  formData?: any;
  setFormData?: React.Dispatch<React.SetStateAction<any>>;
  onSubmitForm?: any;
  task?: any;
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  submitted: boolean;
  setSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  setButtonDisabled: React.Dispatch<React.SetStateAction<boolean>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export const EfortInputTable = ({
  children,
  task,
  setShow,
  submitted,
  setSubmitted,
  setButtonDisabled,
  setLoading,
}: Params) => {

  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const defaultWorkSpace = useAppSelector(
    (state: { defaultWorkSpace: { items: any } }) => state.defaultWorkSpace.items,
  );

  const form = useForm();
  const currentUserId = useAppSelector((state) => state.auth.auth.id);

  const [rowCount, setRowCount] = useState(1);
  const [data, setData] = useState<any>([{ id: 1 }]);

  const selectedUserGroupId = task?.currentState?.selectedUserGroupId;

  useEffect(() => {
    if (submitted) {
      form.handleSubmit(() => onSubmit(data))();
    }
    setSubmitted(false);
  }, [submitted]);

  const onSubmit = async (data: any) => {
    const newEffort = data.map((effort: any) => {
      return {
        startDate: moment(convertServerLocalDateTime(effort?.startDate, defaultWorkSpace.timezone)),
        endDate: moment(convertServerLocalDateTime(effort?.endDate, defaultWorkSpace.timezone)),
        effortDuration: effort?.effort || effort?.expectedEffort,
        effortType: effort?.type?.code,
        description: effort?.description || "",
        userId: effort.user?.referenceId, // ✔ DÜZELTİLDİ
      };
    });

    const effortNode = {
      label: ["Task"],
      identifier: task?.id?.toString(),
      variableName: "effort",
      value: newEffort,
    };

    setLoading(true);

    await TaskService.addNodeToTask([effortNode])
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Effort added successfully"),
          life: 3000,
        });
        setLoading(false);
        setShow(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
      });
  };

  const dateTemplate = (rowData: any, label: string) => {
    const rowIndex = data.findIndex((row: any) => row.id === rowData.id);
    return (
      <Calendar
        value={rowData[label]}
        dateFormat="dd/mm/yy"
        locale={language}
        showTime
        hourFormat="24"
        onChange={(e) => handleInputChange(rowIndex, e.value, label)}
        minDate={convertToLocalDateTimeFromUTCForCalendar(task?.createdAt, task?.timeZone)}
      />
    );
  };

  const numberBoxTemplate = (rowData: any, label: string) => {
    const rowIndex = data.findIndex((row: any) => row.id === rowData.id);

    const [day, setDay] = useState<number | null>(null);
    const [hour, setHour] = useState<number | null>(null);
    const [minute, setMinute] = useState<number | null>(null);

    const handleCombined = (d: any, h: any, m: any) => {
      const result = `${d || 0}:${String(h || 0).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}`;
      handleInputChange(rowIndex, result, label);
    };

    return (
      <div className="flex gap-3">
        <InputNumber
          placeholder={t("Day")}
          value={day}
          onValueChange={(e) => {
            const v = e.value ?? null;
            setDay(v);
            handleCombined(v, hour, minute);
          }}
        />

        <InputNumber
          placeholder={t("Hour")}
          value={hour}
          min={0}
          max={23}
          onValueChange={(e) => {
            const v = e.value ?? null;
            setHour(v);
            handleCombined(day, v, minute);
          }}
        />

        <InputNumber
          placeholder={t("Minute")}
          value={minute}
          min={0}
          max={59}
          onValueChange={(e) => {
            const v = e.value ?? null;
            setMinute(v);
            handleCombined(day, hour, v);
          }}
        />
      </div>
    );

  };

  const textBoxTemplate = (rowData: any, label: string) => {
    const rowIndex = data.findIndex((row: any) => row.id === rowData.id);
    return (
      <InputTextarea
        value={rowData?.description || ""}
        onChange={(e) => handleInputChange(rowIndex, e.target.value, label)}
        autoResize
      />
    );
  };

  const dropdownTemplate = (rowData: any, label: string) => {
    const rowIndex = data.findIndex((row: any) => row.id === rowData.id);

    const efforts = [
      { name: t("Way"), code: "Way" },
      { name: t("Work"), code: "Work" },
    ];

    return (
      <Dropdown
        value={rowData?.type}
        options={efforts}
        optionLabel="name"
        onChange={(e) => handleInputChange(rowIndex, e.value, label)}
      />
    );
  };

  const cancelTemplate = (rowData: any) => (
    <Button
      icon="pi pi-minus"
      className="p-button-rounded p-button-secondary"
      onClick={() => {
        setData(data.filter((row: any) => row.id !== rowData.id));
      }}
    />
  );

  const handleInputChange = (rowIndex: any, newValue: any, label?: string) => {
    const updated = [...data];

    if (label === "startDate") {
      updated[rowIndex].startDate = newValue;
      updated[rowIndex].endDate = null;
    } else if (label === "endDate") {
      updated[rowIndex].endDate = newValue;
    } else if (label === "effort") {
      updated[rowIndex].effort = newValue;
      updated[rowIndex].expectedEffort = newValue;
    } else if (label === "type") {
      updated[rowIndex].type = newValue;
    } else if (label === "description") {
      updated[rowIndex].description = newValue;
    }

    setData(updated);
  };

  const dropdownUserTemplate = (rowData: any) => {
    const rowIndex = data.findIndex((row: any) => row.id === rowData.id);

    return (
      <WorkSpaceGroupUsers
        fieldLabel=""
        placeholder="Select User"
        selectedGroup={{ id: selectedUserGroupId } as any}
        selectedUser={rowData.user || null}
        setSelectedUser={(userObj: any) => {
          const updated = [...data];
          updated[rowIndex].user = userObj; // ✔ USEROPTION SET EDİLİYOR
          setData(updated);
        }}
        workspace={task?.workspace}
        isDisabled={false}
        className="text-sm font-medium line-height-1"
        required="required"
        currentUser={task?.assignedUser}
      />
    );
  };

  useEffect(() => {
    const allValid = data.every((item: any) => {
      return (
        item.startDate &&
        item.endDate &&
        item.type &&
        (item.effort !== "0:00:00") &&
        item.user
      );
    });

    setButtonDisabled(!allValid);
  }, [data]);

  useEffect(() => {
    if (!task?.assignedUser) return;

    const assigned = task.assignedUser;

    const userObj = {
      referenceId: assigned.referenceId,
      firstName: assigned.firstName,
      lastName: assigned.lastName,
    };

    const updated = data.map((row: any) => (!row.user ? { ...row, user: userObj } : row));
    setData(updated);

  }, [data.length, currentUserId]);

  const columns = () => [
    <Column header={t("User")} body={dropdownUserTemplate} />,
    <Column header={t("Start Date")} body={(row) => dateTemplate(row, "startDate")} />,
    <Column header={t("End Date")} body={(row) => dateTemplate(row, "endDate")} />,
    <Column header={t("Effort")} body={(row) => numberBoxTemplate(row, "effort")} />,
    <Column header={t("Type")} body={(row) => dropdownTemplate(row, "type")} />,
    <Column header={t("Description")} body={(row) => textBoxTemplate(row, "description")} />,
    <Column header={t("Cancel")} body={cancelTemplate} />,
  ];

  return (
    <div>
      <form>
        <DataTable value={data}>
          {children}
          {columns()}
        </DataTable>

        <div className="flex justify-content-between">
          <Button
            icon="pi pi-plus"
            className="p-button-rounded p-button-success mt-4 ml-4"
            onClick={(e) => {
              e.preventDefault();
              setRowCount(rowCount + 1);
              setData([...data, { id: rowCount + 1 }]);
            }}
          />
        </div>
      </form>
    </div>
  );
};
