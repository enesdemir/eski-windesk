import { useAppSelector } from "@/app/hook";
import { useDecisionModelNotationMainsQuery, useGetDmnWorkspaceQuery } from "@/graphql/queries/workorder/dmn.queries.general.hooks";
import useToast from "@/hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { addNewRuleAndMerge, newQuery, parseDMN } from "../Common";
import { DmnV2, positionOperator } from "../v2/DmnV2";
import { MultiSelect } from "primereact/multiselect";



export const WorkspaceDMNTable = React.forwardRef(({ code }, ref) => {

  const { toast } = useToast();
  const { auth } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const { data, loading, error } = useGetDmnWorkspaceQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        language,
        isDeleted: false
      },
      requestTypesWhere2: {
        language,
        isDeleted: false
      },
      workSpaceMainsWhere2: {
        realm: auth?.realm
      },
      taskTypesWhere2: {
        language,
        isDeleted: false
      },
      parentOfWorkSpacesWhere2: {
        isDeleted: false
      }
    },
  });
  const memorizedTaskTypes = useMemo(() => newQuery(data, ["taskTypes"], ["id", "name", "code"]), [data]);
  const memorizedWoCategories = useMemo(() => newQuery(data, ["woCategories"], ["id", "name", "code"]), [data]);
  const memorizedRequestType = useMemo(() => newQuery(data, ["requestTypes"], ["id", "name", "code"]), [data]);
  const memorizedWorkspace = useMemo(() => newQuery(data?.workSpaceMains[0], ["parentOfWorkSpaces"], ["id", "name"]), [data?.workSpaceMains[0]]);


  const dmnSchema = [
    {
      field: 'taskType',
      header: 'Task Type',
      dataType: 'text', // for id
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        return <MultiSelect
          selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
          value={props.value}
          options={memorizedTaskTypes}
          placeholder={"WorkOrder Category"}
          optionLabel={"name"}
          optionValue={"code"}
          onChange={(e: any) => { props.onValueChange(e?.value); }}
          filter
          maxSelectedLabels={2}
          style={{ width: "100%" }}
          showClear
        />
      }
    }, {
      field: 'woCategory',
      header: 'WorkOrder Category',
      dataType: 'text', // for id
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        return <MultiSelect
          selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
          value={props.value}
          options={memorizedWoCategories}
          placeholder={"WorkOrder Category"}
          optionLabel={"name"}
          optionValue={"code"}
          onChange={(e: any) => { props.onValueChange(e?.value); }}
          filter
          maxSelectedLabels={2}
          style={{ width: "100%" }}
          showClear
        />
      }
    }, {
      field: 'requestType',
      header: 'Request Type',
      dataType: 'text', // for id
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        return <MultiSelect
          selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
          value={props.value}
          options={memorizedRequestType}
          placeholder="Request Type"
          optionLabel="name"
          optionValue="code"
          onChange={(e) => { props.onValueChange(e?.value); }}
          filter
          maxSelectedLabels={2}
          style={{ width: "100%" }}
          showClear
        />
      }
    }, {
      field: 'workspace',
      header: 'WorkSpace (Result)',
      dataType: 'text', // for id
      possibleOperators: null,
      isResult: true,
      component: (props: any) => {
        return <Dropdown
          // selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
          value={props.value}
          options={memorizedWorkspace}
          placeholder="WorkSpace"
          optionLabel="name"
          optionValue="id"
          onChange={(e) => { props.onValueChange(e?.value); }}
          filter
          style={{ width: "100%", borderColor: "#a0d2fa", borderWidth: "2px" }}
          showClear
        />
      }
    }
  ]

  return (
    <DmnV2 code={code} ref={ref} columnsSchema={dmnSchema} />
  );
});

