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

import CustomContactData from "@/components/CustomContactData/CustomContactData";
import CustomWarehouse from "@/components/CustomWarehouse/CustomWarehouse";
import { useSpareAddToWareHouseMutation } from "@/graphql/mutations/asset/spare.mutation.hooks";
import useToast from "@/hooks/useToast";
import CustomWarehouseLocation from "@/components/CustomWarehouseLocation/CustomWarehouseLocation";

interface Params {
  addWareHouseDia: boolean;
  setAddWareHouseDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedNodeKey: string;
  selectedNodeId: string;
  sparesDataRefetch: () => void;
}

const AddSpareToWareHouse = ({
  addWareHouseDia,
  setAddWareHouseDia,
  selectedNodeKey,
  selectedNodeId,
  sparesDataRefetch,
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
    count: yup
      .number()
      .transform((value, originalValue) => {
        return originalValue.trim() === "" ? undefined : value;
      })
      .required(t("This field is required"))
      .min(1, t("Count cannot be less than 1"))
      .positive(),
    supplier: yup.string().required(t("This field is required")),
    locationType: yup.string().required(t("This field is required")),
    warehouse: yup
      .string()
      .when("locationType", { is: "warehouse", then: yup.string().required(t("This field is required")) }),
    location: yup
      .string()
      .when("locationType", { is: "structure", then: yup.string().required(t("This field is required")) }),
  };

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

  const [spareAddToWareHouseMutation, { loading: spareAddToWareHouseLoading, error: spareAddToWareHouseError }] =
    useSpareAddToWareHouseMutation({
      variables: {
        spareAddToWareHouseInput: {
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
    let newNode: any = {};

    newNode = {
      spareAddToWareHouseInput: {
        id: selectedNodeId,
        labels: ["Spare"],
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
        count: Number(data?.count),
        externalNode: false,
      },
    };

    spareAddToWareHouseMutation({ variables: newNode })
      .then((res) => {
        if (res?.errors) {
          throw res.errors;
        }
        setAddWareHouseDia(false);
        sparesDataRefetch();

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Spare Added To Warehouse Successfully"),
          life: 3000,
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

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
            // setSelectedLocationType("");
            // reset({
            //   id: "",
            //   labels: "",
            //   structure: {
            //     id: "",
            //     label: "",
            //   },
            //   supplier: "",
            //   count: "",
            //   externalNode: "",
            // });
          }}
          autoFocus
          loading={spareAddToWareHouseLoading ? true : false}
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
        header={t("Add Spare To Warehouse")}
        visible={addWareHouseDia}
        style={{ width: "30vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          setAddWareHouseDia(false);
          setSelectedLocationType("");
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
                  required="required"
                  className="text-sm font-medium line-height-1"
                />
              </div>

              <div className="field col-12 md:col-12" id="ClientSpareFormSpareAmountBox">
                <h5
                  className="text-sm font-medium line-height-1"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientSpareFormSpareAmountTitle"
                >
                  {t("Spare Amount")}
                </h5>
                <Controller
                  name="count"
                  control={control}
                  render={({ field }) => (
                    <InputText
                      {...field}
                      id="ClientSpareFormSpareAmountInputText"
                      className="required"
                      type="number"
                      keyfilter="int"
                      autoComplete="off"
                      style={{ width: "100%" }}
                      min={1}
                      onEmptied={() => {
                        field.onChange(1);
                      }}
                      onKeyDown={handleKeyDown}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.count?.message}</p>
              </div>

              {/* <div className="field col-12 md:col-12">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Location Type")}
                </h5>
                <Controller
                  name="locationType"
                  control={control}
                  defaultValue=""
                  render={({ field }) => (
                    <Dropdown
                      {...field}
                      value={field.value ?? ""}
                      className="required"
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
              </div> */}

              {/* {selectedLocationType === "warehouse" && (
                <div className="field col-12 md:col-12">
                  <CustomWarehouse
                    fieldLabel={t("Warehouse")}
                    name="warehouse"
                    placeholder={t("Select Warehouse")}
                    control={control}
                    errors={errors}
                    data={data?.warehouse}
                    required="required"
                    className="text-sm font-medium line-height-1"
                  />
                </div>
              )} */}

              <div className="field col-12 md:col-12" id="SpaceBox">
                <CustomWarehouseLocation
                  fieldLabel={t("Structure")}
                  name="location"
                  placeholder={t("Select Location")}
                  control={control}
                  errors={errors}
                  setSelectedSpace={setSelectedStructure}
                  setSelectedStructureLabel={setSelectedStructureLabel}
                  required="required"
                  className="text-sm font-medium line-height-1"
                />
              </div>
            </div>
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default AddSpareToWareHouse;
