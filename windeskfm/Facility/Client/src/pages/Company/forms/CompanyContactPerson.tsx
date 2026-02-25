import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import useToast from "@/hooks/useToast";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Button } from "primereact/button";
import { useCompaniesQuery } from "@/graphql/queries/site/company.queries.general.hooks";
import { useUpdateCompaniesMutation } from "@/graphql/queries/site/updateCompany.queries.general.hooks";
import { InputText } from "primereact/inputtext";
import { SignumGeneralDialog } from "@/components/SignumComponents";

interface Params {
  companyUid: null | any;
  contactPersonUid: null | any;
  editDia: boolean;
  addDia: boolean;
  setEditDia: (value: boolean) => void;
  setAddDia: (value: boolean) => void;
  refetch: () => void;
}

interface ContactPersonFormData {
  jobTitle: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone?: string;
}

export const CompanyContactPerson = ({
  companyUid,
  contactPersonUid,
  editDia,
  addDia,
  setEditDia,
  setAddDia,
  refetch,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();

  const schema = yup.object({
    firstName: yup.string().required(t("This field is required")),
    lastName: yup.string().required(t("This field is required")),
    phone: yup.string().max(12).required(t("This field is required")),
    email: yup.string().email(t("Please enter a valid email address")).nullable(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
  } = useForm<ContactPersonFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      ...data,
    },
  });

  const {
    data: selectedItem,
    loading: selectedItemLoading,
    error,
  } = useCompaniesQuery({
    variables: {
      where: { uid: companyUid || "" },
      companyContactPersonWhere2: { uid: contactPersonUid || "", isDeleted: false },
    },
  });

  const [
    updateCompaniesMutation,
    { data: updatedCompanyData, loading: updatedCompanyLoading, error: updatedCompanyError },
  ] = useUpdateCompaniesMutation();

  useEffect(() => {
    const companyContactPerson = selectedItem?.companies?.[0].CompanyContactPerson[0];
    if (companyContactPerson) {
      reset({
        jobTitle: companyContactPerson.jobTitle || "",
        firstName: companyContactPerson.firstName || "",
        lastName: companyContactPerson.lastName || "",
        email: companyContactPerson.email || "",
        phone: companyContactPerson.phone || "",
      });
    }
  }, [selectedItem, reset]);

  useEffect(() => {
    setData(selectedItem?.companies[0].CompanyContactPerson[0]);
  }, [selectedItem]);

  const onEditSubmit = async (formValues: any) => {
    try {
      await updateCompaniesMutation({
        variables: {
          where: { uid: companyUid || "" },
          update: {
            CompanyContactPerson: [
              {
                update: {
                  node: {
                    email: formValues.email,
                    firstName: formValues.firstName,
                    lastName: formValues.lastName,
                    phone: formValues.phone,
                    jobTitle: formValues.jobTitle,
                  },
                },
                where: { node: { uid: contactPersonUid || "" } },
              },
            ],
          },
        },
      });

      toast.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("The company contact person was updated successfully"),
        life: 3000,
      });
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to update the company contact person"),
        life: 3000,
      });
    } finally {
      refetch();
      setEditDia(false);
    }
  };
  const onSubmit = async (formValues: any) => {
    try {
      await updateCompaniesMutation({
        variables: {
          where: { uid: companyUid || "" },
          update: {
            CompanyContactPerson: [
              {
                create: [
                  {
                    node: {
                      email: formValues.email,
                      firstName: formValues.firstName,
                      lastName: formValues.lastName,
                      phone: formValues.phone,
                      jobTitle: formValues.jobTitle,
                    },
                  },
                ],
              },
            ],
          },
        },
      });

      toast.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("The company contact person was updated successfully"),
        life: 3000,
      });
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to update the company contact person"),
        life: 3000,
      });
    } finally {
      refetch();
      setAddDia(false);
    }
  };

  return (
    <form id="CompanyForm">
      <SignumGeneralDialog
        title={editDia ? t("Edit Company Contact Person") : addDia ? t("Add Company Contact Person") : ""}
        show={true}
        handleFormClose={() => {
          setAddDia(false);
          setEditDia(false);
        }}
        handleSubmit={addDia ? handleSubmit(onSubmit) : editDia ? handleSubmit(onEditSubmit) : undefined}
        submitButtonLoading={updatedCompanyLoading}
      >
        <div className="formgrid grid">
          <div className="field col-12 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Name")}
            </h5>
            <InputText
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("firstName")}
              style={{ width: "100%" }}
              defaultValue={data?.firstName || ""}
              className="required"
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.firstName?.message}
            </p>
          </div>

          <div className="field col-12 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Surname")}
            </h5>
            <InputText
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("lastName")}
              style={{ width: "100%" }}
              defaultValue={data?.lastName || ""}
              className="required"
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.lastName?.message}
            </p>
          </div>

          <div className="field col-12 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Email")}
            </h5>
            <InputText
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("email")}
              style={{ width: "100%" }}
              defaultValue={data?.email || ""}
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.email?.message}
            </p>
          </div>
          <div className="field col-12 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Phone")}
            </h5>
            <InputText
              placeholder="+90 5xx xxx xx xx"
              maxLength={12}
              autoComplete="off"
              {...register("phone")}
              style={{ width: "100%" }}
              defaultValue={data?.phone || ""}
            />
            <p style={{ color: "red" }}>{errors.phone?.message}</p>
          </div>

          <div className="field col-12 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Job Title")}
            </h5>
            <InputText
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("jobTitle")}
              style={{ width: "100%" }}
              defaultValue={data?.jobTitle || ""}
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.jobTitle?.message}
            </p>
          </div>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};
