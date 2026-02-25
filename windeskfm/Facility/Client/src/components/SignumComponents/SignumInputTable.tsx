import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Column, ColumnBodyOptions } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface Params {
  children?: React.ReactNode;
  formData?: any;
  setFormData?: React.Dispatch<React.SetStateAction<any>>;
  onSubmitForm?: any;
}
export const SignumInputTable = ({ children, formData, setFormData, onSubmitForm }: Params) => {
  //    const [data, setData] = useState([]);

  const [rowCount, setRowCount] = useState(1);
  const [data, setData] = useState<any>([
    {
      id: 1,
    },
  ]);
  const { t } = useTranslation(["common"]);

  const [selectedRow, setSelectedRow] = useState<any>(null);

  // const { register, handleSubmit, watch, control, setValue, reset  } = useForm({
  //     defaultValues: {
  //         ...data
  //     }
  //     // ,
  //     // resolver: yupResolver(schema)
  // });

  const form = useForm();

  const onSubmit = (data: any) => {
    // data.date && show();
    console.log("form data", data);
    // form.reset();
    // onSubmitForm()
  };

  // const getSeverity = (data: any) => {
  //     switch (data.inventoryStatus) {
  //         case 'INSTOCK':
  //             return 'success';

  //         case 'LOWSTOCK':
  //             return 'warning';

  //         case 'OUTOFSTOCK':
  //             return 'danger';

  //         default:
  //             return null;
  //     }
  // };

  // const statusBodyTemplate = (data: any) => {
  //     return <Tag value={data.inventoryStatus} severity={getSeverity(data)}></Tag>;
  // };

  const dateTemplate = (rowData: any, column: any, label: string) => {
    const rowDataIndex = data.findIndex((row: any) => row.id === rowData.id);

    // const field = column.field;
    let language = localStorage.getItem("i18nextLng")?.toString();
    const date = rowData?.label;
    return (
      <Controller
        name={label}
        control={form.control}
        // rules={{ required: 'Date is required.' }}
        render={({ field, fieldState }) => (
          <>
            <Calendar
              locale={language}
              inputId={field.name}
              value={date}
              onChange={
                // field.onChange
                (e: any) => {
                  handleInputChange(rowDataIndex, e.target.value, label);
                }
              }
              dateFormat="dd/mm/yy"
              className="w-9rem"
            />
            {/* {getFormErrorMessage(field.name)} */}
          </>
        )}
      />
    );
  };

  const numberBoxTemplate = (rowData: any, column: any, label: string) => {
    const rowDataIndex = data.findIndex((row: any) => row.id === rowData.id);

    // const field = column.field;
    const value = rowData?.effort;

    return (
      <Controller
        name={label}
        control={form.control}
        // rules={{ required: 'Name - Surname is required.' }}
        render={({ field, fieldState }) => {
          return (
            <>
              <span className="p-float-label">
                <InputText
                  id={field.name}
                  value={value}
                  // className={classNames({ 'p-invalid': fieldState.error })}
                  onChange={
                    // field.onChange
                    (e: any) => {
                      handleInputChange(rowDataIndex, e.target.value, label);
                      field.onChange(e.target.value);
                    }
                  }
                  type="number"
                  className="w-9rem"
                />
              </span>
              {/* {getFormErrorMessage(field.name)} */}
            </>
          );
        }}
      />
    );
  };

  const dropdownTemplate = (rowData: any, column: any, label: string) => {
    const rowDataIndex = data.findIndex((row: any) => row.id === rowData.id);

    // const field = column.field;
    let value = rowData.type;

    const efforts = [
      { name: "Way", code: "W1" },
      { name: "Work", code: "W2" },
    ];

    return (
      <Controller
        name="name"
        control={form.control}
        render={({ field, fieldState }) => (
          <Dropdown
            id={label}
            value={value}
            optionLabel="name"
            options={efforts}
            focusInputRef={field.ref}
            emptyMessage={t("No Data Found")}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e.target.value, label);
            }}
            className="w-9rem"
          />
        )}
      />
    );
  };


  const cancelTemplate = (rowData: any, column: any, label: string, options: any) => {
    // const field = column.field;
    // const value = rowData[field];
    return (
      <Button
        icon="pi pi-minus"
        className="p-button-rounded p-button-secondary  mr-2 ml-4 mt-4"
        onClick={() => {
          setData(data.filter((row: any) => row.id !== rowData.id));
          // setData((prevData: any) => {
          //     return prevData.filter((row: any) => row.id !== rowData.id)
          // }

          // )

          // setRowCount(rowCount - 1);

          form.setValue("effort", 5);
        }}
      />
    );
  };

  const effortType = [
    { name: "Work", code: "Work" },
    { name: "Way", code: "Way" },
  ];

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...data];
    if (label === "startDate") {
      updatedRowData[rowDataIndex].startDate = newValue;
    } else if (label === "endDate") {
      updatedRowData[rowDataIndex].endDate = newValue;
    } else if (label === "effort") {
      updatedRowData[rowDataIndex].effort = newValue;
    } else if (label === "type") {
      updatedRowData[rowDataIndex].type = newValue;
    }
    setData(updatedRowData);
  };

  const columnnGroups = () => {
    return [
      <Column
        className="w-9rem"
        header="Start Date"
        body={(data: any, options: ColumnBodyOptions) => {
          return dateTemplate(data, options.column, "startDate");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header="End Date"
        body={(data: any, options: ColumnBodyOptions) => {
          return dateTemplate(data, options.column, "endDate");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header="Effort"
        body={(data: any, options: ColumnBodyOptions) => {
          return numberBoxTemplate(data, options.column, "effort");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header="Type"
        body={(data: any, options: ColumnBodyOptions) => {
          return dropdownTemplate(data, options.column, "type");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Cancel")}
        body={(data: any, options: ColumnBodyOptions) => {
          return cancelTemplate(data, options.column, "cancel", effortType);
        }}
      ></Column>,
    ];
  };

  const columns = () => {
    return columnnGroups().map((col, i) => col);
  };

  // const fields = [
  //   { name: "startDate", label: "Start Date" },
  //   { name: "endDate", label: "End Date" },
  //   { name: "effort", label: "Effort" },
  //   { name: "type", label: "Type" },
  //   // Add more fields as needed
  // ];

  return (
    <div>
      <form onSubmit={form.handleSubmit(() => onSubmit(data))}>
        <DataTable
          value={data}
          tableStyle={{ width: "25rem" }}
          selectionMode="single"
          selection={selectedRow}
          onSelectionChange={(e) => setSelectedRow(e.value)}
        // showGridlines
        >
          {children}

          {columns()}
        </DataTable>
        <div className="flex justify-content-between">
          <Button
            icon="pi pi-plus"
            className="p-button-rounded p-button-success mr-2 ml-4 mt-4"
            onClick={() => {
              setRowCount(rowCount + 1);
              setData([...data, { id: rowCount + 1 }]);
            }}
            title={"Add New State"}
          />

          <Button
            icon="pi pi-check"
            className=" mt-8 w-9rem bg-primaryLight-500 "
            type="submit"
            label="Add"
            title={"Add "}
          />
        </div>
      </form>
    </div>
  );
};
