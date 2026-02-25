import { useAppSelector } from "@/app/hook";
import {
  useGetDmnWorkflowQuery,
} from "@/graphql/queries/workorder/dmn.queries.general.hooks";
import { Dropdown } from "primereact/dropdown";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { newQuery } from "../Common";
import { DmnV2, positionOperator } from "../v2/DmnV2";
import { MultiSelect } from "primereact/multiselect";
import { useSearchParams } from "react-router-dom";
import { useRowPair } from "../RowPairContext";

interface MaterialRequestDMNPageProps {
  code: string;
}

const MaterialRequestDMNPage = React.forwardRef<any, MaterialRequestDMNPageProps>(({ code }, ref) => {
  const { auth } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);

  const [searchParams] = useSearchParams();
  const wsId = searchParams.get("id") as unknown as number;

  const { data, loading, error } = useGetDmnWorkflowQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        realm: auth?.realm,
      },
      parentOfWorkSpacesWhere2: {
        isDeleted: false,
        id: ~~wsId,
      },
      parentOfWorkFlowsWhere2: {
        isDeleted: false,
      },
      woCategoriesWhere2: {
        isDeleted: false,
        language: language,
      },
      prioritiesWhere2: {
        language: language,
        isDeleted: false,
      },
      taskTypesWhere2: {
        isDeleted: false,
        language: language,
      },
      componentsWhere2: {
        isDeleted: false,
      },
      requestTypesWhere2: {
        isDeleted: false,
        language: language,
      },
    },
  });

  // Parent task types that can originate a Material Request
  const parentTaskTypes = useMemo(
    () => {
      const taskTypes = newQuery(data, ["taskTypes"], ["id", "name", "code"]);
      // Filter to include task types that can create material requests
      const allowedCodes = ['Fault001', 'Maintenance001', 'Issue001', 'AdditionalSupport001', 'Support001'];
      return taskTypes.filter((tt: any) => allowedCodes.includes(tt.code));
    },
    [data]
  );

  const memorizedWorkflow = useMemo(
    () =>
      newQuery(
        data?.workSpaceMains[0].parentOfWorkSpaces[0].workflows[0],
        ["parentOfWorkFlows"],
        ["id", "name"]
      ),
    [data?.workSpaceMains[0].parentOfWorkSpaces[0].workflows[0]]
  );

  // Approval options
  const approvalOptions = [
    { label: t("Yes"), value: "yes" },
    { label: t("No"), value: "no" }
  ];

  const dmnSchema = [
    {
      field: "parentTaskType",
      header: t("Parent Task Type"),
      dataType: "text",
      isExactMatch: true,
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        return (
          <MultiSelect
            disabled={props.operator === "*"}
            selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
            value={props.value}
            options={parentTaskTypes}
            placeholder={t("Parent Task Type")}
            optionLabel={"name"}
            optionValue={"code"}
            onChange={(e: any) => {
              props.onValueChange(e?.value);
              updateField("parentTaskType", e?.value);
            }}
            filter
            maxSelectedLabels={2}
            style={{ width: "180px" }}
            showClear
          />
        );
      },
    },
    {
      field: "needsApproval",
      header: "Needs Approval",
      dataType: "text",
      possibleOperators: [positionOperator.EQUAL, positionOperator.ANY],
      component: (props: any) => {
        return (
          <Dropdown
            disabled={props.operator === "*"}
            value={props.value}
            options={approvalOptions}
            placeholder={t("Needs Approval")}
            optionLabel="label"
            optionValue="value"
            onChange={(e: any) => {
              props.onValueChange(e?.value);
            }}
            style={{ width: "150px" }}
            showClear
          />
        );
      },
    },
    {
      field: "workflow",
      header: "Workflow",
      dataType: "text",
      possibleOperators: null,
      isResult: true,
      component: (props: any) => {
        return (
          <Dropdown
            value={props.value}
            options={memorizedWorkflow}
            placeholder={t("Workflow")}
            optionLabel="name"
            optionValue="id"
            onChange={(e: any) => {
              props.onValueChange(e?.value);
            }}
            filter
            style={{ width: "100%", borderColor: "#a0d2fa", borderWidth: "2px" }}
            showClear
          />
        );
      },
    },
  ];

  return <DmnV2 code={code} ref={ref} columnsSchema={dmnSchema} />;
});

export default MaterialRequestDMNPage;
