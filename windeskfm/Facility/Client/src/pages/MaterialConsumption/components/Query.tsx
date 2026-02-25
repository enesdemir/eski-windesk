import React, { useEffect, useState } from "react";
import useToast from "../../../hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { t } from "i18next";
import ConsumptionService from "../../../services/consumption";
import WarehouseService from "../../../services/warehouse";

interface Params {
  requestData: any;
  setQueryMaterials: (data: any) => void;
}

const Query = React.forwardRef(({ requestData, setQueryMaterials }: Params, ref: React.Ref<any>) => {
  const { toast } = useToast();
  const [wareHousesLoading, setWareHousesLoading] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);

  const [warehouses, setWarehouses] = useState<any[]>([]);

  const schema = yup.object({
    superSet: yup.string().required("Super Set is required"),
    warehouse: yup.string().required("Warehouse is required"),
  });

  const {
    register,
    handleSubmit,
    // watch,
    // reset,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = (data: any) => {
    ConsumptionService.queryMaterials(
      {
        wareHouseId: data.warehouse,
        filterLabel: data.superSet,
      },
      {
        page: 1,
        limit: 1000,
        orderBy: "ASC"
      },
    )
      .then((res) => {
        console.log(res.data);
        setQueryMaterials(res.data.children.map((item:any)=>({...item,warehouseId:data.warehouse,warehouseName:res.data.name,superSet:data.superSet})));
      })
      .catch((err: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const superSets = [
    { label: t("Spare"), value: "Spare" },
    { label: t("Resource"), value: "Resource" },
    { label: t("Component"), value: "Component" },
  ];

  useEffect(() => {
    getWareHouses();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getWareHouses = async () => {
    WarehouseService.getAllWarehouses({
      page: 1,
      limit: 1000,
    })
      .then((res) => {
        console.log(res.data);

        setWarehouses(res.data.children.map((item: any) => ({ label: item.name, value: item.id })));
      })
      .catch((err: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Error"),
          life: 3000,
        });
      });
    setWarehouses([]);
    setWareHousesLoading(false);
  };

  return (
    <div
      style={{
        backgroundColor: "#f8f9fa",
        border: "1px solid #dee2e6",
        borderRadius: "4px",
      }}
      className="field col-12 md:col-12"
    >
      <form onSubmit={handleSubmit(onSubmit)} style={{ width: "100%", overflow: "auto" }}>
        <p>{t("Query")}</p>
        <div style={{ display: "flex" }}>
          <div className="field" style={{ width: "100%" }}>
            <Controller
              defaultValue={[]}
              {...register("warehouse")}
              name="warehouse"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value || []}
                  options={warehouses}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  placeholder={wareHousesLoading ? t("Loading...") : t("Select Warehouse")}
                  style={{ width: "100%" }}
                  emptyMessage={t("No Data Found")}

                />
              )}
            />
            <p style={{ color: "red" }}>{errors.warehouse?.message}</p>
          </div>
          <div className="field" style={{ width: "100%" }}>
            {/* <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Request Type")}</h5> */}
            <Controller
              defaultValue={""}
              control={control}
              {...register("superSet")}
              render={({ field }) => (
                <Dropdown
                  value={field.value || ""}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  options={superSets}
                  style={{ width: "100%" }}
                  placeholder={t("Select Super Set")}
                  emptyMessage={t("No Data Found")}
                />
              )}
            />

            <p style={{ color: "red" }}>{errors.superSet?.message}</p>
          </div>

          <div>
            <Button
              type="submit"
              value="Submit"
              icon="pi pi-check"
              label={t("Query")}
              className="p-button-sm"
              style={{ marginLeft: "1rem" }}
              onClick={() => handleSubmit(onSubmit)()}
              loading={loading}
              disabled={requestData?.status !== "New"}
            />
          </div>
        </div>
      </form>
    </div>
  );
});

export default Query;
