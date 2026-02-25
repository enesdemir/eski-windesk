import { useAppSelector } from "@/app/hook";
import {
  useGetDmnWorkflowQuery,
} from "@/graphql/queries/workorder/dmn.queries.general.hooks";
import useToast from "@/hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useMemo, useRef, useState, memo } from "react";
import { useTranslation } from "react-i18next";
import { newQuery } from "../Common";
import { Node } from "@/interfaces/node";
import { DmnV2, positionOperator } from "../v2/DmnV2";
import { MultiSelect } from "primereact/multiselect";
import { useSearchParams } from "react-router-dom";
import { useRowPair } from "../RowPairContext";
import { useForm } from "react-hook-form";
import CustomWorkOrderTreeClassificationCheckbox from "@/components/CustomWorkOrderTreeClassificationCheckbox/CustomWorkOrderTreeClassificationCheckbox";
import WorkOrderClassificationService from "@/services/workorderclassifications";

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

const WorkflowDMNPage = React.forwardRef(({ code }, ref) => {
  const { auth } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const { control, setValue } = useForm();

  const [issueRequestTypeData, setIssueRequestTypeData] = useState<Node[]>([]);
    const [woCategoriesData, setWoCategoriesData] = useState<Node[]>([]);
    const [AdditionalSupportData, setAdditionalSupportData] = useState<Node[]>([]);
    const [spacePriorityData, setSpacePriorityData] = useState<Node[]>([]);
    const categoryFlatMap = useRef({})
    
  useEffect(() => {
    getClassification("IssueRequestType", setIssueRequestTypeData);
    getClassification("WoCategory", setWoCategoriesData);
    getClassification("AdditionalSupportRequestType", setAdditionalSupportData);
  }, []);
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


  const memorizedWoCat = useMemo(() => newQuery(data, ["woCategories"], ["id", "name"]), [data]);
  // const memorizedRequestTypes = useMemo(
  //   () => newQuery(data, ["issueRequestTypes"], ["id", "name", "code"]),
  //   [data]
  // );
  const memorizedPriorities = useMemo(
    () => newQuery(data, ["priorities"], ["id", "name", "code"]),
    [data]
  );
  const memorizedTaskTypes = useMemo(
    () => {
      const taskTypes = newQuery(data, ["taskTypes"], ["id", "name", "code"]);
      // Filter out material request related task types
      return taskTypes.filter((tt: any) => 
        !tt.code?.toLowerCase().includes("materialrequest") && 
        !tt.name?.toLowerCase().includes("materialrequest")
      );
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

  const dmnSchema = [
    {
      field: "taskType",
      header: "Task Type",
      dataType: "text",
      isExactMatch: true,
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        return (
          <MemoizedMultiSelect
            disabled={props.operator === "*"}
            selectionLimit={1}
            value={props.value}
            options={memorizedTaskTypes}
            placeholder={"Task Type"}
            optionLabel={"code"}
            optionValue={"code"}
            onChange={(e: any) => {
              props.onValueChange(e?.value);
              updateField("taskType", e?.value);
            }}
            maxSelectedLabels={2}
            style={{ width: "180px" }}
            useVirtualScroll={true}
          />
        );
      },
    },
    {
      field: "woCategory",
      header: "Workorder category",
      dataType: "text",
      possibleOperators: [positionOperator.EQUAL, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        const currentTT = state?.taskType;
        return (
          <MemoizedMultiSelect
            disabled={props.operator === "*"}
            selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
            value={props.value}
            options={memorizedWoCat}
            placeholder="Workorder category"
            optionLabel="name"
            optionValue="name"
            onChange={(e: any) => {
              props.onValueChange(e?.value);
            }}
            maxSelectedLabels={2}
            style={{ width: "180px" }}
            useVirtualScroll={true}
          />
        );
      },
    },
    {
      field: "requestType",
      header: "Request Type",
      dataType: "text",
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
                 const { state, updateField } = useRowPair(props.rowId);
               
                 const initialData = props.value ?? state.category; 
                 const selectedTaskType= !!state?.taskType?.[0] ? state?.taskType?.[0] : ''
                 const options = selectedTaskType?.toLowerCase()?.includes("support")
                 ? AdditionalSupportData
                 : selectedTaskType?.toLowerCase().includes("issue")
                 ? issueRequestTypeData
                 : woCategoriesData;
                 const optionsKey = selectedTaskType?.toLowerCase()?.includes("support")
                 ? "AdditionalSupportRequestType"
                 : selectedTaskType?.includes("Issue001")
                 ? "IssueRequestType"
                 : "WoCategory" as string;
                 const valuesToSet = categoryFlatMap?.current?.[optionsKey]?.reduce(
                   (acc, value) =>
                     initialData?.includes(value?.code)
                       ? { ...acc, [value?.key]: { checked: true, partialChecked: false } }
                       : acc,
                   {})
         
                 useEffect(()=>{
                   setValue("issueRequestType" + props.rowIndex, valuesToSet);
                 },[selectedTaskType]);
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
        // return (
        //   <MultiSelect
        //     disabled={props.operator === "*"}
        //     selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
        //     value={props.value}
        //     options={memorizedRequestTypes}
        //     placeholder="Request Type"
        //     optionLabel="name"
        //     optionValue="code"
        //     onChange={(e: any) => {
        //       props.onValueChange(e?.value);
        //     }}
        //     filter
        //     style={{ width: "180px" }}
        //     showClear
        //   />
        // );
      },
    },
    {
      field: "priority",
      header: "Priority",
      dataType: "text",
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        return (
          <MemoizedMultiSelect
            disabled={props.operator === "*"}
            selectionLimit={props.operator === positionOperator.IN ? 100 : 1}
            value={props.value}
            options={memorizedPriorities}
            placeholder="Priority"
            optionLabel="name"
            optionValue="code"
            onChange={(e: any) => {
              props.onValueChange(e?.value);
            }}
            style={{ width: "100%" }}
            useVirtualScroll={true}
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
          <MemoizedDropdown
            value={props.value}
            options={memorizedWorkflow}
            placeholder="Workflow"
            optionLabel="name"
            optionValue="id"
            onChange={(e: any) => {
              props.onValueChange(e?.value);
            }}
            style={{ width: "100%", borderColor: "#a0d2fa", borderWidth: "2px" }}
            useVirtualScroll={true}
          />
        );
      },
    },
  ];

  return <DmnV2 code={code} ref={ref} columnsSchema={dmnSchema} />;
});

export default WorkflowDMNPage;
