import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import CustomContactData from "../../../components/CustomContactData/CustomContactData";
import CustomLocation from "../../../components/CustomLocation/CustomLocation";
import CustomWarehouse from "../../../components/CustomWarehouse/CustomWarehouse";
import {
  useResourceAddToWareHouseMutation,
  useSpareAddToWareHouseMutation,
} from "../../../graphql/mutations/asset/spare.mutation.hooks";
import useToast from "../../../hooks/useToast";

interface Params {
  addWareHouseDia: boolean;
  setAddWareHouseDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedNodeKey: string;
  selectedNodeId: string;
  getResources: () => void;
}

// interface Node {
//   cantDeleted: boolean;
//   children: Node[];
//   description: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   key: string;
//   name: string;
//   realm: string;
//   tag: string[];
//   formTypeId?: string;
//   _id: {
//     low: string;
//     high: string;
//   };

//   selectable?: boolean;
//   nodeType?: string;
//   icon?: string;
//   label?: string;
//   labels?: string[]; // for form type
//   parentId?: string;
//   className?: string;
//   email?: string;
// }

const AddResourceToWareHouse = ({
  addWareHouseDia,
  setAddWareHouseDia,
  selectedNodeKey,
  selectedNodeId,
  getResources,
}: Params) => {
  const [selectedLocationType, setSelectedLocationType] = useState("");
  const [selectedStructure, setSelectedStructure] = useState("");
  const [selectedStructureLabel, setSelectedStructureLabel] = useState([]);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [data, setData] = useState<any>();

  const locationTypes = [
    { name: "Warehouse", code: "warehouse" },
    { name: "Structure", code: "structure" },
  ];

  const schemaFields = {
    amount: yup
      .number()
      .transform((value, originalValue) => {
        return originalValue.trim() === "" ? undefined : value;
      })

      .required(t("This field is required"))
      .min(1, t("Count cannot be less than 1"))
      .positive(),
    supplier: yup.string().required(t("This field is required")),
    locationType: yup
      .mixed()
      .oneOf(
        locationTypes.map((type) => type.code),
        t("This field is required"),
      )
      .required(t("This field is required")),
    warehouse: yup.string(),
    structure: yup.mixed(),
  };
  if (selectedLocationType === "warehouse") {
    schemaFields.warehouse = yup.string().required(t("This field is required"));
  } else if (selectedLocationType === "structure") {
    schemaFields.structure = yup.mixed().required(t("This field is required"));
  }

  const schema = yup.object().shape(schemaFields);
  const {
    register,
    handleSubmit,
    // watch,
    reset,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [
    resourceAddToWareHouseMutation,
    {
      // loading: spareLoading,
      // error: spareError
    },
  ] = useResourceAddToWareHouseMutation({
    variables: {
      resourceAddToWareHouseInput: {
        id: null,
        labels: null,
        structure: {
          id: null,
          label: null,
        },
        supplier: null,
        count: null,
        externalNode: null,
      },
    },
  });

  useEffect(() => {
    reset({
      id: "",
      labels: "",
      structure: {
        id: "",
        label: "",
      },
      supplier: "",
      count: "",
      externalNode: "",
    });
  }, [addWareHouseDia]);

  const onSubmit = (data: any) => {
    console.log("data", data);

    let newNode: any = {};

    newNode = {
      resourceAddToWareHouseInput: {
        id: selectedNodeId,
        labels: ["Resource"],
        structure:
          (selectedLocationType === "structure" && {
            id: selectedStructure,
            label: selectedStructureLabel,
          }) ||
          (selectedLocationType === "warehouse" && {
            id: data?.warehouse.toString(),
            label: ["WareHouse"],
          }),
        supplier: data?.supplier.toString(),
        count: Number(data?.amount),
        externalNode: false,
      },
    };

    resourceAddToWareHouseMutation({ variables: newNode })
      .then((res) => {
        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Resource Added To Warehouse Successfully"),
          life: 3000,
        });
        resetForm();
        getResources();
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });

    setAddWareHouseDia(false);
  };

  const resetForm = () => {
    setSelectedLocationType("");
    reset({
      id: "",
      labels: "",
      structure: {
        id: "",
        label: "",
      },
      supplier: "",
      count: "",
      externalNode: "",
    });
  }

  const renderFooterAdd = () => {
    return (
      <div id="ClientSpareFormFooterAddBox">
        <Button
          id="ClientSpareFormFooterAddCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddWareHouseDia(false);
            setSelectedLocationType("");
            reset({
              id: "",
              labels: "",
              structure: {
                id: "",
                label: "",
              },
              supplier: "",
              count: "",
              externalNode: "",
            });
          }}
          className="p-button-text"
        />
        <Button
          id="ClientSpareFormFooterAddBtn"
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            handleSubmit(onSubmit)();
          }}
          autoFocus
        />
      </div>
    );
  };

  const handleKeyDown = async (e: any) => {
    if (e.key === "-" || e.keyCode === 189) {
      e.preventDefault(); // Tuşa basımı engelle
    }
  };

  return (
    <form id="ClientSpareForm">
      <Dialog
        header={t("Add Resource To Warehouse")}
        visible={addWareHouseDia}
        style={{ width: "30vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          setAddWareHouseDia(false);
        }}
      >
        <TabView>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid" id="ClientSpareFormGrid">
              <div className="field col-12 md:col-12" id="ClientSpareFormSuppliersBox">
                <CustomContactData
                  fieldLabel="Supplier"
                  name="supplier"
                  placeholder={t("Select Person")}
                  control={control}
                  errors={errors}
                  data={data?.supplier}
                // className="required"
                />
              </div>

              <div className="field col-12 md:col-12" id="ClientSpareFormSpareAmountBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientSpareFormSpareAmountTitle">
                  {t("Spare Amount")}
                </h5>
                <InputText
                  id="ClientSpareFormSpareAmountInputText"
                  type="number"
                  keyfilter="int"
                  autoComplete="off"
                  {...register("amount")}
                  style={{ width: "100%" }}
                  min={1}
                  onKeyDown={handleKeyDown}
                />
                <p style={{ color: "red" }} id="ClientSpareFormSpareAmountErrorMsg">
                  {errors.amount?.message}
                </p>
              </div>

              <div className="field col-12 md:col-12">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Location Type")}</h5>
                <Controller
                  name="locationType"
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.value);
                        setSelectedLocationType(e.value);
                      }}
                      options={locationTypes}
                      optionLabel="name"
                      optionValue="code"
                      placeholder={t("Select Location Type")}
                      style={{ width: "100%" }}
                      emptyMessage={t("No Data Found")}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.locationType?.message}</p>
              </div>

              {selectedLocationType === "warehouse" && (
                <div className="field col-12 md:col-12">
                  <CustomWarehouse
                    fieldLabel={t("Warehouse")}
                    name="warehouse"
                    placeholder={t("Select Warehouse")}
                    control={control}
                    errors={errors}
                    data={data?.warehouse}
                    className=""
                  />
                </div>
              )}

              {selectedLocationType === "structure" && (
                <div className="field col-12 md:col-12" id="SpaceBox">
                  <CustomLocation
                    fieldLabel={t("Structure")}
                    name="structure"
                    placeholder={t("Select Structure")}
                    control={control}
                    errors={errors}
                    setSelectedSpace={setSelectedStructure}
                    setSelectedStructureLabel={setSelectedStructureLabel}
                  />
                </div>
              )}
            </div>
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default AddResourceToWareHouse;
