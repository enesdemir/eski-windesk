import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import { useWorkSpaceWorkFlowsQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";
import useToast from "@/hooks/useToast";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  className?: string;
  isDisabled?: boolean;
  required?: string;
  workSpaceId: string;
  workFlowId: string;
  stateType?: string;
}

const CustomWorkflowStates = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  required,
  workSpaceId,
  workFlowId,
  stateType,
}: Params) => {
  const { toast } = useToast();
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  // const getWorkFlowStates = async () => {
  //   await WorkFlowService.getDividedStatesOfWorkflow(workSpaceId, workFlowId).then((res) => {
  //     console.log("res", res.data);

  //     if (stateType === "start") {
  //       let mergedStates = res?.data?.reduce((acc: any, item: any) => {
  //         if (!item.labels.includes("DoneStates")) {
  //           return acc.concat(item.children);
  //         }

  //         return acc;
  //       }, []);

  //       mergedStates = mergedStates.map((item: any) => {
  //         return {
  //           name: item?.name,
  //           id: item?.id,
  //         };
  //       });
  //       console.log("mergedStates", mergedStates);

  //       setWorkflowStates(mergedStates);
  //     } else if (stateType === "end") {
  //       let mergedStates = res?.data?.reduce((acc: any, item: any) => {
  //         return acc.concat(item.children);
  //       }, []);

  //       mergedStates = mergedStates.map((item: any) => {
  //         return {
  //           name: item?.name,
  //           id: item?.id,
  //         };
  //       });
  //       setWorkflowStates(mergedStates);
  //     }
  //   });
  // };

  // useEffect(() => {
  //   getWorkFlowStates();
  // }, []);

  const { data, loading, error } = useWorkSpaceWorkFlowsQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        id: +workFlowId,
      },
      parentOfStatesWhere2: {
        isDeleted: false,
      },
      parentOfStatesWhere3:{
        isDeleted: false,
      },
      parentOfStatesWhere4:{
        isDeleted: false,
      },
      parentOfStatesWhere5:{
        isDeleted: false,
      },
    },
  });

  const newWorkFlowStates = (data: any) => {
    if (!data?.workSpaceWorkFlows.length) return [];
    let states: any = [];

    data?.workSpaceWorkFlows.map((item: any) => {
      Object.values(item).map((parentState) => {
        if (Array.isArray(parentState)) {
          parentState.map((state) => {
            if (state.hasOwnProperty("parentOfStates") && Array.isArray(state.parentOfStates)) {
              states = states.concat(state.parentOfStates.map((state: any) => ({ id: state.id, name: state.name })));
            }
          });
        }
      });
    });
    return states;
  };

  const memorizedWorkFlowStates = useMemo(() => newWorkFlowStates(data), [data]);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            className={required}
            options={memorizedWorkFlowStates}
            optionLabel="name"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            showClear
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomWorkflowStates;
