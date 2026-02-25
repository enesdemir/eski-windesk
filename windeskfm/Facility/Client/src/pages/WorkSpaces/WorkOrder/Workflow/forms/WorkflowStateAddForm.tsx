import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { ProgressSpinner } from "primereact/progressspinner";
import { Dropdown } from "primereact/dropdown";
import { ColorPicker } from "primereact/colorpicker";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "@/hooks/useToast";
import WorkspaceGroupsService from "../../../../../services/workspaceGroups";
import WorkflowService from "@/services/workflow";
import { AddApprovalForNextStateForm } from "./AddApprovalForNextStateForm";
import AdminService, { ContainerType, OperationalType } from "@/services/admin";
import CustomMainWorkflowStates from "@/components/CustomMainWorkflowStates /CustomMainWorkflowStates";
import WorkspaceService from "@/services/workspace";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import { is } from "date-fns/locale";

interface Params {
  stateAddDia: boolean;
  setStateAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  workspaceId: any;
  workflowId: any;
  mainStateId: any;
  setTableData: any;
  getStates: any;
  stateEditDia: boolean;
  setStateEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedState: any;
  mainStateLabel?: string;
}

export const WorkflowStateAddForm = ({
  stateAddDia,
  setStateAddDia,
  workflowId,
  workspaceId,
  mainStateId,
  mainStateLabel,
  setTableData,
  getStates,
  stateEditDia,
  setStateEditDia,
  selectedState,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: undefined,
    sortOrder: 1,
    filters: {},
  });

  const [loading, setLoading] = useState(false);
  const [workspaceGroups, setWorkspaceGroups] = useState<any[]>([]);
  const [isDefault, setIsDefault] = useState(false);
  const [nextStates, setNextStates] = useState<any[]>([]);
  const [displayNextStateApprovalDialog, setDisplayNextStateApprovalDialog] = useState(false);
  const [selectedNextState, setSelectedNextState] = useState<any>(null);
  const [isFinalState, setIsFinalState] = useState(false);
  const [isDMN, setIsDMN] = useState(false);
  const [isAutoAssign, setIsAutoAssign] = useState(false);
  const [hasAutoNote, setHasAutoNote] = useState(false);
  const [isRequestTypeEditable, setIsRequestTypeEditable] = useState(false);
  const [isIdentityCardState, setIsIdentityCardState] = useState(false);
  const [isAnnex22State, setIsAnnex22State] = useState(false);
  const [isSubSlaTimeExtentionState, setIsSubSlaTimeExtentionState] = useState(false);
  const [isAllowRelatedIssueCreation, setIsAllowRelatedIssueCreation] = useState(false);
  const [isExcluded, setIsExcluded] = useState(false);
  const [isRelatedIssueTargetState, setIsRelatedIssueTargetState] = useState(false);
  const [useStateList, setUseStateList] = useState(true);
  const [stateColor, setStateColor] = useState<string>("ffffff");
  const [codeDefaultRootCause, setCodeDefaultRootCause] = useState("");
  const [defaultRootCauseKey, setDefaultRootCauseKey] = useState("");
  const [canceledState, setCanceledState] = useState(false);

  const schema = yup.object({
    // name: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    // getValues,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [allStates, setAllStates] = useState([]);

  useEffect(() => {
    getGroupsOfWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    getAllStatesOfWorkflow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateAddDia, stateEditDia]);

  useEffect(() => {
    if (stateEditDia) {
      getStateInfoForUpdate(selectedState?.id);
      setValue("name", selectedState?.name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateEditDia]);

  const onSubmit = async (data: any) => {
    if (stateAddDia) {
      let allowedNextStates = data?.states?.map((state: any) => {
        return { stateId: state.id.toString() };
      });

      let assigneeGroups = data?.groups?.map((group: any) => {
        return { id: group.id.toString(), label: "UserGroup" };
      });

      let newState = !useStateList
        ? {
            name: data.name,
            workSpaceId: workspaceId.toString(),
            workFlowId: workflowId.toString(),
            isDefault: isDefault,
            isFinalState: isFinalState,
            mainStateId: mainStateId.toString(),
            allowedNextStatesArr: isFinalState ? [] : allowedNextStates !== undefined ? allowedNextStates : [],
            assigneeObjectArray: assigneeGroups?.length > 0 ? assigneeGroups : [],
            isDMN: isDMN,
            isAutoAssign: isAutoAssign,
            hasAutoNote: hasAutoNote,
            isRequestTypeEditable: isRequestTypeEditable,
            isIdentityCardState: isIdentityCardState,
            isAnnex22State: isAnnex22State,
            isSubSlaTimeExtentionState: isSubSlaTimeExtentionState,
            // isDefault: data?.isDefault,
            isNew: !useStateList,
            defaultRootCauseKey: defaultRootCauseKey,
            code: codeDefaultRootCause,
            isAllowRelatedIssueCreation: isAllowRelatedIssueCreation,
            isExcluded: isExcluded,
            stateColor: stateColor,
            isRelatedIssueTargetState: isRelatedIssueTargetState,
            canceledState: canceledState,
          }
        : {
            name: data.name,
            workSpaceId: workspaceId.toString(),
            workFlowId: workflowId.toString(),
            isDefault: isDefault,
            isFinalState: isFinalState,
            mainStateId: mainStateId.toString(),
            allowedNextStatesArr: isFinalState ? [] : allowedNextStates !== undefined ? allowedNextStates : [],
            assigneeObjectArray: assigneeGroups?.length > 0 ? assigneeGroups : [],
            isDMN: isDMN,
            isAutoAssign: isAutoAssign,
            hasAutoNote: hasAutoNote,
            isRequestTypeEditable: isRequestTypeEditable,
            isIdentityCardState: isIdentityCardState,
            isAnnex22State: isAnnex22State,
            isSubSlaTimeExtentionState: isSubSlaTimeExtentionState,
            // isDefault: data?.isDefault,
            isNew: !useStateList,
            workSpaceWorkflowState: data?.workSpaceWorkflowState,
            defaultRootCauseKey: defaultRootCauseKey,
            code: codeDefaultRootCause,
            isAllowRelatedIssueCreation: isAllowRelatedIssueCreation,
            isExcluded: isExcluded,
            stateColor: stateColor,
            isRelatedIssueTargetState: isRelatedIssueTargetState,
            canceledState: canceledState,
          };

      setLoading(true);
      await WorkflowService.createNewState(newState)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${t("State")} "` + newState?.name + `" ${t("created successfully")}`,
            life: 3000,
          });
          setLoading(false);
          setStateAddDia(false);
          getStates();

          reset({
            name: "",
            states: [],
          });
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 3000,
          });
          setLoading(false);
        });
    } else if (stateEditDia) {
      let assigneeGroups = data?.groups?.map((group: any) => {
        return { id: group.id, label: "UserGroup" };
      });

      let updateState = {
        name: data.name,
        isDefault: data?.isDefault,
        isFinalState: isFinalState,
        isDMN: isDMN,
        isAutoAssign: isAutoAssign,
        hasAutoNote: hasAutoNote,
        isRequestTypeEditable: isRequestTypeEditable,
        isIdentityCardState: isIdentityCardState,
        isAnnex22State: isAnnex22State,
        isSubSlaTimeExtentionState: isSubSlaTimeExtentionState,
        allowedNextStatesArr: isFinalState
          ? []
          : data?.states.map((state: any) => {
              return { stateId: state.id.toString() };
            }),
        assigneeObjectArray: assigneeGroups?.length > 0 ? assigneeGroups : [],
        defaultRootCauseKey: defaultRootCauseKey,
        code: codeDefaultRootCause,
        isAllowRelatedIssueCreation: isAllowRelatedIssueCreation,
        isExcluded: isExcluded,
        stateColor: stateColor,
        isRelatedIssueTargetState: isRelatedIssueTargetState,
        canceledState: canceledState,
      };

      setLoading(true);
      await WorkflowService.updateState(
        workspaceId.toString(),
        workflowId.toString(),
        selectedState?.id.toString(),
        updateState,
      )
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${t("State")} "` + updateState?.name + `" ${t("Updated Successfully")}`,
            life: 3000,
          });
          setLoading(false);
          setStateEditDia(false);
          getStates();

          reset({
            name: "",
            states: [],
          });
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 3000,
          });
          setLoading(false);
        });
    }
  };

  const getAllStatesOfWorkflow = () => {
    WorkflowService.getAllStatesOfWorkflow(workspaceId, workflowId)
      .then((res) => {
        if (stateAddDia) {
          setAllStates(res.data?.states);
        } else if (stateEditDia) {
          let newStates = res.data?.states.map((state: any) => {
            return { id: state.id, name: state.name };
          });

          setAllStates(newStates);
        } else {
          return;
        }
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  const getStateInfoForUpdate = async (stateId: any) => {
    await WorkflowService.getStateDetails(workspaceId, workflowId, stateId)
      .then((res) => {
        res?.data &&
          Object.keys(res?.data).forEach(function (key, index) {
            if (key === "nextStateArr") {
              setValue(
                "states",
                res.data?.nextStateArr.map((state: any) => {
                  return {
                    id: state?.id,
                    name: state?.name,
                  };
                }),
              );

              setNextStates(res.data?.nextStateArr);

              setNextStates(
                res.data?.nextStateArr?.map((nextState: any) => {
                  return {
                    nextStateId: nextState?.id.toString(),
                    name: nextState?.name,
                    stateId: res.data?.id.toString(), //id of the state which is being updated (like state "Active")
                  };
                }),
              );
            }
            // else if (key === "approverNodes") {  //todo remove to next state approval area
            //     setValue("approverGroups", res?.data?.approverNodes.map((group: any) => {
            //         return { name: group?.name, id: group.referenceId }
            //     }))
            //     setSelectedGroups(res?.data?.approverNodes?.map((group: any) => {
            //         if (group?.type === "Serial") {
            //             return { name: group?.name, id: group.referenceId, signIsRequired: true } //todo here
            //         } else {
            //             return { name: group?.name, id: group.referenceId, signIsRequired: group?.signIsRequired }
            //         }
            //     }))
            // }
            else if (key === "assigneNodeArr") {
              let assigneeGroups = res?.data?.assigneNodeArr.map((group: any) => {
                return { name: group?.name, id: group.referenceId };
              });

              let mappedState = assigneeGroups.map((item1: any) => {
                const matchingItem = workspaceGroups.find((item2: any) => item1.id === item2.id);
                return matchingItem ? matchingItem : item1;
              });
              setValue("groups", mappedState);
            }
            // else if (key === "approveType") {  //todo remove to next state approval area
            //     if (res.data?.approveType === "Parallel") {
            //         setApprovalPolicy("Parallel")
            //         setValue("approveType", "Parallel")
            //     } else {
            //         setApprovalPolicy("Serial");
            //         setValue("approveType", "Serial")

            //     }
            // }
            else if (key === "isDefault") {
              setIsDefault(res.data?.isDefault);
              setValue(key, res?.data[key]);
            }
            // else if (key === "allowedRejectStateArr") { //todo remove to next state approval area
            //     setValue("rejectedState", res?.data?.allowedRejectStateArr.map((group: any) => {
            //         return { id: group?.id, name: group?.name }
            //     }))
            //     setRejectedState(res?.data?.allowedRejectStateArr?.map((group: any) => {
            //         return { stateId: group?.id?.toString() }
            //     }))
            // }
            else if (key === "isFinalState") {
              setIsFinalState(res.data?.isFinalState);
              setValue(key, res?.data[key]);
            } else if (key === "isDMN") {
              setIsDMN(res.data?.isDMN);
              setValue(key, res?.data[key]);
            } else if (key === "isSubSlaTimeExtentionState") {
              setIsSubSlaTimeExtentionState(res.data?.isSubSlaTimeExtentionState);
              setValue(key, res?.data[key]);
            } else if (key === "isAutoAssign") {
              setIsAutoAssign(res.data?.isAutoAssign);
              setValue(key, res?.data[key]);
            } else if (key === "hasAutoNote") {
              setHasAutoNote(res.data?.hasAutoNote);
              setValue(key, res?.data[key]);
            } else if (key === "isRequestTypeEditable") {
              setIsRequestTypeEditable(res.data?.isRequestTypeEditable);
              setValue(key, res?.data[key]);
            } else if (key === "isIdentityCardState") {
              setIsIdentityCardState(res.data?.isIdentityCardState);
              setValue(key, res?.data[key]);
            } else if (key === "isAnnex22State") {
              setIsAnnex22State(res.data?.isAnnex22State);
              setValue(key, res?.data[key]);
            } else if (key === "defaultRootCauseKey") {
              setDefaultRootCauseKey(res.data?.defaultRootCauseKey);
            } else if (key === "defaultRootCauseCode") {
              setCodeDefaultRootCause(res.data?.defaultRootCauseCode);
            } else if (key === "isAllowRelatedIssueCreation") {
              setIsAllowRelatedIssueCreation(res.data?.isAllowRelatedIssueCreation);
              setValue(key, res?.data[key]);
            } else if (key === "isExcluded") {
              setIsExcluded(res.data?.isExcluded);
              setValue(key, res?.data[key]);
            } else if (key === "stateColor") {
              setStateColor(res.data?.stateColor);
              setValue(key, res?.data[key]);
            } else if (key === "isRelatedIssueTargetState") {
              setIsRelatedIssueTargetState(res.data?.isRelatedIssueTargetState);
              setValue(key, res?.data[key]);
            } else if (key === "canceledState") {
              setCanceledState(res.data?.canceledState);
              setValue(key, res?.data[key]);
            } else {
              setValue(key, res?.data[key]);
            }
          });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  const getGroupsOfWorkspace = async () => {
    // keycloak'dan getiren endpoint
    // setLoading(true);

    // await AdminService.getAllWorkspaceGroups(+workspaceId, ContainerType.WorkSpace, OperationalType.OperationalGroup, {
    //   page: 1,
    //   limit: 1000,
    //   orderBy: "ASC",
    //   orderByColumn: ["name"],
    // })
    //   .then((response) => {
    //     let mappedGroups = response?.data?.groups?.map((group: any) => {
    //       return {
    //         id: group.id,
    //         name: group.name,
    //       };
    //     });

    //     setWorkspaceGroups(mappedGroups);
    //     setLoading(false);
    //   })
    //   .catch((err) => {
    //     toast?.current?.show({
    //       severity: "error",
    //       summary: t("Error"),
    //       detail: err.response ? err.response.data?.message : err.message,
    //       life: 3000,
    //     });
    //     setLoading(false);
    //   });

    setLoading(true);

    await WorkspaceService.findWorkspaceGroups(workspaceId)
      .then((response) => {
        let mappedGroups = response?.data?.map((group: any) => {
          return {
            id: group.id,
            name: group.name,
          };
        });
        setWorkspaceGroups(mappedGroups);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data?.message : err.message,
          life: 3000,
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  if (stateAddDia && loading) {
    return <ProgressSpinner />;
  }

  const editApprovalTemplate = (rowData: any) => {
    return (
      <Button
        icon="pi pi-pencil"
        className="p-button-rounded p-button-success mr-2 "
        onClick={(e: any) => {
          e.preventDefault();
          setDisplayNextStateApprovalDialog(true);
          setSelectedNextState(rowData);
        }}
        title={"Add New State"}
      />
    );
  };

  return (
    <Dialog
      header={stateAddDia ? t("Add New State") : t("Edit State")}
      visible={stateAddDia || stateEditDia}
      style={{ width: "45%" }}
      onHide={() => {
        setStateAddDia(false);
        setStateEditDia(false);
        setIsFinalState(false);
        setIsDefault(false);
        setIsDMN(false);
        setIsAutoAssign(false);
        setHasAutoNote(false);
        setIsRequestTypeEditable(false);
        setIsIdentityCardState(false);
        setIsAnnex22State(false);
        setIsSubSlaTimeExtentionState(false);
        setUseStateList(true);
        setDefaultRootCauseKey("");
        setCodeDefaultRootCause("");
        setIsAllowRelatedIssueCreation(false);
        setIsExcluded(false);
        setStateColor("ffffff");
        setIsRelatedIssueTargetState(false);
        setCanceledState(false);

        reset({
          name: "",
          states: [],
          approvalPolicy: "",
          approverGroups: [],
          ownerApproval: false,
          approvalDuration: 0,
          finishAutomaticallyApprove: false,
          approvedState: "",
          finishAutomaticallyReject: false,
          rejectedState: "",
        });
      }}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid">
          <div className={"formgrid grid col-12"}>
            <div className="field col-12" style={!stateAddDia ? { display: "none" } : undefined}>
              <Checkbox
                inputId="useStateList"
                checked={useStateList}
                onChange={(e: any) => setUseStateList(e.checked)}
                title={t("Select a state from existing list")}
              />
              <span className="required ml-2 text-xl font-semibold" style={{ marginBottom: "0.5em" }}>
                {t("Select a state from existing list")}
              </span>
            </div>

            <div
              className="field col-12 md:col-12"
              style={!stateAddDia ? { display: "none" } : !useStateList ? { display: "none" } : undefined}
            >
              <CustomMainWorkflowStates
                fieldLabel="Select State"
                name="workSpaceWorkflowState"
                placeholder={t("Select a state")}
                control={control}
                errors={errors}
                workFlowId={workflowId}
                className="text-xl font-semibold"
                required="required"
                mainStateId={mainStateId}
                isDisabled={!useStateList} // Pass this prop to conditionally disable it
              />
            </div>

            <div className="field col-12" style={useStateList && stateAddDia ? { display: "none" } : undefined}>
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {!stateAddDia ? t("State") : t("Create New State")}
              </h5>
              <InputText
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
                disabled={!stateAddDia ? true : false}
              />
              <p style={{ color: "red" }}>{errors.name?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Set As Default")}
              </h5>

              <Controller
                name="isDefault"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isDefault}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsDefault(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Set As Final")}
              </h5>

              <Controller
                name="isFinal"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isFinalState}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsFinalState(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Use DMN")}
              </h5>

              <Controller
                name="isDMN"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isDMN}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsDMN(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Sla Time Extention")}
              </h5>

              <Controller
                name="isSubSlaTimeExtentionState"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isSubSlaTimeExtentionState}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsSubSlaTimeExtentionState(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Auto Assign State")}
              </h5>

              <Controller
                name="isAutoAssign"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isAutoAssign}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsAutoAssign(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("State Auto Note")}
              </h5>

              <Controller
                name="hasAutoNote"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || hasAutoNote}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setHasAutoNote(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Request Type Editable")}
              </h5>

              <Controller
                name="isRequestTypeEditable"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isRequestTypeEditable}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsRequestTypeEditable(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Allow Related Issue Creation")}
              </h5>

              <Controller
                name="isAllowRelatedIssueCreation"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isAllowRelatedIssueCreation}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsAllowRelatedIssueCreation(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Is Excluded")}
              </h5>

              <Controller
                name="isExcluded"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isExcluded}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsExcluded(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Related Issue Target State")}
              </h5>

              <Controller
                name="isRelatedIssueTargetState"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isRelatedIssueTargetState}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsRelatedIssueTargetState(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Identity Card Printing State")}
              </h5>

              <Controller
                name="isIdentityCardState"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isIdentityCardState}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsIdentityCardState(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Canceled State")}
              </h5>

              <Controller
                name="canceledState"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || canceledState}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setCanceledState(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.canceledState?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Annex 22 State")}
              </h5>

              <Controller
                name="isAnnex22State"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      inputId={field.name}
                      checked={field.value || isAnnex22State}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.checked);
                        setIsAnnex22State(e.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.states?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="text-base font-semibold line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Color")}
              </h5>
              <Controller
                name="stateColor"
                control={control}
                render={({ field }) => (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <ColorPicker
                      value={field.value || stateColor}
                      onChange={(e) => {
                        const colorValue = typeof e.value === "string" ? e.value : e.value?.toString() || "ffffff";
                        field.onChange(colorValue);
                        setStateColor(colorValue);
                      }}
                      format="hex"
                    />
                    <InputText value={`#${field.value || stateColor}`} readOnly style={{ width: "150px" }} />
                  </div>
                )}
              />
              <p style={{ color: "red" }}>{errors.stateColor?.message}</p>
            </div>

            <div className="field col-12 md:col-12" id="DefaultRootCauseBox">
              <h5 style={{ marginBottom: "0.5em" }} id="DefaultRootCauseTitle">
                {t("Default Root Cause")}
              </h5>

              <CustomWorkOrderTreeClassification
                fieldLabel=""
                name="defaultRootCause"
                placeholder={t("Default Root Cause")}
                data={defaultRootCauseKey}
                control={control}
                errors={errors}
                classificationLabel="RootCause"
                className="required text-sm font-medium line-height-1"
                setCode={setCodeDefaultRootCause}
                onlyLeafSelect={true}
                defaultRootCauseChecked={true}
              />
            </div>

            {!isFinalState && (
              <div className="field col-12 ">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Assign Groups")}</h5>

                <Controller
                  name="groups"
                  control={control}
                  render={({ field }) => (
                    <MultiSelect
                      value={field.value}
                      filter
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      options={workspaceGroups}
                      optionLabel="name"
                      display="chip"
                      placeholder={t("Select Assignee")}
                      style={{ width: "100%" }}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.states?.message}</p>
              </div>
            )}

            {!isFinalState && (
              <div className="field col-12 ">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Next States")}</h5>

                <Controller
                  name="states"
                  control={control}
                  render={({ field }) => (
                    <MultiSelect
                      value={field.value}
                      filter
                      onChange={(e) => {
                        field.onChange(e.value);
                        setNextStates(e.value);
                      }}
                      options={allStates}
                      optionLabel="name"
                      // optionValue="id"
                      display="chip"
                      placeholder={t("Select next states")}
                      style={{ width: "100%" }}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.states?.message}</p>
              </div>
            )}
            {nextStates.length > 0 && stateEditDia && !isFinalState && (
              <div className="field col-12 ">
                <DataTable
                  value={nextStates}
                  tableStyle={{ width: "100%" }}
                  header={t("Selected Next States List")}
                  dataKey="id"
                >
                  <Column field="name" header={t("Name")}></Column>

                  <Column
                    body={(data: any) => {
                      return editApprovalTemplate(data);
                    }}
                    bodyStyle={{ textAlign: "center", overflow: "visible" }}
                    filter={false}
                  />
                </DataTable>
              </div>
            )}

            {/* {isFinalState && stateEditDia && (
              <div className="field col-12 ">
                <Button
                  label={t("Add / Edit Approval")}
                  className="p-button-text p-button-info px-0"
                  onClick={(e: any) => {
                    setDisplayNextStateApprovalDialog(true);
                    e.preventDefault();
                  }}
                  title={"Add Approval"}
                />
              </div>
            )} */}

            <div
              style={{ width: "97%" }}
              className=" flex justify-content-end flex-wrap card-container green-container"
            >
              <Button
                label={t("Cancel")}
                icon="pi pi-times"
                onClick={() => {
                  setStateAddDia(false);
                  setStateEditDia(false);
                  setIsFinalState(false);
                  setIsDefault(false);
                  setIsDMN(false);
                  setIsSubSlaTimeExtentionState(false);
                  setIsAutoAssign(false);
                  setHasAutoNote(false);
                  setIsRequestTypeEditable(false);
                  setIsIdentityCardState(false);
                  setIsAnnex22State(false);
                  setUseStateList(true);
                  setDefaultRootCauseKey("");
                  setCodeDefaultRootCause("");
                  setIsAllowRelatedIssueCreation(false);
                  setIsExcluded(false);
                  setStateColor("ffffff");
                  setIsRelatedIssueTargetState(false);
                  setCanceledState(false);

                  reset({
                    name: "",
                    states: [],
                    approvalPolicy: "",
                    approverGroups: [],
                    ownerApproval: false,
                    approvalDuration: 0,
                    finishAutomaticallyApprove: false,
                    approvedState: "",
                    finishAutomaticallyReject: false,
                    rejectedState: "",
                  });
                }}
                className="p-button-text"
                type="button"
              />
              <Button
                label={stateAddDia ? t("Add") : stateEditDia ? t("Save") : ""}
                icon="pi pi-check"
                autoFocus
                type="submit"
                value="Submit"
                loading={loading}
              />
            </div>
          </div>
        </div>
      </form>

      <AddApprovalForNextStateForm
        displayNextStateApprovalDialog={displayNextStateApprovalDialog}
        setDisplayNextStateApprovalDialog={setDisplayNextStateApprovalDialog}
        allStates={allStates}
        workspaceId={workspaceId}
        nextStateId={!isFinalState ? selectedNextState?.nextStateId?.toString() : selectedState?.id?.toString() || ""} //if the state is final then set next state to itself
        stateId={selectedState?.id?.toString() || ""}
        workspaceGroups={workspaceGroups}
        workflowId={workflowId?.toString() || ""}
        isFinalState={isFinalState}
        setIsFinalState={setIsFinalState}
        stateAddDia={stateAddDia}
        setStateAddDia={setStateAddDia}
      />
    </Dialog>
  );
};
