import { yupResolver } from "@hookform/resolvers/yup";
import { t } from "i18next";
import { TabPanel, TabView } from "primereact/tabview";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../app/hook";
import { SignumGeneralDialog } from "../../../components/SignumComponents/SignumGeneralDialog";
import { useCreateSchedulerMutation } from "../../../graphql/mutations/workorder/maintenanceScheduler.mutations.hooks";
import {
  useCreateSupportPlanMutation,
  useRollbackSupportPlanCreationMutation,
  useUpdateSupportPlanMutation,
} from "../../../graphql/mutations/workorder/support.mutations.hooks";
import { useAddChecksToSupportNodesMutation } from "../../../graphql/mutations/workorder/supportCheckItem.mutation.hooks";
import { useSupportMainQuery } from "../../../graphql/queries/workorder/supportIdGet.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import MaintenanceService from "../../../services/maintenance";
import { SchedulerSupportTab } from "../components/SchedulerSupportTab";
import { CheckListsSupportTabForm } from "./CheckListsSupportTabForm";
import { GeneralSupportTabForm } from "./GeneralSupportTabForm";
import { convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";

interface Params {
  addDia: any;
  setAddDia: any;
  editDia: any;
  setEditDia: any;
  submitted: any;
  setSubmitted: any;
  shouldRefetch: any;
  setShouldRefetch: any;
  selectedSupportPlanning: any;
}
export const SupportServicesForm = ({
  addDia,
  setAddDia,
  editDia,
  setEditDia,
  submitted,
  setSubmitted,
  shouldRefetch,
  setShouldRefetch,
  selectedSupportPlanning,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [data, setData] = useState<any>();
  const scopeOfSupport = [
    { name: t("Component"), key: "0", value: "Component" },
    { name: t("Location"), key: "1", value: "Location" },
    // { name: t("System"), key: "2", value: "System" },
  ];
  let language = localStorage.getItem("i18nextLng")?.toString();

  const [selectedScope, setSelectedScope] = useState<any>(scopeOfSupport[0]);
  const [scopeData, setScopeData] = useState<any[]>([]);
  const [checkListsData, setCheckListsData] = useState<any>([]);
  const [schedulerData, setSchedulerData] = useState<any>([]);
  const [checkItemsWithSchedule, setCheckItemsWithSchedule] = useState<any>([]);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [files, setFiles] = useState<any[]>([]);
  const [scheduleValues, setScheduleValues] = useState<any>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [startDate, setStartDate] = useState();
  const [endDate, setEndDate] = useState();
  const [savedComponentsTypeId, setSavedComponentsTypeId] = useState<Number>(0);

  const schema = yup.object({
    name: yup
      .string()
      .required(t("This field is required"))
      .min(2, t("This field accepts min 3 characters"))
      .max(50, t("This field accepts max 50 characters")),
    //category: yup.string().required(t("This field is required")),
    workflow: yup.object().required(t("This field is required")).nullable(),
    startDate: yup.string().required(t("This field is required")),
    endDate: yup.string().required(t("This field is required")),
    supportType: yup.object().required(t("This field is required")).nullable(),
    //supportPriority: yup.object().required(t("This field is required")).nullable(),
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  const [
    createSchedulerMutation,
    {
      // data: addSchedulerData,
      loading: addSchedulerLoading,
      error: addSchedulerError,
    },
  ] = useCreateSchedulerMutation();

  const [
    createSupportPlanMutation,
    { data: createSupportData, loading: createSupportLoading, error: createSupportError },
  ] = useCreateSupportPlanMutation({
    variables: {
      createSupportInput: {
        name: null,
        description: null,
        woCategory: null,
        priority: null,
      },
    },
  });

  const [
    addChecksToSupportNodesMutation,
    {
      // data: addCheckListData,
      loading: addCheckListLoading,
      error: addCheckListError,
    },
  ] = useAddChecksToSupportNodesMutation({
    variables: {
      addChecksToSupportNodesInput: {
        checkLists: [
          {
            checklist: {
              id: 0,
              labels: ["CheckList"],
            },
            scheduleUID: "",
          },
        ],
        support: {
          id: 0,
          labels: ["SupportMains"],
        },
      },
    },
  });

  const [rollbackSupportPlanCreationMutation, { data: rollBackData, loading, error }] =
    useRollbackSupportPlanCreationMutation({
      variables: {
        workSpaceSupportMainId: undefined,
      },
    });

  useEffect(() => {
    if (addCheckListLoading) {
      setShouldRefetch(true);
    }
  }, [addCheckListLoading]);

  // let filteredDocFiles = files.filter((e: any) => e?.type.split("/")[0] === "application");
  // let filteredImageFiles = files.filter((e: any) => e?.type.split("/")[0] === "image");

  const rollBackMutation = (id: number) => {
    rollbackSupportPlanCreationMutation({
      variables: { workSpaceSupportMainId: id },
    })
      .then((res: any) => {
        toast?.current?.show({
          severity: "info",
          summary: t("Rollback Run"),
          detail: t("Rollback run successfully"),
        }); //todo remove after test
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Rollback Error"),
          detail: addSchedulerError || error.message,
        });
      });
  };
  const convertDate = (originalDate: any) => {
    const formattedDate = new Date(originalDate);
    return formattedDate;
  };
  //! to get all support data by KEY
  const {
    data: supportSelectedData,
    loading: supportSelectedLoading,
    error: supportSelectedError,
    refetch: supportSelectDataRefetch,
  } = useSupportMainQuery({
    variables: {
      where: {
        isDeleted: false,
        key: selectedSupportPlanning?.key,
      },
      willBeAppliedToFacilityStructuresConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      willBeAppliedToComponentsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      willBeAppliedToSystemConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      }
    },
  });
  useEffect(() => {
    supportSelectDataRefetch();
  }, [selectedSupportPlanning]);

  // Get Component information
  const allComponentReferenceIds = useMemo(() => {
    return supportSelectedData?.supportMainNodes?.[0]?.SupportMain?.flatMap((plan: any) => {
      return (
        plan?.Components?.[0]?.willBeAppliedToComponentsConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [supportSelectedData]);

  const { data: componentData, loading: componentLoading } = useGetAssetComponentsByIdMultiple(
    allComponentReferenceIds || [],
  );

  // Get Space information

  const allFacilityStructureReferenceIds = useMemo(() => {
    return supportSelectedData?.supportMainNodes?.[0]?.SupportMain?.flatMap((plan: any) => {
      return (
        plan?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructuresConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [supportSelectedData]);

  const { data: spaceData, loading: spaceLoading } = useGetSpacesByIdMultiple(allFacilityStructureReferenceIds || []);

  useEffect(() => {
    let data = supportSelectedData?.supportMainNodes?.[0]?.SupportMain?.[0];
    if (editDia) {
      data &&
        Object.entries(data).map(([key, value]) => {
          setValue(key, value);

          if (key === "tags") {
            setValue("tag", value);
          }
          // else if (key === "woCategory") {
          //   setValue("category", value);
          // }
          else if (key === "SupportType") {
            let foundTypeByLanguage = value.find((item: any) => item.language === language);

            let newObj = Object.fromEntries(
              Object.entries(foundTypeByLanguage).filter(([key, value]) => key !== "language"),
            );

            setValue("supportType", newObj);
          } else if (key === "responsibleUser") {
            setValue("responsibleUser", value?.[0]?.referenceId);
          } else if (key === "WorkSpaceSupportMains") {
            setValue("workflow", {
              id: value[0].workFlows[0]?.id,
              labels: value[0].workFlows[0]?.labels,
              name: value[0].workFlows[0]?.name,
            });
          } else if (key === "startDate") {
            setValue("startDate", convertToLocalDateTimeFromUTCForCalendar(value, "Turkey"));
          } else if (key === "endDate") {
            setValue("endDate", convertToLocalDateTimeFromUTCForCalendar(value, "Turkey"));
          }

          // else if (key === "prioritiy") {
          //   const foundPriorityByLanguage = value.find((item: any) => item.language === language);
          //   setValue("supportPriority", foundPriorityByLanguage.code);
          //   setValue("priority", foundPriorityByLanguage.code);
          //}
          else if (key === "Components" && data?.scopeType === "component") {
            setSelectedScope(scopeOfSupport[0]);
            setSavedComponentsTypeId(value?.[0]?.willBeAppliedToComponents?.[0]?.componentOriginal?.properties?.type);

            // let realComponents = value?.[0]?.willBeAppliedToComponents?.map((item: any) => {
            //   return {
            //     description: item?.componentOriginal?.properties?.description || "",
            //     id: item?.componentOriginal?.properties?.id || 0,
            //     labels: item?.componentOriginal?.labels || [],
            //     images: item?.componentOriginal?.properties?.images || [],
            //     documents: item?.componentOriginal?.properties?.documents || [],
            //     name: item?.componentOriginal?.properties?.name || "",
            //     tag: item?.componentOriginal?.properties?.tag || "",
            //   };
            // });

            if(!componentData?.length) {
              setScopeData([]);
              return;
            }

            let realComponents: any = componentData;

            setScopeData(realComponents);
          } else if (key === "FacilityStructures" && data?.scopeType === "location") {
            setSelectedScope(scopeOfSupport[1]);

            // let realLocations = value?.[0]?.willBeAppliedToFacilityStructures?.map((item: any) => {
            //   return {
            //     ...item?.facilityStructureOriginal?.properties,
            //     id: item?.facilityStructureOriginal?.id || 0,
            //   };
            // });

            if(!spaceData?.length) {
              setScopeData([]);
              return;
            }
            
            let realLocations: any = [spaceData?.[0]?.space];
            setScopeData(realLocations);
          } else if (key === "Systems" && data?.scopeType === "system") {
            setSelectedScope(scopeOfSupport[2]);

            let realSystems = value?.[0]?.willBeAppliedToSystem?.map((item: any) => {
              return {
                ...item?.SystemOriginal?.properties,
                id: item?.SystemOriginal?.identity?.low || 0,
              };
            });

            setScopeData(realSystems);
          }
        });
    }
  }, [editDia, supportSelectedData, spaceData, componentData]);

  const [updateSupportPlanMutation, { data: updateDataSupport, loading: loadingDataSupport, error: errorDataSupport }] =
    useUpdateSupportPlanMutation({
      variables: {
        updateSupportPlanInput: {},
      },
    });

  const updateSupportPlan = async (supportPlanParams: any) => {
    const filesInput = {
      id: supportSelectedData?.supportMainNodes?.[0].SupportMain?.[0]?.WorkSpaceSupportMains?.[0]?.id,
      key: supportSelectedData?.supportMainNodes?.[0].SupportMain?.[0]?.WorkSpaceSupportMains?.[0]?.key,
      labels: ["WorkSpaceSupportMain"],
    };
    const formData: any = new FormData();

    for (let i = 0; i < files.length; i++) {
      formData.append("documents", files[i]);
    }

    formData.append("body", JSON.stringify(filesInput));
    supportSelectDataRefetch();
    if (files.length > 0) {
      MaintenanceService.addFiles(formData)
        .then(async (res) => {
          supportSelectDataRefetch();
          setFiles([]);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }

    updateSupportPlanMutation({ variables: supportPlanParams })
      .then((resMain: any) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Support Plan Updated Successfully"),
          life: 3000,
        });

        setEditDia(false);
        resetAllFormValues();
        setShouldRefetch(true);
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Support Plan Update Error"),
          //detail: updateSupportError || error.message,
        });
      });
  };

  const createSupportPlan = (supportPlanParams: any) => {
    createSupportPlanMutation({ variables: supportPlanParams })
      .then((resMain: any) => {
        const filesInput = {
          id: +resMain?.data?.createSupportPlan?.id,
          labels: resMain?.data?.createSupportPlan?.labels,
          key: resMain?.data?.createSupportPlan?.key,
        };
        const formData: any = new FormData();

        for (let i = 0; i < files.length; i++) {
          formData.append("documents", files[i]);
        }

        formData.append("body", JSON.stringify(filesInput));
        supportSelectDataRefetch();

        if (files.length > 0) {
          MaintenanceService.addFiles(formData)
            .then(async (res) => {
              supportSelectDataRefetch();
              setFiles([]);
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
            });
        }

        schedulerData?.map((scheduler: any) => {
          createSchedulerMutation({
            variables: {
              createSchedulerInput: {
                ...scheduler,
                supportPlan: {
                  id: +resMain?.data?.createSupportPlan?.id,
                  labels: resMain?.data?.createSupportPlan?.labels,
                },
                workspace: {
                  id: Number(defaultWorkSpace.id),
                  labels: defaultWorkSpace.labels,
                },
              },
            },
          })
            .then((res: any) => {
              let addChecksInput = {
                addChecksToSupportNodesInput: {
                  checkLists: [...checkItemsWithSchedule],
                  support: {
                    id: +resMain?.data?.createSupportPlan?.id,
                    labels: resMain?.data?.createSupportPlan?.labels,
                  },
                },
              };

              addChecksToSupportNodesMutation({ variables: addChecksInput })
                .then((res: any) => {
                  setShouldRefetch(false);
                  toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: t("Support Plan Created Successfully"),
                    life: 3000,
                  });
                  setAddDia(false);
                  resetAllFormValues();
                })
                .catch((error: any) => {
                  toast?.current?.show({
                    severity: "error",
                    // summary: t("Check List Tab Error")
                    summary: t("Support Plan Create Error"),
                    detail: addCheckListError || error.message,
                  });
                  rollBackMutation(+resMain?.data?.createSupportPlan?.id);
                });
            })
            .catch((error: any) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Support Plan Create Error"),
                // detail: addSchedulerError || error.message, //! in this way we can not get the error message correctly at the second time we enter the same wrong values.
                detail: error.message,
              });
              rollBackMutation(+resMain?.data?.createSupportPlan?.id);
            });
        });
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Support Plan Create Error"),
          detail: createSupportError || error.message,
        });
      });
  };

  function toLocalISOString(date: Date) {
    const pad = (number: number) => (number < 10 ? "0" : "") + number;

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1); // Aylar 0'dan başlar, bu yüzden +1 ekliyoruz
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
    const milliseconds = (date.getMilliseconds() / 1000).toFixed(3).slice(2, 5);

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}Z`;
  }

  const onSubmit = async (data: any) => {
    let scopeArr;
    if (selectedScope.value === "System") {
      scopeArr = scopeData.map((scope) => {
        return {
          id: +`${scope.id}`,
          labels: [scope.className],
        };
      });
    }
    if (selectedScope.value === "Location") {
      scopeArr = scopeData.map((scope) => {
        return {
          id: +`${scope.id}`,
          labels: [scope.nodeType],
        };
      });
    }
    if (selectedScope.value === "Component") {
      scopeArr = scopeData.map((scope) => {
        return {
          id: +`${scope.id}`,
          labels: ["Component"],
        };
      });
    }

    // get the common Params
    let commonParams = {
      name: data.name,
      description: data.description,
      supportCategory: editDia
        ? { code: data?.supportType?.code }
        : {
            //todo
            id: data?.supportType?.id,
            labels: data?.supportType?.labels,
          },
      priority: editDia
        ? { code: data?.supportPriority?.code }
        : {
            //todo
            // id: Number(data?.supportPriority?.id),
            labels: data?.supportPriority?.labels,
            code: data?.supportPriority?.code,
          },
      woCategory: data.category,
      [selectedScope.value.toLowerCase()]: scopeArr,
      workspace: {
        id: Number(defaultWorkSpace.id),
        labels: defaultWorkSpace.labels,
      },
      workflow: {
        id: Number(data?.workflow?.id),
        labels: data?.workflow?.labels,
      },
      tags: data?.tag,
      // startDate: toLocalISOString(new Date(data.startDate)),
      // endDate: toLocalISOString(new Date(data.endDate)),

      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),

      responsibleUser: editDia
        ? { id: data.responsibleUser }
        : {
            labels: ["User"],
            id: data.responsibleUser,
          },
    };

    let createSupportPlanParams = {
      createSupportInput: commonParams,
    };

    let updateSupportPlanParams = {
      updateSupportPlanInput: {
        ...commonParams,
        id: supportSelectedData?.supportMainNodes?.[0].SupportMain?.[0]?.id,
      },
    };

    if (editDia) {
      updateSupportPlan(updateSupportPlanParams);
    } else {
      createSupportPlan(createSupportPlanParams);
    }
  };
  const resetAllFormValues = () => {
    reset({
      name: "",
      workspace: "",
      workflow: "",
      description: "",
      supportType: "",
      category: "",
      supportPriority: "",
      responsibleUser: "",
      startDate: "",
      endDate: "",
      tag: [],
    });

    setScopeData([]);
    setCheckItemsWithSchedule([]);
    setSchedulerData([]);
    setCheckListsData([]);
    setSelectedScope(scopeOfSupport[0]);
    setActiveIndex(0);
    setScheduleValues([]);
  };
  const checkGeneralSelection = () => {
    //check if name and category are not empty
    if (
      watch("name") === "" ||
      watch("name") === null ||
      watch("category") === "" ||
      watch("category") === null ||
      watch("workflow") === "" ||
      watch("workflow") === null ||
      //watch("workflow") === null ||
      watch("supportPriority") === null ||
      watch("supportPriority") === "" ||
      watch("supportType") === null ||
      watch("supportType") === ""
    ) {
      return false;
    } else {
      return true;
    }
  };

  const checkSchedulerSelection = () => {
    //check if scheduler is not empty
    if (schedulerData?.length === 0) {
      return false;
    } else {
      return true;
    }
  };

  const checkCheckListSelection = () => {
    //check if checklist is not empty and each checklist has a schedule

    if (checkItemsWithSchedule?.length === 0) {
      return false;
    } else {
      return checkItemsWithSchedule.every((checkItem: any) => {
        return checkItem?.checklist?.id !== null && checkItem?.scheduleUID !== undefined;
      });
    }
  };



  useEffect(() => {
    if (editDia && supportSelectedData) {
      const previewSchedulerList =
        supportSelectedData?.supportMainNodes?.[0]?.SupportMain?.[0]?.WorkSpaceSupportMains?.[0].previewScheduler;
      if (previewSchedulerList && Array.isArray(previewSchedulerList)) {
        const mappedSchedulerData = previewSchedulerList.map((item) => ({
          name: item.name,
          startDate: item.planStartDate,
          endDate: item.planEndDate,
          recurrenceType: item.recurrenceType,
          dailyOccurrenceTime: item.recurrenceType == 'DAILY' ? item.dailyOccurrenceTime : item.timeString,
          id: item.id,
          subSchedule: Array.isArray(item.subSchedule)
            ? item.subSchedule.map((sub) => ({
              id: sub.id,
              oneTimeOccurrenceDateTime: sub.oneTimeOccurrenceDateTime,
            }))
            : [],
        }));

        setSchedulerData(mappedSchedulerData);
      }

      if (Array.isArray(previewSchedulerList)) {
        const combinedCheckLists = previewSchedulerList.reduce((acc: any[], schedule: any) => {
          const checkLists = Array.isArray(schedule?.CheckList) ? schedule.CheckList : [];

          const mappedCheckLists = checkLists.map((checklistItem: any) => ({

            id: checklistItem?.id,
            labels: checklistItem?.labels || ["CheckList"],
            name: checklistItem?.name,
            scheduleID: schedule.id,
          }));

          return [...acc, ...mappedCheckLists];
        }, []);
        setCheckListsData(combinedCheckLists);
      }

    }
  }, [selectedSupportPlanning, editDia, supportSelectedData]);



  return (
    <form>
      <SignumGeneralDialog
        title={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="task-header-title mt-2">
              {editDia ? t("Edit Support Service Plan") : addDia && t("Add Support Service Plan")}
            </span>
          </div>
        )}
        show={editDia ? editDia : addDia && addDia}
        setShow={addDia ? setAddDia : setEditDia}
        dialogStyle={{ width: "73.57143rem", height: "43.2143rem" }}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
          setFiles([]);
          resetAllFormValues();
        }}
        handleSubmit={() => {
          if (!checkGeneralSelection()) {
            setActiveIndex(0);
          }
          setSubmitted(true);
        }}
        submitButtonLoading={createSupportLoading || addSchedulerLoading || addCheckListLoading}
        {...(editDia === false
          ? { submitButtonDisabled: !checkCheckListSelection() || !checkSchedulerSelection() }
          : {})}
      >
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header={t("General")}>
            <GeneralSupportTabForm
              supportSelectedData={supportSelectedData}
              setSubmitted={setSubmitted}
              register={register}
              setScopeData={setScopeData}
              scopeData={scopeData}
              selectedScope={selectedScope}
              setSelectedScope={setSelectedScope}
              errors={errors}
              control={control}
              setFiles={setFiles}
              scopeOfMaintenance={scopeOfSupport}
              setStartDate={setStartDate}
              setEndDate={setEndDate}
            ></GeneralSupportTabForm>
          </TabPanel>
          <TabPanel header={t("Scheduler")}>
            <SchedulerSupportTab
              addDia={addDia}
              setAddDia={setAddDia}
              selectedSupportPlanning={selectedSupportPlanning}
              editDia={editDia}
              setEditDia={setEditDia}
              schedulerData={schedulerData}
              setSchedulerData={setSchedulerData}
              register={register}
              endDate={endDate}
              startDate={startDate}
              workspace={{
                id: Number(defaultWorkSpace.id),
                labels: defaultWorkSpace.labels,
              }}
            ></SchedulerSupportTab>
          </TabPanel>
          <TabPanel header={t("Check List")}>
            <CheckListsSupportTabForm
              schedulerData={schedulerData}
              checkItemsWithSchedule={checkItemsWithSchedule}
              setCheckItemsWithSchedule={setCheckItemsWithSchedule}
              checkListsData={checkListsData}
              setCheckListsData={setCheckListsData}
              scheduleValues={scheduleValues}
              setScheduleValues={setScheduleValues}
              editDia={editDia}
              setEditDia={setEditDia}
            ></CheckListsSupportTabForm>
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};
