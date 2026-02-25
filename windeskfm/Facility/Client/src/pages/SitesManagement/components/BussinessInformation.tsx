import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { FormDropdown, FormCalendar, FormInputGroup } from "@/components/FormComponents/FormField";
import { useSiteBusinessInformationsQuery } from "@/graphql/queries/site/siteBusinessInformation.queries.general.hooks";
import { useCreateSiteBusinessInformationsMutation } from "@/graphql/mutations/site/createSiteBussinessInformation.mutation.general.hooks";
import { useUpdateSiteBusinessInformationsMutation } from "@/graphql/mutations/site/updateSiteBusinessInformation.mutation.general.hooks";
import { ManagementTypeEnum, ManagementRegionEnum, HeatingMethodEnum } from "@/graphql/types/site.generalTypes";
import useToast from "@/hooks/useToast";
import { useEmployeesGuideQuery } from "@/graphql/queries/employee/employeeGuide.queries.general.hooks";

interface BusinessInformationFormData {
  managementType: string;
  managementRegion: string;
  heatingMethod: string;
  responsiblePersonnel: string;
  meterReadingCompany: string;
  elevatorMaintenanceCompany: string;
  securityCompany: string;
  lawOffice: string;
  besCompany: string;
  landscapeArea: string;
  firstKeyDeliveryDate: Date | null;
  siteManager: string;
}

interface Props {
  siteListData: any;
}

// GraphQL LocalDateTime için: YYYY-MM-DDTHH:mm:ss
function toLocalDateTimeString(date: Date | null): string | undefined {
  if (!date) return undefined;
  return date.toISOString().replace("Z", "").split(".")[0];
}

export const BussinessInformation = ({ siteListData }: Props) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const siteId = siteListData?.sites[0]?.uid;

  const {
    data: employeeData,
    loading: employeesLoading,
    error,
  } = useEmployeesGuideQuery({
    variables: {
      where: {
        isActive: true,
        isDeleted: false,
        // workSpaces_ALL: { referenceId: siteId }, //TO DO YMR employee workspace'e bağlandığında açılacak
      },
    },
    fetchPolicy: "cache-and-network",
  });

  // Enum dropdownlar (hardcoded)
  const managementTypes = [
    { name: "TOKİ", code: "TOKI" },
    { name: "Emlak Konut", code: "EMLAK_KONUT" },
    { name: "Özel Site", code: "OZEL_SITE" },
    { name: "Boğaziçi Devir", code: "BOGAZICI_DEVIR" },
    { name: "Yerel Yönetimler", code: "LOCAL_ADMINISTRATION" },
    { name: "Çevre ve Şehircilik Bakanlığı", code: "MINISTRY_OF_ENVIRONMENT" },
    { name: "Emlak Planlama ve Pazarlama", code: "EMLAK_PLANLAMA" },
    { name: "AFAD", code: "AFAD" },
  ];
  const managementRegions = [
    { name: "Akdeniz", code: "MEDITERRANEAN" },
    { name: "Doğu Anadolu", code: "EASTERN_ANATOLIA" },
    { name: "Ege", code: "AEGEAN" },
    { name: "Güneydoğu Anadolu", code: "SOUTHEASTERN_ANATOLIA" },
    { name: "İç Anadolu", code: "CENTRAL_ANATOLIA" },
    { name: "Karadeniz", code: "BLACK_SEA" },
    { name: "Marmara", code: "MARMARA" },
  ];
  const heatingMethods = [
    { name: "Doğalgaz", code: "NATURAL_GAS" },
    { name: "Kömürlü", code: "COAL_HEATING" },
    { name: "Bireysel (Kombi)", code: "INDIVIDUAL_COMBI_BOILER" },
  ];

  const mapEmployeeToOption = (employee: any) => ({
    name: `${employee.firstName} ${employee.lastName}`,
    code: employee.uid,
  });
  const personnelList = employeeData?.employees.map(mapEmployeeToOption) || [];

  const companies = [
    { name: "ABC Company", code: "abc_company" },
    { name: "XYZ Holding", code: "xyz_holding" },
    { name: "DEF Ltd", code: "def_ltd" },
  ];
  const lawOffices = [
    { name: "Yilmaz Law Office", code: "yilmaz_law" },
    { name: "Demir & Partners", code: "demir_partners" },
    { name: "Kaya Law", code: "kaya_law" },
  ];

  const schema = yup.object({
    managementType: yup.string().required(t("This field is required")),
    managementRegion: yup.string().required(t("This field is required")),
    heatingMethod: yup.string().required(t("This field is required")),
    responsiblePersonnel: yup.string().required(t("This field is required")),
  });

  const {
    data: businessInfoData,
    loading: businessInfoLoading,
    refetch: refetchBusinessInfo,
  } = useSiteBusinessInformationsQuery({
    variables: { where: { Site: { uid: siteId } } },
    skip: !siteId,
  });

  const [createBusinessInfo] = useCreateSiteBusinessInformationsMutation();
  const [updateBusinessInfo] = useUpdateSiteBusinessInformationsMutation();

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<BusinessInformationFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      managementType: "",
      managementRegion: "",
      heatingMethod: "",
      responsiblePersonnel: "",
      meterReadingCompany: "",
      elevatorMaintenanceCompany: "",
      securityCompany: "",
      lawOffice: "",
      besCompany: "",
      landscapeArea: "",
      firstKeyDeliveryDate: null,
      siteManager: "",
    },
  });

  // Query'den gelen veriyi forma set et
  useEffect(() => {
    if (businessInfoData?.siteBusinessInformations?.[0]) {
      const info = businessInfoData.siteBusinessInformations[0];
      reset({
        managementType: info.managementType ?? "",
        managementRegion: info.managementRegion ?? "",
        heatingMethod: info.heatingMethod ?? "",
        responsiblePersonnel: info.responsiblePersonnel ?? "",
        meterReadingCompany: info.meterReadingCompany ?? "",
        elevatorMaintenanceCompany: info.elevatorMaintenanceCompany ?? "",
        securityCompany: info.securityCompany ?? "",
        lawOffice: info.legalOffice ?? "",
        besCompany: info.besCompany ?? "",
        landscapeArea: info.landscapeArea ? String(info.landscapeArea) : "",
        firstKeyDeliveryDate: info.firstKeyDeliveryDate ? new Date(info.firstKeyDeliveryDate) : null,
        siteManager: info.siteManager ?? "",
      });
    }
  }, [businessInfoData, reset]);

  const onSubmit = async (formData: BusinessInformationFormData) => {
    const info = businessInfoData?.siteBusinessInformations?.[0];
    const input = {
      managementType: formData.managementType as ManagementTypeEnum,
      managementRegion: formData.managementRegion as ManagementRegionEnum,
      heatingMethod: formData.heatingMethod as HeatingMethodEnum,
      responsiblePersonnel: formData.responsiblePersonnel,
      meterReadingCompany: formData.meterReadingCompany,
      elevatorMaintenanceCompany: formData.elevatorMaintenanceCompany,
      securityCompany: formData.securityCompany,
      legalOffice: formData.lawOffice,
      besCompany: formData.besCompany,
      landscapeArea: formData.landscapeArea ? parseFloat(formData.landscapeArea) : undefined,
      firstKeyDeliveryDate: toLocalDateTimeString(formData.firstKeyDeliveryDate),
      siteManager: formData.siteManager,
      Site: { connect: { where: { node: { uid: siteId } } } },
      VirtualEmployeeManager: {
        connectOrCreate: [
          {
            where: {
              node: {
                uid: formData.siteManager,
              },
            },
            onCreate: {
              node: {
                referenceId: formData.siteManager,
              },
            },
          },
        ],
      },

      VirtualEmployeeResponsible: {
        connectOrCreate: [
          {
            where: {
              node: {
                uid: formData.responsiblePersonnel,
              },
            },
            onCreate: {
              node: {
                referenceId: formData.responsiblePersonnel,
              },
            },
          },
        ],
      },
    };

    try {
      if (!info) {
        await createBusinessInfo({ variables: { input: [input] } });
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Business information created successfully"),
        });
      } else {
        await updateBusinessInfo({ variables: { where: { uid: info.uid }, update: input } });
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Business information updated successfully"),
        });
      }
      await refetchBusinessInfo();
    } catch (e) {
      toast?.current?.show({ severity: "error", summary: t("Error"), detail: t("An error occurred") });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="formgrid grid">
        <FormDropdown
          label={t("Management Type")}
          name="managementType"
          control={control}
          error={errors.managementType}
          required
          options={managementTypes}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormDropdown
          label={t("Management Region")}
          name="managementRegion"
          control={control}
          error={errors.managementRegion}
          required
          options={managementRegions}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormDropdown
          label={t("Heating Method")}
          name="heatingMethod"
          control={control}
          error={errors.heatingMethod}
          required
          options={heatingMethods}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormDropdown
          label={t("Responsible Personnel")}
          name="responsiblePersonnel"
          control={control}
          error={errors.responsiblePersonnel}
          required
          options={personnelList}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormDropdown
          label={t("Meter Reading Company")}
          name="meterReadingCompany"
          control={control}
          options={companies}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormDropdown
          label={t("Elevator Maintenance Company")}
          name="elevatorMaintenanceCompany"
          control={control}
          options={companies}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormDropdown
          label={t("Security Company")}
          name="securityCompany"
          control={control}
          options={companies}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormDropdown
          label={t("Law Office")}
          name="lawOffice"
          control={control}
          options={lawOffices}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormDropdown
          label={t("BES Company")}
          name="besCompany"
          control={control}
          options={companies}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <FormInputGroup
          label={t("Landscape Area")}
          name="landscapeArea"
          control={control}
          placeholder="0"
          addon="m²"
          colSize="col-6"
        />
        <FormCalendar
          label={t("First Key Delivery Date")}
          name="firstKeyDeliveryDate"
          control={control}
          colSize="col-6"
        />
        <FormDropdown
          label={t("Site Manager")}
          name="siteManager"
          control={control}
          options={personnelList}
          colSize="col-6"
          placeholder={t("Select")}
        />
        <div className="field col-12" style={{ textAlign: "right", marginTop: "1rem" }}>
          <Button
            label={t("Save")}
            icon="pi pi-check"
            type="submit"
            className="p-button-sm"
            loading={businessInfoLoading}
          />
        </div>
      </div>
    </form>
  );
};
