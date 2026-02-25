import { useAppSelector } from "@/app/hook";
import { useGetDmnSlaQuery } from "@/graphql/queries/workorder/dmn.queries.general.hooks";
import useToast from "@/hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import { useEffect, useMemo, useRef, useState, useCallback, memo } from "react";
import { useTranslation } from "react-i18next";
import { newQuery } from "../Common";
import WorkOrderClassificationService from "@/services/workorderclassifications";
import { Node } from "@/interfaces/node";
import CustomWorkOrderTreeClassificationCheckbox from "@/components/CustomWorkOrderTreeClassificationCheckbox/CustomWorkOrderTreeClassificationCheckbox";
import { useForm } from "react-hook-form";
import { DmnV2, positionOperator } from "../v2/DmnV2";
import { MultiSelect } from "primereact/multiselect";
import React from "react";
import { useSearchParams } from "react-router-dom";
import { useRowPair } from "../RowPairContext";
import FacilityClassificationsService from "@/services/classifications";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

// Virtual scroll options for dropdowns with many items
const VIRTUAL_SCROLL_OPTIONS = {
  itemSize: 38,
  showLoader: true,
  delay: 0,
};

// Memoized Dropdown component for better performance
const MemoizedDropdown = memo(({ 
  disabled, 
  value, 
  options, 
  placeholder, 
  optionLabel, 
  optionValue, 
  onChange, 
  style,
  showClear = true,
  useVirtualScroll = false
}: any) => (
  <Dropdown
    disabled={disabled}
    value={value}
    options={options}
    placeholder={placeholder}
    optionLabel={optionLabel}
    optionValue={optionValue}
    onChange={onChange}
    filter
    filterInputAutoFocus={false}
    style={style}
    showClear={showClear}
    {...(useVirtualScroll && options?.length > 50 ? { virtualScrollerOptions: VIRTUAL_SCROLL_OPTIONS } : {})}
  />
));

// Memoized MultiSelect component for better performance  
const MemoizedMultiSelect = memo(({
  disabled,
  selectionLimit,
  value,
  options,
  placeholder,
  optionLabel,
  optionValue,
  onChange,
  maxSelectedLabels = 2,
  style,
  showClear = true,
  useVirtualScroll = false
}: any) => (
  <MultiSelect
    disabled={disabled}
    selectionLimit={selectionLimit}
    value={value}
    options={options}
    placeholder={placeholder}
    optionLabel={optionLabel}
    optionValue={optionValue}
    onChange={onChange}
    filter
    filterInputAutoFocus={false}
    maxSelectedLabels={maxSelectedLabels}
    style={style}
    showClear={showClear}
    {...(useVirtualScroll && options?.length > 50 ? { virtualScrollerOptions: VIRTUAL_SCROLL_OPTIONS } : {})}
  />
));
const flattenChildren = (nodes: any[]): any[] => {
  let result: any[] = [];

  for (const node of nodes) {
    result.push({
      code: node.code,
      name: node.name,
      key: node.key,
    });

    if (node.children) {
      result = result.concat(flattenChildren(node.children));
    }
  }

  return result;
};

const SlaDmnPage = React.forwardRef(({ code }, ref) => {
  const { toast } = useToast();
  const { auth } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();
  const wsId = Number(searchParams.get("id"));
  const isSpacePriorityFeatureFlag = useFeatureFlag('space_priority')

  const [selectedWorkFlowName, setSelectedWorkFlowName] = useState<string | null>(null);
  const [issueRequestTypeData, setIssueRequestTypeData] = useState<Node[]>([]);
  const [woCategoriesData, setWoCategoriesData] = useState<Node[]>([]);
  const [AdditionalSupportData, setAdditionalSupportData] = useState<Node[]>([]);
  const [spacePriorityData, setSpacePriorityData] = useState<Node[]>([]);
  const categoryFlatMap = useRef({})

  const { control, setValue } = useForm();

  useEffect(() => {
    getClassification("IssueRequestType", setIssueRequestTypeData);
    getClassification("WoCategory", setWoCategoriesData);
    getClassification("AdditionalSupportRequestType", setAdditionalSupportData);
  }, []);

  useEffect(()=>{
    if(isSpacePriorityFeatureFlag) {
      getFacilityClassification("SpacePriority", setSpacePriorityData);
    }
  },[isSpacePriorityFeatureFlag])

  const getClassification = async (label: string, setter: (val: Node[]) => void) => {
    const res = await WorkOrderClassificationService.findSelectedClassification({ label: [label] });
    const temp = res?.data?.root?.children[0]?.children.map((child: Node) => ({
      code: child.code,
      name: child.name,
      key: child.key,
    }));
    const flatMapped = flattenChildren(res?.data?.root?.children[0]?.children);
    categoryFlatMap.current[label] = flatMapped
    setter(temp);
  };

  const getFacilityClassification = async (label: string, setter: (val: Node[]) => void) => {
    await FacilityClassificationsService.findAllActiveByLabel({
      label,
    }).then((res) => {
      let temp = res.data.root.children[0].children.map((child: Node) => ({
        key: child.key,
        code: child.code,
        name: child.name,
      }));
      setter(temp);
    });
  };

  const { data } = useGetDmnSlaQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      requestTypesWhere2: { language, isDeleted: false },
      additionalSupportRequestTypeWhere2: { language, isDeleted: false },
      prioritiesWhere2: { isDeleted: false, language },
      parentOfWorkSpacesWhere2: { id: wsId },
      workSpaceMainsWhere2: { realm: auth.realm },
      slaMainsWhere2: { realm: auth.realm },
      slaWhere: { isDeleted: false },
      taskTypeWhere2: { language, isDeleted: false },
    },
  });

  const memorizedWorkFlows = useMemo(() => newQuery(data?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.workflows?.[0], ["parentOfWorkFlows"], ["id", "name"]), [data]);
  const memorizedPriorities = useMemo(() => newQuery(data, ["priorities"], ["id", "name", "code"]), [data]);
  const memorizedSlas = useMemo(() => [...newQuery(data?.slaMains?.[0], ["parentOfSlas"], ["id", "name"]),{id:'N/A', name: t('No Sla')}], [data]);

  const dmnSchema = useMemo(() => [
    {
      field: "workflow",
      header: "Workflow",
      dataType: "text",
      isExactMatch: true,
      possibleOperators: [positionOperator.EQUAL, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);

        useEffect(() => {
          props.onValueChange(props.value);
          const foundWorkFlow = data?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.workflows?.[0]?.parentOfWorkFlows?.find(
            (parentOfWorkflow) => parentOfWorkflow?.id ===  props?.value,
          );
          updateField("workflowName", foundWorkFlow?.taskType?.[0]?.code);
          updateField("workflow", props.value);
       }, [data]);

     return (
        <MemoizedDropdown
          disabled={props.operator === "*"}
          value={props.value}
          options={memorizedWorkFlows}
          placeholder="Workflow"
          optionLabel="name"
          optionValue="id"
          onChange={(e) => {
            props.onValueChange(e.value);
            const foundWorkFlow = data?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.workflows?.[0]?.parentOfWorkFlows?.find(
              (parentOfWorkflow) => parentOfWorkflow?.id ===  e?.value,
            );
            updateField("workflowName", foundWorkFlow?.taskType?.[0]?.code);
            updateField("workflow", e.value);
          }}
          style={{ width: "100%" }}
          useVirtualScroll={true}
        />
      );
      },
    },
    {
      field: "requestType",
      header: "Workorder Category",
      dataType: "text",
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
         const { state, updateField } = useRowPair(props.rowId);
       
         const initialData = props.value ?? state.category; 
         const selectedWorkflowName= !!state?.workflowName ? state?.workflowName : ''
         const options = selectedWorkflowName.includes("AdditionalSupport001")
         ? AdditionalSupportData
         : selectedWorkflowName.includes("Issue001")
         ? issueRequestTypeData
         : woCategoriesData;
         const optionsKey = selectedWorkflowName?.includes("AdditionalSupport001")
         ? "AdditionalSupportRequestType"
         : selectedWorkflowName?.includes("Issue001")
         ? "IssueRequestType"
         : "WoCategory" as string;
         const valuesToSet = categoryFlatMap.current?.[optionsKey]?.reduce(
           (acc, value) =>
             initialData?.includes(value?.code)
               ? { ...acc, [value?.key]: { checked: true, partialChecked: false } }
               : acc,
           {})
 
         useEffect(()=>{
           setValue("issueRequestType" + props.rowIndex, valuesToSet);
         },[selectedWorkflowName])
 
        return (
          <div style={{ width: '190px' }}>

          <CustomWorkOrderTreeClassificationCheckbox
            code={[]}
            disabled={props.operator === "*"}
            name={"issueRequestType" + props.rowIndex}
            placeholder={t("category")}
            data={{...options}}
            control={control}
            classificationLabel={optionsKey}
            setCode={(val) => {
              updateField("requestType", val);
              props.onValueChange(val);
            }}
            required="required"
            moduleType="dmn"
          />
          </div>
        );
      },
    },
    {
      field: "slaType",
      header: "SLA Type",
      dataType: "text",
      possibleOperators: [positionOperator.EQUAL, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        
        const slaTypeOptions = useMemo(() => [
          {
            name: t('Complete Usage deficiency '),
            code: 'usageDeficiencyComplete',
          },
          {
            name: t('Partial Usage deficiency '),
            code: 'usageDeficiencyHalf',
          },
          {
            name: t('Service deficiency'),
            code: 'serviceDeficiency',
          },
        ], [t]);
        
        return (
          <MemoizedDropdown
            disabled={props.operator === "*" || !state?.workflowName?.includes("Issue")}
            value={state?.workflowName?.includes("Issue") ? props.value : null}
            options={slaTypeOptions}
            placeholder="SLA Type"
            onChange={(e) => {
              updateField("slaType", e.value);
              props.onValueChange(e.value);
            }}
            optionLabel="name"
            optionValue="code"
            style={{ width: "100%" }}
          />
        );
      },
    },
    {
      field: "priority",
      header: "Priority",
      dataType: "text",
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        return (
          <MemoizedMultiSelect
            disabled={props.operator === "*"}
            selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
            value={props.value}
            options={memorizedPriorities}
            placeholder="Priority"
            optionLabel="name"
            optionValue="code"
            onChange={(e) => {
              updateField("priority", e.value);
              props.onValueChange(e.value);
            }}
            maxSelectedLabels={2}
            style={{ width: "100%" }}
            useVirtualScroll={true}
          />
        );
      },
    },
    ...(isSpacePriorityFeatureFlag ? [
    {
      field: "spacePriority",
      header: "Space Priority",
      dataType: "text",
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        return (
          <MemoizedMultiSelect
            disabled={props.operator === "*"}
            selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
            value={props.value}
            options={spacePriorityData}
            placeholder="Space Priority"
            optionLabel="name"
            optionValue="code"
            onChange={(e) => {
              updateField("spacePriority", e.value);
              props.onValueChange(e.value);
            }}
            maxSelectedLabels={2}
            style={{ width: "100%" }}
            useVirtualScroll={true}
          />
        );
      },
    }]:[]),
    {
      field: "sla",
      header: "SLA",
      dataType: "text",
      possibleOperators: null,
      isResult: true,
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        return (
          <MemoizedDropdown
            value={state.sla ?? props.value}
            options={memorizedSlas}
            placeholder="SLA"
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              updateField("sla", e.value);
              props.onValueChange(e.value);
            }}
            style={{ width: "100%", borderColor: "#a0d2fa", borderWidth: "2px" }}
            useVirtualScroll={true}
          />
        );
      },
    },
  ], [data, memorizedWorkFlows, memorizedPriorities, memorizedSlas, spacePriorityData, isSpacePriorityFeatureFlag, t, issueRequestTypeData, woCategoriesData, AdditionalSupportData, control, setValue, categoryFlatMap]);

  return <DmnV2 code={code} ref={ref} columnsSchema={dmnSchema} />;
});

export default SlaDmnPage;
