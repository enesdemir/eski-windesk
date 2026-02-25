import { yupResolver } from "@hookform/resolvers/yup";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useCreateSubSlaMutation, useUpdateSlaMutation } from "@/graphql/mutations/workorder/sla.mutation.hooks";
import useToast from "@/hooks/useToast";
import { SubSLATable } from "../components/SubSLATable";
import BlockStateForm from "./BlockStateForm";
import SLATab from "./SLATab";
import CalculationValueForm from "./CalculationValueForm";
import { SLAType } from "@/Enums/Workorder/workorder.enum";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  editDia: boolean;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  SLARefetch: () => void;
  selectedUpdateSLA: any;
}

const EditSLAForm = ({ editDia, setEditDia, SLARefetch, selectedUpdateSLA }: Params) => {
  const [newItems, setNewItems] = useState<any>([]);
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const isShowCalculationForm = useFeatureFlag("sla_calculation_value");

  const getSchema = (isShowCalculationForm: boolean) =>
    yup.object({
      name: yup.string().max(50, t("This field accepts max {{count}} characters", { count: 50 })).required(t("This field is required")),
      parentOfWorkFlow: yup.string().required(t("This field is required")),

      slaType: yup
        .string()
        .nullable()
        .when([], {
          is: () => isShowCalculationForm,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      categoryProtocolCode: yup
        .string()
        .nullable()
        .when([], {
          is: () => isShowCalculationForm,
          then: (schema) =>
            schema
              .max(100, t("This field accepts max {{count}} characters", { count: 100 }))
              .required(t("This field is required"))
              .typeError(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      performanceParameter: yup
        .string()
        .nullable()
        .when([], {
          is: () => isShowCalculationForm,
          then: (schema) =>
            schema
              .max(150, t("This field accepts max {{count}} characters", { count: 150 }))
              .required(t("This field is required"))
              .typeError(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      performanceParameterDescription: yup
        .string()
        .nullable()
        .when([], {
          is: () => isShowCalculationForm,
          then: (schema) =>
            schema
              .max(1000, t("This field accepts max {{count}} characters", { count: 1000 }))
              .required(t("This field is required"))
              .typeError(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      service: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.ServiceDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      importanceLevel: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.ServiceDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      heClass: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.ServiceDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      hysClass: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.ServiceDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      hdsClass: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.ServiceDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      areaClass: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.UsageDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      keClass: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.UsageDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      kysClass: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.UsageDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      kdsClass: yup
        .string()
        .nullable()
        .when(["slaType"], {
          is: (slaType: string) => isShowCalculationForm && slaType === SLAType.UsageDeficiency,
          then: (schema) => schema.required(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),

      performanceParameterTitle: yup
        .string()
        .nullable()
        .when([], {
          is: () => isShowCalculationForm,
          then: (schema) =>
            schema
              .max(150, t("This field accepts max {{count}} characters", { count: 150 }))
              .required(t("This field is required"))
              .typeError(t("This field is required")),
          otherwise: (schema) => schema.notRequired(),
        }),
      // formulaPenaltyRate: yup
      //   .string()
      //   .nullable()
      //   .when([], {
      //     is: () => isShowCalculationForm,
      //     then: (schema) => schema.required(t("This field is required")),
      //     otherwise: (schema) => schema.notRequired(),
      //   }),
      // formulaErrorScore: yup
      //   .string()
      //   .nullable()
      //   .when([], {
      //     is: () => isShowCalculationForm,
      //     then: (schema) => schema.required(t("This field is required")),
      //     otherwise: (schema) => schema.notRequired(),
      //   }),
    });

  const schema = getSchema(isShowCalculationForm);

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const allSlaValues = useWatch({
    control,
  });

  const [updateSlaMutation, { data: SLAUpdateData, loading: SLAUpdateLoading, error: SLAUpdateError }] =
    useUpdateSlaMutation();

  const [createSubSlaMutation, { data: createSubSlaData, loading: createSubSlaLoading, error: createSubSlaError }] =
    useCreateSubSlaMutation();

  const onSubmit = async (data: any) => {
    let selectedGroupIds = selectedGroups.map((group) => group.id);
    selectedGroupIds = selectedGroupIds.map(String);

    let blockStates = data?.blockStates?.length > 0 ? data?.blockStates.map(String) : [];

    let updateSLA: any = {};

    updateSLA = {
      id: data?.id,
      name: data?.name,
      parentOfWorkFlow: data?.parentOfWorkFlow?.toString(),
      isActive: data?.isActive,
      // canExtendTime: data?.canExtendTime,
      // slaApprover: selectedGroupIds,
      blockStates: blockStates,
      categoryProtocolCode: data?.categoryProtocolCode,
      performanceParameter: data?.performanceParameter,
      performanceParameterDescription: data?.performanceParameterDescription,
      slaType: data?.slaType,
      service: data?.slaType === SLAType.ServiceDeficiency ? data?.service : undefined,
      importanceLevel: data?.slaType === SLAType.ServiceDeficiency ? data?.importanceLevel : undefined,
      hysClass: data?.slaType === SLAType.ServiceDeficiency ? data?.hysClass : undefined,
      hdsClass: data?.slaType === SLAType.ServiceDeficiency ? data?.hdsClass : undefined,
      heClass: data?.slaType === SLAType.ServiceDeficiency ? data?.heClass : undefined,
      areaClass: data?.slaType === SLAType.UsageDeficiency ? data?.areaClass : undefined,
      keClass: data?.slaType === SLAType.UsageDeficiency ? data?.keClass : undefined,
      kysClass: data?.slaType === SLAType.UsageDeficiency ? data?.kysClass : undefined,
      kdsClass: data?.slaType === SLAType.UsageDeficiency ? data?.kdsClass : undefined,
      performanceParameterTitle: data?.performanceParameterTitle,
      formula: [data?.formulaPenaltyRate?.toString(), data?.formulaErrorScore?.toString()],
    };

    let params: any = {};

    params = {
      updateSlaInput: {
        ...updateSLA,
      },
    };

    let subSLAs: any = [];

    subSLAs = newItems.map((item: any) => {
      return {
        parentOfSla: selectedUpdateSLA?.id.toString(),
        name: item?.name,
        startState: item?.startState?.id.toString(),
        endState: item?.endState?.id.toString(),
        time: item?.time,
        calendarOfSubSla: item?.calendarOfSubSla?.id.toString(),
        subSlaType: item?.subSlaType,
        canExtendTime: item?.canExtendTime,
        subSlaApprover: item?.subSlaApprover?.map((group: any) => group?.id.toString()),
        hasEscalation: item?.hasEscalation,
        escalationTime: item?.escalationTime,
      };
    });

    let newSubSLAs: any = {};

    updateSlaMutation({ variables: params })
      .then((resSLA) => {
        setEditDia(false);
        SLARefetch();

        if (subSLAs.length > 0) {
          newSubSLAs = {
            createSubSlaInput: subSLAs,
          };

          createSubSlaMutation({ variables: newSubSLAs })
            .then((resSubSLA) => {})
            .catch((error) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: error.response ? error.response.data.message : error.message,
              });
            });
        }

        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("SLA is updated"),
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

  const handleFormSubmit = () => {
    handleSubmit(onSubmit, (errors) => {
      const slaTabFields = ["name", "parentOfWorkFlow"];
      const calculationTabFields = [
        "slaType",
        "categoryProtocolCode",
        "performanceParameter",
        "performanceParameterDescription",
        "service",
        "importanceLevel",
        "heClass",
        "hysClass",
        "hdsClass",
        "areaClass",
        "keClass",
        "kysClass",
        "kdsClass",
        "performanceParameterTitle",
        "formulaPenaltyRate",
        "formulaErrorScore",
      ];
      const blockStateFields = ["blockStates"];

      const hasErrorInSlaTab = slaTabFields.some((field) => errors[field]);
      const hasErrorInCalculationTab = calculationTabFields.some((field) => errors[field]);
      const hasErrorInBlockStateTab = blockStateFields.some((field) => errors[field]);

      if (hasErrorInSlaTab) {
        setActiveIndex(0);
      } else if (hasErrorInCalculationTab && isShowCalculationForm) {
        setActiveIndex(3);
      } else if (hasErrorInBlockStateTab) {
        setActiveIndex(2);
      }
    })();
  };

  return (
    <form>
      <SignumGeneralDialog
        title={editDia === true ? t("Edit SLA") : ""}
        show={editDia === true ? editDia : false}
        setShow={setEditDia}
        dialogStyle={{ width: "60rem" }}
        handleSubmit={handleFormSubmit}
        submitButtonLoading={SLAUpdateLoading || createSubSlaLoading}
      >
        <TabView renderActiveOnly={false} activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header={t("SLA")}>
            {SLAUpdateLoading === false ? (
              <SLATab
                register={register}
                errors={errors}
                control={control}
                setValue={setValue}
                selectedUpdateSLA={selectedUpdateSLA}
                selectedGroups={selectedGroups}
                setSelectedGroups={setSelectedGroups}
              />
            ) : (
              <div className="form-spinner h-auto">
                <ProgressSpinner />
              </div>
            )}
          </TabPanel>
          <TabPanel header={t("Sub SLA")}>
            <SubSLATable newItems={newItems} setNewItems={setNewItems} selectedUpdateSLA={selectedUpdateSLA} />
          </TabPanel>
          <TabPanel header={t("Pause States")}>
            <BlockStateForm
              errors={errors}
              control={control}
              setValue={setValue}
              selectedUpdateSLA={selectedUpdateSLA}
            />
          </TabPanel>
          {isShowCalculationForm && (
            <TabPanel header={t("Calculation Values")}>
              <CalculationValueForm
                register={register}
                errors={errors}
                control={control}
                setValue={setValue}
                selectedUpdateSLA={selectedUpdateSLA}
                allSlaValues={allSlaValues}
              />
            </TabPanel>
          )}
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default EditSLAForm;
