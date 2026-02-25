import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { useAppSelector } from "@/app/hook";
import { Button } from "primereact/button";
import { useUpdateSitesMutation } from "@/graphql/mutations/site/addSite.mutation.general.hooks";
import useToast from "@/hooks/useToast";
import { ProgressSpinner } from "primereact/progressspinner";
import { Dropdown } from "primereact/dropdown";
import cities from "../data/turkey-cities";
import { validateTurkishTaxNumber } from "@/utils/validation.utils";

interface Params {
  siteListData: any;
  siteListLoading: boolean;
  siteListRefetch: () => void;
}
interface Neighborhood {
  name: string;
  code?: string;
}
interface District {
  name: string;
  neighborhoods: Neighborhood[];
}
interface County {
  name: string;
  districts: District[];
}
interface City {
  name: string;
  plate?: number;
  counties: County[];
}

export const AdministrationInfo = ({ siteListData, siteListLoading, siteListRefetch }: Params) => {
  const params = useParams();
  const siteId = params.id || "";
  const language = useAppSelector((state) => state.language.language);
  const { toast } = useToast();
  const [neighborhood, setNeighbourhood] = useState<string[]>([]);

  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(100, t("This field accepts max 100 characters")),
    managementTitle: yup
      .string()
      .required(t("This field is required"))
      .max(100, t("This field accepts max 100 characters")),
    taxOffice: yup.string().required(t("This field is required")).max(100, t("This field accepts max 100 characters")),
    taxNumber: yup.string().required(t("This field is required")).max(20, t("This field accepts max 20 characters")),
    email1: yup.string().email(t("Invalid email format")).max(100, t("This field accepts max 100 characters")),
    phone1: yup.string().max(20, t("This field accepts max 20 characters")),
    email2: yup.string().email(t("Invalid email format")).max(100, t("This field accepts max 100 characters")),
    phone2: yup.string().max(20, t("This field accepts max 20 characters")),
    contractorCompany: yup.string().max(100, t("This field accepts max 100 characters")),
    transferDate: yup.date().nullable().typeError(t("This field is required")).required(t("This field is required")),
    ownerShipStartDate: yup
      .date()
      .nullable()
      .typeError(t("This field is required"))
      .required(t("This field is required")),
    city: yup.string().required(t("This field is required")),
    district: yup.string().required(t("This field is required")),
    neighborhood: yup.string().required(t("This field is required")),
    // street: yup.string().required(t("This field is required")),
    // doorNumber: yup.string().required(t("This field is required")),
  });

  const today = new Date();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
    watch,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const toDateOrNull = (input: unknown) => {
    if (!input) return null;

    if (typeof input === "string") {
      const dmy = input.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (dmy) {
        const dd = Number(dmy[1]);
        const mm = Number(dmy[2]) - 1;
        const yyyy = Number(dmy[3]);
        const dt = new Date(yyyy, mm, dd);
        return isNaN(dt.getTime()) ? null : dt;
      }
    }

    const dt = new Date(input as any);
    return isNaN(dt.getTime()) ? null : dt;
  };

  useEffect(() => {
    if (!siteListData?.sites?.[0]) return;

    setValue("name", siteListData?.sites[0]?.name);
    setValue("managementTitle", siteListData?.sites[0]?.managementTitle || "");
    setValue("taxOffice", siteListData?.sites[0]?.taxOffice || "");
    setValue("taxNumber", siteListData?.sites[0]?.taxNumber || "");
    setValue("email1", siteListData?.sites[0]?.emails?.[0] || "");
    setValue("email2", siteListData?.sites[0]?.emails?.[1] || "");
    setValue("phone1", siteListData?.sites[0]?.phoneNumbers?.[0] || "");
    setValue("phone2", siteListData?.sites[0]?.phoneNumbers?.[1] || "");
    setValue("ownerShipStartDate", toDateOrNull(siteListData?.sites[0]?.ownerShipStartDate));
    setValue("transferDate", toDateOrNull(siteListData?.sites[0]?.transferDate));
    setValue("contractorCompany", siteListData?.sites[0]?.contractorCompany || "");

    setValue("city", siteListData?.sites[0]?.city);

    setValue("district", siteListData?.sites[0]?.district);
    setValue("neighborhood", siteListData?.sites[0]?.neighborhood);
    setValue("avenue", siteListData?.sites[0]?.avenue);
    setValue("street", siteListData?.sites[0]?.street);
    setValue("postalCode", siteListData?.sites[0]?.postalCode);
    setValue("doorNumber", siteListData?.sites[0]?.doorNumber);
  }, [siteListData, setValue]);

  const [updateSitesMutation, {}] = useUpdateSitesMutation();

  const onSubmit = async (data: any) => {
    const { code: cityCode = "", districts } = cities.find((c) => c.city === data.city) || {};
    const districtCode = districts?.find((d) => d.district === data.district)?.districtCode || "";
    const newAdministrationInfos = {
      managementTitle: data.managementTitle,
      taxOffice: data.taxOffice,
      taxNumber: data.taxNumber,
      transferDate: data.transferDate,
      ownerShipStartDate: data.ownerShipStartDate,
      emails: [data.email1, data.email2],
      phoneNumbers: [data.phone1, data.phone2],
      contractorCompany: data.contractorCompany,
      avenue: data.avenue,
      city: data.city,
      cityCode: cityCode.toString(),
      district: data.district,
      districtCode: districtCode.toString(),
      neighborhood: data.neighborhood,
      postalCode: data.postalCode,
      doorNumber: data.doorNumber,
      street: data.street,
    };

    const updateInput = {
      update: newAdministrationInfos,
      where: {
        uid: siteListData?.sites[0]?.uid || "",
      },
    };

    try {
      await updateSitesMutation({ variables: updateInput });
      await siteListRefetch();
      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Site updated successfully"),
        life: 3000,
      });
    } catch (error) {
      console.error("Error updating site:", error);
    }
  };

  return (
    <>
      {" "}
      {siteListLoading ? (
        <div className="form-spinner" id="SpinnerBox">
          <ProgressSpinner />
        </div>
      ) : (
        <form id="ClientComponentForm" onSubmit={handleSubmit(onSubmit)}>
          <div className="card formgrid grid" id="ClientComponentFormGrid">
            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("SiteName")}
              </h6>
              <InputText
                className="required p-inputtext-sm"
                disabled={true}
                defaultValue={siteListData?.sites[0]?.name || ""}
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
              />
              <p style={{ color: "red" }}>{errors.name?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Management Title")}
              </h6>
              <InputText
                className="required p-inputtext-sm"
                autoComplete="off"
                {...register("managementTitle")}
                style={{ width: "100%" }}
                defaultValue={data?.managementTitle || ""}
              />
              <p style={{ color: "red" }}>{errors.managementTitle?.message}</p>
            </div>

            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Tax Office")}
              </h6>
              <InputText
                className="required p-inputtext-sm"
                autoComplete="off"
                {...register("taxOffice")}
                style={{ width: "100%" }}
                defaultValue={data?.taxOffice || ""}
              />
              <p style={{ color: "red" }}>{errors.taxOffice?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Tax Number")}
              </h6>
              <InputText
                className="required p-inputtext-sm"
                autoComplete="off"
                {...register("taxNumber")}
                style={{ width: "100%" }}
                defaultValue={data?.taxNumber || ""}
                maxLength={10}
              />
              <p style={{ color: "red" }}>{errors.taxNumber?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Condominium Ownership Start Date")}
              </h6>
              <Controller
                name="ownerShipStartDate"
                control={control}
                defaultValue={
                  siteListData?.sites?.[0]?.ownerShipStartDate
                    ? new Date(siteListData?.sites[0]?.ownerShipStartDate)
                    : null
                }
                render={({ field }) => (
                  <Calendar
                    dateFormat="dd/mm/yy"
                    inputClassName="integrated-input required"
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
                    showTime={false}
                    showButtonBar
                    locale={language}
                    hideOnDateTimeSelect
                    onChange={(e) => {
                      field.onChange(e.value ?? null);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.ownerShipStartDate?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Management Termination / Transfer Date")}
              </h6>
              <Controller
                name="transferDate"
                defaultValue={
                  siteListData?.sites?.[0]?.transferDate ? new Date(siteListData?.sites[0]?.transferDate) : null
                }
                control={control}
                render={({ field }) => (
                  <Calendar
                    dateFormat="dd/mm/yy"
                    inputClassName="integrated-input required"
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
                    minDate={today}
                    showTime={false}
                    showButtonBar
                    locale={language}
                    hideOnDateTimeSelect={true}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.transferDate?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Email Address")}-1</h6>
              <InputText
                className="p-inputtext-sm"
                type="email"
                placeholder="example@email.com"
                autoComplete="off"
                {...register("email1")}
                style={{ width: "100%" }}
                defaultValue={data?.email1 || ""}
              />
              <p style={{ color: "red" }}>{errors.email1?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Phone")}-1</h6>
              <InputText
                className="p-inputtext-sm"
                placeholder="+90 5xx xxx xx xx"
                autoComplete="off"
                {...register("phone1")}
                style={{ width: "100%" }}
                defaultValue={data?.phone1 || ""}
              />
              <p style={{ color: "red" }}>{errors.phone1?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Email Address")}-2</h6>
              <InputText
                className="p-inputtext-sm"
                type="email"
                placeholder="example@email.com"
                autoComplete="off"
                {...register("email2")}
                style={{ width: "100%" }}
                defaultValue={data?.email2 || ""}
              />
              <p style={{ color: "red" }}>{errors.email2?.message}</p>
            </div>
            <div className="field col-12 md:col-6">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Phone")}-2</h6>
              <InputText
                className="p-inputtext-sm"
                placeholder="+90 5xx xxx xx xx"
                autoComplete="off"
                {...register("phone2")}
                style={{ width: "100%" }}
                defaultValue={data?.phone2 || ""}
              />
              <p style={{ color: "red" }}>{errors.phone2?.message}</p>
            </div>
            <div className="field col-12 md:col-12">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Contractor Company")}</h6>
              <InputText
                className="p-inputtext-sm"
                autoComplete="off"
                {...register("contractorCompany")}
                style={{ width: "100%" }}
                defaultValue={data?.contractorCompany || ""}
              />
              <p style={{ color: "red" }}>{errors.contractorCompany?.message}</p>
            </div>

            <div className="field col-12 md:col-12" style={{ border: "1px solid #dee2e6" }}></div>
            <div className="field col-12 md:col-12">
              <h5 className="required">{t("Address")}</h5>{" "}
            </div>
            <div className="field col-12 md:col-4">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("City")}
              </h6>
              <Controller
                name="city"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    {...field}
                    onChange={(e) => field.onChange(e.value)}
                    options={cities.map((c) => c.city)}
                    placeholder={t("Select a city")}
                    className="w-full"
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.city?.message}</p>
            </div>
            <div className="field col-12 md:col-4">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("District")}
              </h6>

              <Controller
                name="district"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    {...field}
                    onChange={(e) => field.onChange(e.value)}
                    options={cities.find((c) => c.city === watch("city"))?.districts.map((d) => d.district) || []}
                    placeholder={t("Select a district")}
                    className="w-full"
                  />
                )}
              />

              <p style={{ color: "red" }}>{errors.district?.message}</p>
            </div>
            <div className="field col-12 md:col-4">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Neighbourhood")}
              </h6>
              <InputText
                className="required p-inputtext-sm"
                autoComplete="off"
                {...register("neighborhood")}
                style={{ width: "100%" }}
                defaultValue={data?.neighborhood || ""}
              />
              <p style={{ color: "red" }}>{errors.neighborhood?.message}</p>
            </div>

            <div className="field col-12 md:col-3">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Avenue")}
              </h6>
              <InputText
                className="p-inputtext-sm"
                autoComplete="off"
                {...register("avenue")}
                style={{ width: "100%" }}
                defaultValue={data?.avenue || ""}
              />
              {/* <p style={{ color: "red" }}>{errors.avenue?.message}</p> */}
            </div>
            <div className="field col-12 md:col-3">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("street")}
              </h6>
              <InputText
                className="p-inputtext-sm"
                autoComplete="off"
                {...register("street")}
                style={{ width: "100%" }}
                defaultValue={data?.street || ""}
              />
              {/* <p style={{ color: "red" }}>{errors.street?.message}</p> */}
            </div>

            <div className="field col-12 md:col-3">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Postal Code")}</h6>
              <InputText
                className="p-inputtext-sm"
                autoComplete="off"
                {...register("postalCode")}
                style={{ width: "100%" }}
                defaultValue={data?.postalCode || ""}
              />
              <p style={{ color: "red" }}>{errors.postalCode?.message}</p>
            </div>
            <div className="field col-12 md:col-3">
              <h6 style={{ marginBottom: "0.5em" }}>{t("Door Number")}</h6>
              <InputText
                className="p-inputtext-sm"
                autoComplete="off"
                {...register("doorNumber")}
                style={{ width: "100%" }}
                defaultValue={data?.doorNumber || ""}
              />
              {/* <p style={{ color: "red" }}>{errors.doorNumber?.message}</p> */}
            </div>

            <div className="field col-12 md:col-12" style={{ textAlign: "right" }}>
              <Button type="submit"> {t("Save")} </Button>
            </div>
          </div>
        </form>
      )}
    </>
  );
};
