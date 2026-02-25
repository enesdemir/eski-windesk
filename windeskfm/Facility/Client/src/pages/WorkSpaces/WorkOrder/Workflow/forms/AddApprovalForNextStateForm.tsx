import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Dialog } from "primereact/dialog";
import { InputNumber } from "primereact/inputnumber";
import { ListBox } from "primereact/listbox";
import { MultiSelect } from "primereact/multiselect";
import { OrderList } from "primereact/orderlist";
import { RadioButton } from "primereact/radiobutton";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../../../hooks/useToast";
import WorkflowService from "./../../../../../services/workflow";

interface Params {
  displayNextStateApprovalDialog: boolean;
  setDisplayNextStateApprovalDialog: React.Dispatch<React.SetStateAction<boolean>>;
  workspaceId: string;
  allStates: any[];
  stateId: string;
  nextStateId: string;
  workspaceGroups: any[];
  workflowId: string;
  isFinalState: boolean;
  setIsFinalState: React.Dispatch<React.SetStateAction<boolean>>;
  stateAddDia: boolean;
  setStateAddDia: React.Dispatch<React.SetStateAction<boolean>>;
}
export const AddApprovalForNextStateForm = ({
  displayNextStateApprovalDialog,
  setDisplayNextStateApprovalDialog,
  workspaceId,
  allStates,
  workspaceGroups,
  stateId,
  workflowId,
  nextStateId,
  isFinalState,
  setIsFinalState,
  stateAddDia,
  setStateAddDia,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [approvalPolicy, setApprovalPolicy] = useState("Serial");
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [selectedGroupIds, setSelectedGroupIds] = useState<any>([]);
  const [rejectedState, setRejectedState] = useState<any>();
  const [submitted, setSubmitted] = useState(false);

  const schema = yup.object({
    // name: yup.string().required("Name is required"),
  });

  const {
    // register,
    handleSubmit,
    // reset,
    setValue,
    // getValues,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (displayNextStateApprovalDialog && stateId && nextStateId && !stateAddDia) {
      getNextStateDetails(stateId, nextStateId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayNextStateApprovalDialog]);

  const getNextStateDetails = async (stateId: string, nextStateId: string) => {
    await WorkflowService.getNextStateDetails(stateId, nextStateId)
      .then((res) => {

        Object.keys(res?.data).forEach(function (key, index) {
          if (key === "approverNodes") {
            //todo remove to next state approval area
            setValue(
              "approverGroups",
              res?.data?.approverNodes.map((group: any) => {
                setApprovalPolicy(group?.approveType);

                return { name: group?.name, id: group.referenceId };
              }),
            );
            setSelectedGroups(
              res?.data?.approverNodes?.map((group: any) => {
                if (group?.type === "Serial") {
                  return { name: group?.name, id: group.referenceId, signIsRequired: true }; //todo here
                } else {
                  return { name: group?.name, id: group.referenceId, signIsRequired: group?.signIsRequired };
                }
              }),
            );
          } else if (key === "assigneNodeArr") {
            let assigneeGroups = res?.data?.assigneNodeArr.map((group: any) => {
              return { name: group?.name, id: group.referenceId };
            });
            setValue("groups", assigneeGroups);
          } else if (key === "approveType") {
            //todo remove to next state approval area
            if (res.data?.approveType === "Parallel") {
              setApprovalPolicy("Parallel");
              setValue("approveType", "Parallel");
            } else {
              setApprovalPolicy("Serial");
              setValue("approveType", "Serial");
            }
          } else if (key === "allowedRejectStateArr") {
            //todo remove to next state approval area
            setValue(
              "rejectedState",
              res?.data?.allowedRejectStateArr.map((group: any) => {
                return { id: group?.id, name: group?.name };
              }),
            );
            setRejectedState(
              res?.data?.allowedRejectStateArr?.map((group: any) => {
                return { stateId: group?.id?.toString() };
              }),
            );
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
          life: 2000,
        });
      });
  };

  const itemTemplate = (item: any) => {
    return (
      <div>
        <h5>{item.name} </h5>
      </div>
    );
  };

  function renderGroupItemTemplate(item: any) {
    // const isChecked = selectedGroupIds.includes(item.id);
    const isChecked = selectedGroups.find((g: any) => g.id === item.id)?.signIsRequired;

    return (
      <div className="grid pt-3">
        <h5 className="col-6">{item.name}</h5>
        <Checkbox checked={isChecked} onChange={() => toggleGroupSelection(item)} className="col-6" />
      </div>
    );
  }

  function toggleGroupSelection(group: any) {
    const groupIndex = selectedGroupIds.indexOf(group.id);
    const updatedSelectedGroups = selectedGroups.map((g: any) => {
      if (g.id === group.id) {
        return {
          ...g,
          signIsRequired: !g.signIsRequired,
        };
      }
      return g;
    });
    setSelectedGroups(updatedSelectedGroups);

    if (groupIndex === -1) {
      // group is not selected, add it to selectedGroupIds
      setSelectedGroupIds([...selectedGroupIds, group.id]);
    } else {
      // group is selected, remove it from selectedGroupIds
      setSelectedGroupIds([...selectedGroupIds.slice(0, groupIndex), ...selectedGroupIds.slice(groupIndex + 1)]);
    }
  }

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  const renderApprovalFooter = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={(e: any) => {
            setDisplayNextStateApprovalDialog(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          icon="pi pi-check"
          onClick={(e: any) => {
            // e.preventDefault();
            // setDisplayNextStateApprovalDialog(false);
            setSubmitted(true);
          }}
          autoFocus
          loading={loading}
        />
      </div>
    );
  };

//   interface AddApproverInterface {
//     workSpaceId: string;
//     workFlowId: string;
//     stateId: string;
//     nextStateId: string;
//     approveType: string; //Serial or Parallel
//     approveObjectArray: [
//       {
//         groupId: string; //reference id of the group
//         signIsRequired: boolean;
//       },
//     ];
//     allowedRejectStatesArr: [
//       {
//         stateId: string;
//       },
//     ];
//   }

  const onSubmit = async (data: any) => {
    let approveObjectArray = [];
    if (approvalPolicy === "Parallel") {
      if (selectedGroups) {
        for (let i = 0; i < selectedGroups.length; i++) {
          const group = selectedGroups[i];
          approveObjectArray.push({ groupId: group.id.toString(), signIsRequired: group?.signIsRequired });
        }
      }
    } else {
      if (selectedGroups) {
        for (let i = 0; i < selectedGroups.length; i++) {
          const group = selectedGroups[i];
          approveObjectArray.push({ groupId: group.id.toString(), signIsRequired: true });
        }
      }
    }

    let addApproveBodyy: any = {
      workSpaceId: workspaceId,
      workFlowId: workflowId,
      stateId: stateId,
      nextStateId: nextStateId,
      approveType: approvalPolicy, //Serial or Parallel
      approveObjectArray: approveObjectArray ? approveObjectArray : [],
      allowedRejectStatesArr: rejectedState ? rejectedState : [],
    };

    setLoading(true);
    await WorkflowService.addApproverToANextState(addApproveBodyy)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${t("Approval items created successfully")}`,
          life: 3000,
        });
        setLoading(false);
        // setStateAddDia(false);
        // getStates();

        // reset({
        //     name: "",
        //     states: [],

        // });
        setDisplayNextStateApprovalDialog(false);
        setSelectedGroups([]);
        setApprovalPolicy("Serial");
        setSelectedGroupIds([]);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  return (
    <Dialog
      header={t("Select Approver Groups")}
      visible={displayNextStateApprovalDialog}
      style={{ width: "50vw" }}
      onHide={() => {
        setDisplayNextStateApprovalDialog(false);
        setSubmitted(false);
      }}
      footer={renderApprovalFooter}
    >
      <form
      //   onSubmit={handleSubmit(onSubmit)}
      >
        <div className="formgrid grid col-12">
          <div className="field col-12 ">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Approval Policy")}</h5>

            <Controller
              name="approveType"
              control={control}
              render={({ field }) => (
                <div className="flex flex-wrap  ">
                  <div className="mr-2">
                    <RadioButton
                      inputId="approvalPolicy1"
                      {...field}
                      inputRef={field.ref}
                      value="Serial"
                      onChange={(e) => {
                        field.onChange(e.value);
                        setApprovalPolicy(e.value);
                      }}
                      checked={field.value === "Serial" || approvalPolicy === "Serial"}
                    />
                    <label htmlFor="ingredient1">{t("Serial")}</label>
                  </div>

                  <div>
                    <RadioButton
                      inputId="approvalPolicy2"
                      {...field}
                      inputRef={field.ref}
                      value="Parallel"
                      onChange={(e) => {
                        field.onChange(e.value);
                        setApprovalPolicy(e.value);
                      }}
                      checked={field.value === "Parallel" || approvalPolicy === "Parallel"}
                    />
                    <label htmlFor="ingredient1">{t("Parallel")}</label>
                  </div>
                </div>
              )}
            />
          </div>
          <div className="field col-12 ">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Approver Groups")}</h5>

            <Controller
              name="approverGroups"
              control={control}
              render={({ field }) => {
                return (
                  <div>
                    <MultiSelect
                      value={field.value}
                      filter
                      onChange={(e) => {
                        field.onChange(e.value);
                        let newGroups = e.value?.map((group: any) => {
                          if (approvalPolicy === "Serial") {
                            return {
                              id: group.id,
                              name: group.name,
                              signIsRequired: true, //todo here
                            };
                          }
                          if (approvalPolicy === "Parallel") {
                            return {
                              id: group.id,
                              name: group.name,
                              signIsRequired: false,
                            };
                          }
                        });
                        setSelectedGroups(newGroups);
                      }}
                      options={workspaceGroups}
                      optionLabel="name"
                      display="chip"
                      placeholder={t("Select Approver Groups")}
                      style={{ width: "100%" }}
                    />

                    {approvalPolicy === "Serial" && selectedGroups?.length > 0 ? (
                      <div className="mt-2">
                        <OrderList
                          value={selectedGroups}
                          itemTemplate={itemTemplate}
                          dragdrop
                          onChange={(e) => {
                            setSelectedGroups(e.value);
                            // setValue("approverGroups", e.value)
                          }}
                          header={t("Selected Groups")}
                        ></OrderList>
                      </div>
                    ) : null}

                    {approvalPolicy === "Parallel" && selectedGroups?.length > 0 ? (
                      <div className="mt-2">
                        <ListBox
                          value={selectedGroup}
                          onChange={(e) => setSelectedGroup(e.value)}
                          options={selectedGroups}
                          optionLabel="name"
                          itemTemplate={renderGroupItemTemplate}
                          listStyle={{ maxHeight: "250px" }}
                          filter
                          filterTemplate={() => {
                            return (
                              <div className="grid pt-4">
                                <div className="col-6">{t("Selected Groups")}</div>
                                <div className="col-6">{t("Required")}</div>
                              </div>
                            );
                          }}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              }}
            />
            <p style={{ color: "red" }}>{errors.states?.message}</p>

            <Controller
              name="ownerApproval"
              control={control}
              render={({ field }) => (
                <div>
                  <Checkbox
                    inputId={field.name + "1"}
                    checked={field?.value}
                    inputRef={field.ref}
                    onChange={(e) => field?.onChange(e?.checked)}
                  />
                  <label htmlFor="ownerApproval1" className="ml-2">
                    {t("Add Workspace Creator as Approver")}
                  </label>
                </div>
              )}
            />
            <p style={{ color: "red" }}>{errors.states?.message}</p>
          </div>

          <div className="field col-12 ">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Approval Duration")}</h5>

            <Controller
              name="approvalDuration"
              control={control}
              render={({ field }) => (
                <div>
                  <InputNumber
                    id={field?.name}
                    inputRef={field.ref}
                    value={field?.value}
                    onValueChange={(e) => field.onChange(e)}
                    mode="decimal"
                    showButtons
                    min={1}
                    max={100}
                    onBlur={field.onBlur}
                    useGrouping={false}
                  />
                  <label className="ml-2 text-lg">{t("Hours")}</label>
                </div>
              )}
            />
            <p style={{ color: "red" }}>{errors.finishAutomaticallyApprove?.message}</p>
          </div>

          <div className="field col-12 ">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Desicion for Rejected")}</h5>
            <Controller
              name="finishAutomaticallyReject"
              control={control}
              render={({ field }) => (
                <div>
                  <Checkbox
                    inputId={field.name + "1"}
                    checked={field?.value}
                    inputRef={field.ref}
                    onChange={(e) => field?.onChange(e?.checked)}
                  />
                  <label className="ml-2">{t("Finish Approval Automatically")}</label>
                </div>
              )}
            />
            <p style={{ color: "red" }}>{errors.states?.message}</p>

            <Controller
              name="rejectedState"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  value={field.value}
                  filter
                  onChange={(e) => {
                    field.onChange(e.value);
                    setRejectedState(
                      e.value.map((item: any) => {
                        return {
                          stateId: item?.id?.toString(),
                        };
                      }),
                    );
                    field.onChange(e.value);
                  }}
                  options={allStates}
                  optionLabel="name"
                  display="chip"
                  placeholder={t("Select Rejected Status")}
                  style={{ width: "100%" }}
                />
              )}
            />
          </div>
        </div>
      </form>
    </Dialog>
  );
};
