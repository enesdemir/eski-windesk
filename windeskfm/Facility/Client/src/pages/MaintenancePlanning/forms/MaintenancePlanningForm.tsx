import { yupResolver } from "@hookform/resolvers/yup";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import env from "@env";

import { useAppSelector } from "../../../app/hook";
import { SignumGeneralDialog } from "../../../components/SignumComponents";
import {
  useCreateMaintenancePlanMutation,
  useRollbackMaintenancePlanCreationMutation,
  useUpdateMaintenancePlanMutation,
} from "../../../graphql/mutations/workorder/maintenance.mutation.hooks";
import { useAddChecksToMaintenanceNodesMutation } from "../../../graphql/mutations/workorder/maintenanceCheckItem.mutations.hooks";
import { useCreateSchedulerMutation } from "../../../graphql/mutations/workorder/maintenanceScheduler.mutations.hooks";
import { useMaintenanceMainNodesForPlanQuery } from "../../../graphql/queries/workorder/maintenanceplan.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import MaintenanceService from "../../../services/maintenance";
import "../styles/maintenancePlaningForm.scss";
import { CheckListsTab } from "./CheckListsTab";
import GeneralTab from "./GeneralTab";
import { SchedulerTab } from "./SchedulerTab";
import { SpareTab } from "./SpareTab";
import { convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";

interface Params {
  addDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  editDia: boolean;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  setSubmitted?: any;
  submitted?: any;
  shouldRefetch: boolean;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  selectedMaintenancePlanning: any;
  setSelectedMaintenancePlanning: any;
}

export const MaintenancePlanningForm = ({
  addDia,
  setAddDia,
  editDia,
  setEditDia,
  setSubmitted,
  submitted,
  shouldRefetch,
  setShouldRefetch,
  selectedMaintenancePlanning,
  setSelectedMaintenancePlanning,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  let language = localStorage.getItem("i18nextLng")?.toString();

  const [data, setData] = useState<any>();

  const scopeOfMaintenance = [
    { name: t("Component"), key: "0", value: "Component" },
    { name: t("Location"), key: "1", value: "Location" },
    // { name: t("System"), key: "2", value: "System" },
  ];
  // Maintenance Planinig create form

  const [selectedScope, setSelectedScope] = useState<any>(scopeOfMaintenance[0]);
  const [scopeData, setScopeData] = useState<any[]>([]);
  const [checkListsData, setCheckListsData] = useState<any>([]);
  const [schedulerData, setSchedulerData] = useState<any>([]);
  const [checkItemsWithSchedule, setCheckItemsWithSchedule] = useState<any>([]);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [files, setFiles] = useState<any[]>([]);
  const [scheduleValues, setScheduleValues] = useState<any>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [startDateGeneral, setStartDateGeneral] = useState();
  const [endDateGeneral, setEndDateGeneral] = useState();
  const [savedComponentsTypeId, setSavedComponentsTypeId] = useState<Number>(0);
  //note: creating and editing plans for the maintenance planning is done in 3 steps: 1- General, 2- Scheduler, 3- CheckList
  //note: after add a new yup validation, you should also add it tothe checkGeneralSelections function contidion inorder to open General tab when requirements are not met
  const schema = yup.object({
    name: yup
      .string()
      .required(t("This field is required"))
      .min(2, t("This field accepts min 3 characters"))
      .max(50, t("This field accepts max 50 characters")),
    // category: yup.string().required(t("This field is required")),
    workflow: yup.object().required(t("This field is required")).nullable(),
    startDate: yup.date().required(t("This field is required")).typeError(t("This field is required")),
    endDate: yup.date().required(t("This field is required")).typeError(t("This field is required")),
    // maintenancePriority: yup.object().required(t("This field is required")).nullable(),
    maintenanceType: yup.object().required(t("This field is required")).nullable(),
  });

  const {
    data: maintenancePlanningInfoData,
    loading: maintenancePlanningInfoLoading,
    error: maintenancePlanningInfoError,
    refetch: maintenancePlanningRefetch,
  } = useMaintenanceMainNodesForPlanQuery({
    variables: {
      where: {
        isDeleted: false,
      },
      maintenanceMainWhere2: { isDeleted: false, key: selectedMaintenancePlanning?.key || "" },
      willBeAppliedToComponentsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      willBeAppliedToFacilityStructuresConnectionWhere2: {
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
    maintenancePlanningRefetch();
  }, [selectedMaintenancePlanning]);

  const convertDate = (originalDate: any) => {
    const formattedDate = new Date(originalDate);
    return formattedDate;
  };

  // Get Component information
  const allComponentReferenceIds = useMemo(() => {
    return maintenancePlanningInfoData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.flatMap((plan: any) => {
      return (
        plan?.Components?.[0]?.willBeAppliedToComponentsConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [maintenancePlanningInfoData]);

  const { data: componentData, loading: componentLoading } = useGetAssetComponentsByIdMultiple(
    allComponentReferenceIds || [],
  );

  // Get Space information

  const allFacilityStructureReferenceIds = useMemo(() => {
    const maintenanceMain = maintenancePlanningInfoData?.maintenanceMainNodes?.[0]?.MaintenanceMain;
    
    const ids = maintenanceMain?.flatMap((plan: any) => {
      const facilityStructures = plan?.FacilityStructures?.[0];
      const edges = facilityStructures?.willBeAppliedToFacilityStructuresConnection?.edges;
      
      // Use node.id instead of referenceId for id_IN query
      return (
        edges
          ?.map((item: any) => item?.node?.id)
          .filter((id) => id !== undefined && id !== null) || []
      );
    });
    return ids;
  }, [maintenancePlanningInfoData]);

  const { data: spaceData, loading: spaceLoading } = useGetSpacesByIdMultiple(allFacilityStructureReferenceIds || []);
  

  useEffect(() => {
    let data = maintenancePlanningInfoData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.[0];
    if (editDia) {
      data &&
        Object.entries(data).map(([key, value]) => {
          setValue(key, value);

          if (key === "tags") {
            setValue("tag", value);
          }
          // else if (key === "woCategory") {
          //   setValue("category", value?.responsibleUser?.[0]?.referenceId);
          // }
          else if (key === "MaintenanceType") {
            const foundTypeByLanguage = value.find((item: any) => item.language === language);
            setValue("maintenanceType", foundTypeByLanguage);
          } else if (key === "responsibleUser") {
            setValue("responsibleUser", value?.[0]?.referenceId);
          } else if (key === "WorkSpaceMaintenanceMains") {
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

          // else if (key === "startDate") {
          //   setValue("startDate", convertDate(value));
          // }
          // else if (key === "endDate") {
          //   setValue("endDate", convertDate(value));
          // }
          else if (key === "Components" && data?.scopeType === "component") {
            setSelectedScope(scopeOfMaintenance[0]);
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
            //     typeId: value?.[0]?.willBeAppliedToComponents?.[0]?.componentOriginal?.properties?.type,
            //   };
            // });

            if (!componentData?.length) {
              setScopeData([]);
              return;
            }

            let realComponents: any = componentData;

            setScopeData(realComponents);
          } else if (key === "FacilityStructures" && data?.scopeType === "location") {
            setSelectedScope(scopeOfMaintenance[1]);
            // Don't set scopeData here, wait for spaceData to load in separate useEffect
          } else if (key === "Systems" && data?.scopeType === "system") {
            setSelectedScope(scopeOfMaintenance[2]);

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
  }, [editDia, maintenancePlanningInfoData, spaceData, componentData, spaceLoading, componentLoading]);

  // Separate useEffect to set scopeData when spaceData loads for location scope
  useEffect(() => {
    if (!editDia || !maintenancePlanningInfoData) return;

    const data = maintenancePlanningInfoData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.[0];
    if (!data || data?.scopeType !== "location") return;

    // Wait for spaceData to load before setting scopeData
    if (spaceLoading) {
      return;
    }

    if (!spaceData?.length) {
      return;
    }

    const facilityStructures = data?.FacilityStructures?.[0];
    if (!facilityStructures?.willBeAppliedToFacilityStructuresConnection?.edges?.length) {
      return;
    }

    // Create a map: space.id -> node.id from FacilityStructures for realNodeId
    const spaceIdToNodeIdMap = new Map<number, number>();
    facilityStructures.willBeAppliedToFacilityStructuresConnection.edges.forEach((edge: any) => {
      const nodeId = edge?.node?.id;
      if (nodeId !== undefined && nodeId !== null) {
        // Since we query by node.id, space.id should match node.id
        spaceIdToNodeIdMap.set(nodeId, nodeId);
      }
    });

    // Map all locations from spaceData and add realNodeId from FacilityStructures node.id
    let realLocations: any = spaceData.map((item: any) => {
      const spaceId = item?.space?.id;
      // realNodeId should be the node.id from FacilityStructures (for matching with getWorkspaceStructures)
      const realNodeId = spaceId ? spaceIdToNodeIdMap.get(spaceId) : undefined;

      const location = {
        ...item?.space,
        id: item?.space?.id,
        nodeType: item?.space?.labels?.[0] || "FacilityStructure",
        realNodeId: realNodeId ? String(realNodeId) : String(spaceId),
      };

      return location;
    });

    setScopeData(realLocations);
  }, [editDia, maintenancePlanningInfoData, spaceData, spaceLoading]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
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
    createMaintenancePlanMutation,
    {
      // data: createMaintenanceData,
      loading: createMaintenanceLoading,
      error: createMaintenanceError,
    },
  ] = useCreateMaintenancePlanMutation({
    variables: {
      createMaintenanceInput: {
        name: null,
        description: null,
        woCategory: null,
        priority: null,
      },
    },
  });

  const [
    updateMaintenancePlanMutation,
    { data: updateMaintenanceData, loading: updateMaintenanceLoading, error: updateMaintenanceError },
  ] = useUpdateMaintenancePlanMutation({
    variables: {
      updateMaintenancePlanInput: {},
    },
  });

  const [
    createSchedulerMutation,
    {
      // data: addSchedulerData,
      loading: addSchedulerLoading,
      error: addSchedulerError,
    },
  ] = useCreateSchedulerMutation();

  const [
    addChecksToMaintenanceNodesMutation,
    {
      // data: addCheckListData,
      loading: addCheckListLoading,
      error: addCheckListError,
    },
  ] = useAddChecksToMaintenanceNodesMutation({
    variables: {
      addChecksToMaintenanceNodesInput: {
        checkLists: [
          {
            checklist: {
              id: 0,
              labels: ["CheckList"],
            },
            scheduleUID: "",
          },
        ],
        maintenance: {
          id: 0,
          labels: ["MaintenanceMains"],
        },
      },
    },
  });

  const [rollbackMaintenancePlanCreationMutation, { data: rollBackData, loading, error }] =
    useRollbackMaintenancePlanCreationMutation({
      variables: {
        workSpaceMaintenanceMainId: undefined,
      },
    });

  const rollBackMutation = (id: number) => {
    rollbackMaintenancePlanCreationMutation({
      variables: { workSpaceMaintenanceMainId: id },
    })
      .then((res: any) => {
        toast?.current?.show({
          severity: "info",
          summary: t("Rollback"),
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

  const createMaintenancePlan = async (maintenancePlanParams: any) => {
    createMaintenancePlanMutation({ variables: maintenancePlanParams })
      .then((resMain: any) => {
        const filesInput = {
          id: +resMain?.data?.createMaintenancePlan?.id,
          labels: resMain?.data?.createMaintenancePlan?.labels,
          key: resMain?.data?.createMaintenancePlan?.key,
        };
        const formData: any = new FormData();

        for (let i = 0; i < files.length; i++) {
          formData.append("documents", files[i]);
        }

        formData.append("body", JSON.stringify(filesInput));
        maintenancePlanningRefetch();
        if (files.length > 0) {
          MaintenanceService.addFiles(formData)
            .then(async (res) => {
              maintenancePlanningRefetch();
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
                maintenancePlan: {
                  id: +resMain?.data?.createMaintenancePlan?.id,
                  labels: resMain?.data?.createMaintenancePlan?.labels,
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
                addChecksToMaintenanceNodesInput: {
                  checkLists: [...checkItemsWithSchedule],
                  maintenance: {
                    id: +resMain?.data?.createMaintenancePlan?.id,
                    labels: resMain?.data?.createMaintenancePlan?.labels,
                  },
                },
              };

              addChecksToMaintenanceNodesMutation({ variables: addChecksInput })
                .then((res: any) => {
                  // setShouldRefetch(false);
                  toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: t("Maintenance Plan Created Successfully"),
                    life: 3000,
                  });
                  setAddDia(false);
                  resetAllFormValues();
                  setShouldRefetch(true);
                  setFiles([]);
                })
                .catch((error: any) => {
                  toast?.current?.show({
                    severity: "error",
                    // summary: t("Check List Tab Error")
                    summary: t("Maintenance Plan Create Error"),
                    detail: addCheckListError || error.message,
                  });
                  rollBackMutation(+resMain?.data?.createMaintenancePlan?.id);
                });
            })
            .catch((error: any) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Maintenance Plan Create Error"),
                // detail: addSchedulerError || error.message, //! in this way we can not get the error message correctly at the second time we enter the same wrong values.
                detail: error.message,
              });
              rollBackMutation(+resMain?.data?.createMaintenancePlan?.id);
            });
        });
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Maintenance Plan Create Error"),
          detail: createMaintenanceError || error.message,
        });
      });
  };

  const updateMaintenancePlan = async (maintenancePlanParams: any) => {
    updateMaintenancePlanMutation({ variables: maintenancePlanParams })
      .then((resMain: any) => {
        const filesInput = {
          id: maintenancePlanningInfoData?.maintenanceMainNodes?.[0].MaintenanceMain?.[0]
            ?.WorkSpaceMaintenanceMains?.[0].id,
          key: maintenancePlanningInfoData?.maintenanceMainNodes?.[0].MaintenanceMain?.[0]
            ?.WorkSpaceMaintenanceMains?.[0].key,
          labels: ["WorkSpaceMaintenanceMain"],
        };
        const formData: any = new FormData();

        for (let i = 0; i < files.length; i++) {
          formData.append("documents", files[i]);
        }

        formData.append("body", JSON.stringify(filesInput));
        maintenancePlanningRefetch();
        if (files.length > 0) {
          MaintenanceService.addFiles(formData)
            .then(async (res) => {
              maintenancePlanningRefetch();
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

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Maintenance Plan Updated Successfully"),
          life: 3000,
        });

        setEditDia(false);
        resetAllFormValues();
        setShouldRefetch(true);
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Maintenance Plan Update Error"),
          detail: updateMaintenanceError || error.message,
        });
      });
  };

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
    let commonParams = {
      name: data.name,
      description: data.description,
      maintenanceCategory: editDia
        ? { code: data?.maintenanceType?.code }
        : {
          //todo
          id: data?.maintenanceType?.id,
          labels: data?.maintenanceType?.labels,
        },
      // priority: editDia
      //   ? { code: data?.maintenancePriority?.code }
      //   : {
      //     //todo
      //     labels: data?.maintenancePriority?.labels,
      //     code: data?.maintenancePriority?.code,
      //   },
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
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),

      responsibleUser: editDia
        ? { id: data.responsibleUser }
        : {
          labels: ["User"],
          id: data.responsibleUser,
        },
    };

    let createMaintenancePlanParams = {
      createMaintenanceInput: commonParams,
    };

    let updateMaintenancePlanParams = {
      updateMaintenancePlanInput: {
        ...commonParams,
        id: maintenancePlanningInfoData?.maintenanceMainNodes?.[0].MaintenanceMain?.[0]?.id,
      },
    };
    if (editDia) {
      updateMaintenancePlan(updateMaintenancePlanParams);
    } else {
      createMaintenancePlan(createMaintenancePlanParams);
    }
  };

  const resetAllFormValues = () => {
    reset({
      name: "",
      workspace: "",
      workflow: "",
      description: "",
      maintenanceType: "",
      category: "",
      maintenancePriority: "",
      responsible: "",
      startDate: "",
      endDate: "",
      tag: [],
    });

    setScopeData([]);
    setCheckItemsWithSchedule([]);
    setSchedulerData([]);
    setCheckListsData([]);
    setSelectedScope(scopeOfMaintenance[0]);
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
      watch("maintenancePriority") === null ||
      watch("maintenancePriority") === "" ||
      watch("maintenancePriority") === undefined ||
      watch("maintenanceType") === null ||
      watch("maintenanceType") === ""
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
    //maintenancePlanningRefetch();
    if (editDia && maintenancePlanningInfoData) {
      const previewSchedulerList =
        maintenancePlanningInfoData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.[0]?.WorkSpaceMaintenanceMains?.[0].previewScheduler;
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
  }, [selectedMaintenancePlanning, editDia, maintenancePlanningInfoData]);

  return (
    <form>
      <SignumGeneralDialog
        title={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="task-header-title mt-2">
              {editDia ? t("Edit Maintenance Plan") : addDia && t("Add Maintenance Plan")}
            </span>
          </div>
        )}
        show={editDia ? editDia : addDia && addDia}
        setShow={addDia ? setAddDia : setEditDia}
        dialogStyle={{ width: "60vw" }}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
          setFiles([]);
          resetAllFormValues();
          setSelectedMaintenancePlanning([]);
        }}
        handleSubmit={() => {
          if (!checkGeneralSelection()) {
            //setActiveIndex to 0 whenever the user clicks on submit button and the general tab is not filled and other tabs are filled
            setActiveIndex(0);
          }
          setSubmitted(true);
        }}
        submitButtonLoading={
          editDia ? updateMaintenanceLoading : createMaintenanceLoading || addSchedulerLoading || addCheckListLoading
        }
        submitButtonDisabled={editDia ? false : !checkCheckListSelection() || !checkSchedulerSelection()}
      >
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header={t("General")}>
            <GeneralTab
              setSubmitted={setSubmitted}
              register={register}
              setScopeData={setScopeData}
              scopeData={scopeData}
              selectedScope={selectedScope}
              setSelectedScope={setSelectedScope}
              errors={errors}
              control={control}
              files={files}
              setFiles={setFiles}
              scopeOfMaintenance={scopeOfMaintenance}
              setStartDate={setStartDateGeneral}
              setEndDate={setEndDateGeneral}
              savedComponentsTypeId={savedComponentsTypeId}
              setSavedComponentsTypeId={setSavedComponentsTypeId}
              selectedMaintenancePlanning={selectedMaintenancePlanning}
              startDate={startDateGeneral}
              editDia={editDia}
              setEditDia={setEditDia}
            />
          </TabPanel>
          <TabPanel header={t("Scheduler")}>
            <SchedulerTab
              addDia={addDia}
              setAddDia={setAddDia}
              selectedMaintenancePlanning={selectedMaintenancePlanning}
              editDia={editDia}
              setEditDia={setEditDia}
              schedulerData={schedulerData}
              setSchedulerData={setSchedulerData}
              register={register}
              endDateGeneral={endDateGeneral}
              startDateGeneral={startDateGeneral}
              workspace={{
                id: Number(defaultWorkSpace.id),
                labels: defaultWorkSpace.labels,
              }}
              startDate={startDateGeneral}
              endDate={endDateGeneral}
            />
          </TabPanel>
          <TabPanel header={t("Check List")} >
            <CheckListsTab
              schedulerData={schedulerData}
              checkItemsWithSchedule={checkItemsWithSchedule}
              setCheckItemsWithSchedule={setCheckItemsWithSchedule}
              checkListsData={checkListsData}
              setCheckListsData={setCheckListsData}
              scheduleValues={scheduleValues}
              setScheduleValues={setScheduleValues}
              editDia={editDia}
              setEditDia={setEditDia}
            />
          </TabPanel>
          {env.VITE_API_IS_DEVELOPMENT === "development" ? (
            <TabPanel header={t("Spare")} disabled={editDia}>
              <SpareTab />
            </TabPanel>
          ) : null}
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};
