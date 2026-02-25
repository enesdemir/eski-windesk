import { AnyCnameRecord } from "dns";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Column, ColumnBodyOptions } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputMask } from "primereact/inputmask";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Tag } from "primereact/tag";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useSubmitChecklistValueEffortMutation } from "../../../../../../graphql/mutations/workorder/maintenanceTask.mutation.hooks";
import useToast from "../../../../../../hooks/useToast";
import TaskService from "../../../../../../services/tasks";

interface Params {
  checkListValueId: number | null;
  children?: React.ReactNode;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  setButtonDisabled: React.Dispatch<React.SetStateAction<boolean>>;
  setLoading?: React.Dispatch<React.SetStateAction<boolean>>;
  submitted: boolean;
  setSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  setAddResourceLoading: React.Dispatch<React.SetStateAction<boolean>>;
}
export const SupportCheckListSpendResourceInputTable = ({
  checkListValueId,
  children,
  setShow,
  setButtonDisabled,
  setLoading,
  submitted,
  setSubmitted,
  setAddResourceLoading,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [rowCount, setRowCount] = useState(1);
  const [data, setData] = useState<any>([{ id: 1 }]);

  //! data getyting in here
  const [
    submitChecklistValueEffortMutation,
    { data: addEffortData, loading: addEffortLoading, error: addEffortError },
  ] = useSubmitChecklistValueEffortMutation({
    variables: {
      submitChecklistValueEffortInput: [
        {
          checkListValueId: 0,
          startDate: "",
          endDate: "",
          effortDuration: "",
          effortType: "",
          description: "",
        },
      ],
    },
  });

  useEffect(() => {
    if (submitted) {
      form.handleSubmit(() => onSubmit(data))();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    setAddResourceLoading(addEffortLoading);
  }, [addEffortLoading]);
  const form = useForm();

  const onSubmit = async (data: any) => {
    const newEffortsArray = data.map((effort: any) => {
      return {
        startDate: effort?.startDate?.toString(),
        endDate: effort?.endDate?.toString(),
        effortDuration: effort?.effort || effort?.expectedEffort,
        effortType: effort?.type?.code,
        description: effort?.description || "",
        checkListValueId: checkListValueId || 0,
      };
    });

    let params = {
      submitChecklistValueEffortInput: newEffortsArray,
    };

    submitChecklistValueEffortMutation({ variables: params })
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Efforts added to the check list successfully"),
          life: 3000,
        });
        setShow(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  // const dateTemplate = (rowData: any, column: any, label: string) => {
  //   const rowDataIndex = data.findIndex((row: any) => row.id === rowData.id);

  //   const date = rowData?.label;

  //   return (
  //     <Controller
  //       name={label}
  //       control={form.control}
  //       render={({ field, fieldState }) => (
  //         <>
  //           <Calendar
  //             inputId={field.name}
  //             value={date}
  //             onChange={(e: any) => {
  //               handleInputChange(rowDataIndex, e.target.value, label);
  //             }}
  //             dateFormat="dd/mm/yy"
  //             className="w-10rem"
  //             showTime
  //             hourFormat="24"
  //             minDate={label !== "startDate" ? new Date(rowData?.startDate) : undefined}
  //             maxDate={new Date()}
  //             hideOnDateTimeSelect
  //           />
  //         </>
  //       )}
  //     />
  //   );
  // };

  // const numberBoxTemplate = (rowData: any, column: any, label: string) => {
  //   const rowDataIndex = data.findIndex((row: any) => row.id === rowData.id);

  //   const value = rowData?.effort;

  //   return (
  //     <Controller
  //       name={label}
  //       control={form.control}
  //       render={({ field, fieldState }) => {
  //         return (
  //           <>
  //             <span className="p-float-label flex flex-row">
  //               <InputMask
  //                 id="effortDuration"
  //                 value={value || rowData?.expectedEffort}
  //                 mask="99:99"
  //                 onChange={(e: any) => {
  //                   const inputValue = e.target.value;
  //                   const pattern = /^([01]?[0-9]|2[0-4]):[0-5]?[0-9]$/;

  //                   if (pattern.test(inputValue)) {
  //                     handleInputChange(rowDataIndex, inputValue, label);
  //                   } else {
  //                     setButtonDisabled(true);
  //                   }
  //                 }}
  //                 maxLength={5}
  //                 className="w-7rem"
  //               />
  //               <label htmlFor="effortDuration">
  //                 {t("Hour")}:{t("Minute")}
  //               </label>

  //               {/* //todo add error message for hour-minute format or prevent enter wrong value*/}
  //             </span>
  //           </>
  //         );
  //       }}
  //     />
  //   );
  // };

  // const textBoxTemplate = (rowData: any, column: any, label: string) => {
  //   const rowDataIndex = data.findIndex((row: any) => row.id === rowData.id);

  //   const value = rowData?.description;

  //   return (
  //     <Controller
  //       name={label}
  //       control={form.control}
  //       render={({ field, fieldState }) => {
  //         return (
  //           <>
  //             <span className="p-float-label flex flex-row">
  //               <InputTextarea
  //                 value={value}
  //                 onChange={(e) => {
  //                   handleInputChange(rowDataIndex, e?.target?.value, label);
  //                 }}
  //                 className="w-10rem"
  //                 autoResize
  //               />
  //               {/* //todo add error message for hour-minute format or prevent enter wrong value*/}
  //             </span>
  //           </>
  //         );
  //       }}
  //     />
  //   );
  // };

  // const dropdownTemplate = (rowData: any, column: any, label: string) => {
  //   const rowDataIndex = data.findIndex((row: any) => row.id === rowData.id);

  //   let value = rowData.type;

  //   const efforts = [
  //     { name: t("Way"), code: "Way" },
  //     { name: t("Work"), code: "Work" },
  //   ];

  //   return (
  //     <Controller
  //       name="name"
  //       control={form.control}
  //       render={({ field, fieldState }) => (
  //         <Dropdown
  //           id={label}
  //           value={value}
  //           optionLabel="name"
  //           options={efforts}
  //           focusInputRef={field.ref}
  //           onChange={(e) => {
  //             field.onChange(e.target.value);
  //             handleInputChange(rowDataIndex, e.target.value, label);
  //           }}
  //           className="w-6rem"
  //         />
  //       )}
  //     />
  //   );
  // };
  // const cancelTemplate = (rowData: any, column: any, label: string, options: any) => {
  //   const field = column.field;
  //   return (
  //     <div className="w-3rem flex justify-content-center">
  //       <Button
  //         icon="pi pi-minus"
  //         className="p-button-rounded p-button-secondary "
  //         onClick={() => {
  //           setData(data.filter((row: any) => row.id !== rowData.id));
  //           form.setValue("effort", 5);
  //         }}
  //       />
  //     </div>
  //   );
  // };

  // const effortType = [
  //   { name: "Work", code: "Work" },
  //   { name: "Way", code: "Way" },
  // ];

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...data];
    if (label === "startDate") {
      updatedRowData[rowDataIndex].startDate = newValue;
    } else if (label === "endDate") {
      updatedRowData[rowDataIndex].endDate = newValue;
      updatedRowData[rowDataIndex].expectedEffort = calculateTimeDifference(
        new Date(updatedRowData[rowDataIndex].startDate),
        new Date(newValue),
      );
    } else if (label === "effort") {
      updatedRowData[rowDataIndex].effort = newValue;
    } else if (label === "type") {
      updatedRowData[rowDataIndex].type = newValue;
    } else if (label === "description") {
      updatedRowData[rowDataIndex].description = newValue;
    }
    setData(updatedRowData);
  };

  useEffect(() => {
    data?.map((item: any) => {
      if (item?.startDate && item?.endDate && item?.type && (item?.effort || item?.expectedEffort)) {
        setButtonDisabled(false);
      } else {
        setButtonDisabled(true);
      }
    });
  }, [data]);

  //! ----------------------- NEW RESOURCE PART --------------------------
  //! Dropdown menu
  const dropdownTemplate = (rowData: any, label: string) => {
    const rowDataIndex = data.findIndex((row: any) => row?.id === rowData?.id);

    let value = rowData?.resource; //! get resource here and change it
    console.log("value", rowData);
    return (
      <Controller
        name="name"
        control={form.control}
        render={({ field }) => (
          <Dropdown
            id={label}
            value={value}
            optionLabel="properties.name"
            options={data?.userInventory?.Resource || []} //?
            focusInputRef={field.ref}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e?.target?.value, label);
            }}
            className="w-26rem"
            filter
            emptyMessage={t("No Data Found")}
          />
        )}
      />
    );
  };
  //! Number Box template Total
  const numberBoxTemplateTotal = (rowData: any, label: any, disabled: boolean) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.sparePart?.inventoryStoredInRelationship?.usable;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => {
          return (
            <>
              <span className="p-float-label flex flex-row">
                <InputText
                  id={field.name}
                  value={value}
                  onChange={(e: any) => {
                    handleInputChange(rowDataIndex, e?.target?.value, label);
                    field.onChange(e?.target?.value);
                  }}
                  type="number"
                  className="w-7rem"
                  disabled={disabled}
                />
              </span>
            </>
          );
        }}
      />
    );
  };
  //! Text Box Template
  const textBoxTemplate = (rowData: any, label: string, disabled: boolean) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.sparePart?.type?.measurementUnit?.properties?.name;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => {
          return (
            <>
              <span className="p-float-label flex flex-row">
                <InputText
                  id={field?.name}
                  value={value}
                  onChange={(e: any) => {
                    handleInputChange(rowDataIndex, e.target.value, label);
                    field?.onChange(e.target.value);
                  }}
                  type="text"
                  className="w-15rem"
                  disabled={disabled}
                />
              </span>
            </>
          );
        }}
      />
    );
  };
  //! number box template amount
  const numberBoxTemplateAmount = (rowData: any, label: string, disabled: boolean, max: number, min?: number) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.effort;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => {
          return (
            <>
              <span className="p-float-label flex flex-row">
                <InputText
                  id={field.name}
                  value={value}
                  onChange={(e: any) => {
                    handleInputChange(rowDataIndex, e?.target?.value, label);
                    field.onChange(e?.target?.value);
                  }}
                  type="number"
                  className="w-7rem"
                  disabled={disabled}
                  min={min}
                />
              </span>
            </>
          );
        }}
      />
    );
  };
  //! Cancel Template
  const cancelTemplate = (rowData: any) => {
    return (
      <div className="w-3rem flex justify-content-center">
        <Button
          icon="pi pi-minus"
          className="p-button-rounded p-button-secondary "
          onClick={(e: any) => {
            setData(data.filter((row: any) => row.id !== rowData.id));
            e.preventDefault();
            form.setValue("effort", 5);
          }}
        />
      </div>
    );
  };

  const columnnGroups = () => {
    return [
      <Column
        className="w-9rem"
        header={t("Resource List")}
        body={(data: any) => {
          return dropdownTemplate(data, "sparePart");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Warehouse Amount")}
        body={(data: AnyCnameRecord) => {
          return numberBoxTemplateTotal(data, "totalCount", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Unit")}
        body={(data: any) => {
          return textBoxTemplate(data, "unit", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Amount")}
        body={(data: any) => {
          return numberBoxTemplateAmount(data, "amount", false, data?.totalCount, 1);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Cancel")}
        body={(data: any) => {
          return cancelTemplate(data);
        }}
      ></Column>,
    ];
  };

  const columns = () => {
    return columnnGroups().map((col, i) => col);
  };

  function calculateTimeDifference(start: any, end: any) {
    const diff = Math.abs(end - start); // Get the absolute difference in milliseconds
    const hours = Math.floor(diff / (1000 * 60 * 60)); // Convert milliseconds to hours
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)); // Convert remaining milliseconds to minutes
    return `${hours}:${minutes < 10 ? "0" : ""}${minutes}`; // Format the result
  }

  return (
    <div>
      <form>
        <DataTable value={data} tableStyle={{ width: "25rem" }}>
          {children}

          {columns()}
        </DataTable>
        <div className="flex justify-content-between">
          <Button
            icon="pi pi-plus"
            className="p-button-rounded p-button-success mr-2 ml-4 mt-4"
            onClick={(e: any) => {
              setRowCount(rowCount + 1);
              setData([...data, { id: rowCount + 1 }]);
              e.preventDefault();
            }}
          />
        </div>
      </form>
    </div>
  );
};
