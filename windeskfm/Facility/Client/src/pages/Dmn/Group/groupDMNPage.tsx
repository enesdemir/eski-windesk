// Updated version of GroupDmn using useRowPair context per row.
import { useAppSelector } from "@/app/hook";
import { useGetdmnGroupQuery } from "@/graphql/queries/workorder/dmn.queries.general.hooks";
import useToast from "@/hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { useEffect, useMemo, useRef, useState, memo } from "react";
import { useTranslation } from "react-i18next";
import { newQuery, newQueryV2 } from "../Common";
import DmnService from "../../../services/dmn";
import CustomWorkOrderTreeClassificationCheckbox from "@/components/CustomWorkOrderTreeClassificationCheckbox/CustomWorkOrderTreeClassificationCheckbox";
import WorkOrderClassificationService from "@/services/workorderclassifications";
import FacilityStructureLazy from "@/services/facilitystructurelazy";
import ZoneService from "@/services/zone";
import { Node } from "@/interfaces/node";
import { useForm } from "react-hook-form";
import WorkflowService from "../../../services/workflow";
import { DmnV2, positionOperator } from "../v2/DmnV2";
import React from "react";
import { useSearchParams } from "react-router-dom";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { useRowPair } from "../RowPairContext";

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
  value,
  options,
  placeholder,
  optionLabel,
  optionValue,
  onChange,
  style,
  showClear = true,
  display = "chip",
  useVirtualScroll = false,
  itemTemplate
}: any) => (
  <MultiSelect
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
    display={display}
    itemTemplate={itemTemplate}
    {...(useVirtualScroll && options?.length > 50 ? { virtualScrollerOptions: VIRTUAL_SCROLL_OPTIONS } : {})}
  />
));
const flattenChildren = (nodes: any[]): any[] => {
  let result: any[] = [];

  for (const node of nodes) {
    result.push({
      code: node?.code,
      name: node?.name,
      key: node?.key,
    });

    if (node?.children) {
      result = result.concat(flattenChildren(node?.children));
    }
  }

  return result;
};

const GroupDmn = React.forwardRef(({ code }, ref): any => {
  const { toast } = useToast();
  const { auth } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();
  const wsId = Number(searchParams.get("id"));

  const isZoneGroupDmnFeatureFlag = useFeatureFlag('zone_group_dmn')

  const [stateId, setStateId] = useState<any[]>([]);
  const [maingroups, setMainGroups] = useState<any[]>([]);
  const [issueRequestTypeData, setIssueRequestTypeData] = useState<Node[]>([]);
  const [woCategoriesData, setWoCategoriesData] = useState<Node[]>([]);
  const [AdditionalSupportData, setAdditionalSupportData] = useState<Node[]>([]);
  const [MaterialRequestCategoryData, setMaterialRequestCategoryData] = useState<Node[]>([]);
  const [buildings, setBuildings] = useState<any[]>([]);
  const [zonesData, setZonesData] = useState<any[]>([]);
  const categoryFlatMap = useRef({})

  const { control, setValue } = useForm();

  
  useEffect(() => {
    console.log("Initializing classifications...");
    getClassification("IssueRequestType", setIssueRequestTypeData);
    getClassification("WoCategory", setWoCategoriesData);
    getClassification("AdditionalSupportRequestType", setAdditionalSupportData);
    getClassification("MaterialRequestCategory", setMaterialRequestCategoryData);
    getBuildings();
  }, []);

  useEffect(()=>{
    if(isZoneGroupDmnFeatureFlag) {
      getZonesWithBuilding();
    }
  },[isZoneGroupDmnFeatureFlag])



  const getClassification = async (label: string, setter: (val: Node[]) => void) => {
    console.log(`Fetching classification for label: ${label}`);
    const res = await WorkOrderClassificationService.findSelectedClassification({ label: [label] });
    const temp = res?.data?.root?.children[0]?.children.map((child: Node) => ({
      code: child?.code,
      name: child?.name,
      key: child?.key,
    }));
    console.log(`Fetched ${temp?.length} entries for ${label}`);
    setter(temp);
    const flatMapped = flattenChildren(res?.data?.root?.children[0]?.children);
    categoryFlatMap.current[label] = flatMapped
    console.log(categoryFlatMap.current)
  };

  const getGroupsOfWorkflow = async (workflowId: any,setStates:any,setGroups:any) => {
    console.log("Fetching groups of workflow:", workflowId);
    await WorkflowService.getGroupsOfWorkflow(workflowId, true)
      .then((res: any) => {
        console.log("Groups fetched:", res?.data?.states);
        setStates(res?.data?.states);
        setGroups(res?.data?.states);
        // for (let i = 0; i < res?.data?.states?.length; i++) {
        //   setStates((prevState) => [...(prevState || []), { id: res?.data?.states[i]?.id, name: res?.data?.states[i]?.name }]);
        // }
      })
      .catch((err) => {
        console.error("Error fetching groups of workflow:", err);
      });
  };

  const getBuildings = async ()=>{
    FacilityStructureLazy.findAll().then((res)=>{
      setBuildings(res?.data?.children.map((child:any)=>({
        name: child?.name,
        key: child?.key,
        id: child?.id,
      })));
    }).catch((err)=>{
      console.log("error getting buildings",err);
    })
  }

  const getZonesWithBuilding = async () => {
    try {
      const res = await ZoneService.getZonesWithBuilding();
      setZonesData(res?.data || []);
    } catch (err) {
      console.log("error getting zones with building", err);
    }
  };

  const { data } = useGetdmnGroupQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      parentOfWorkSpacesWhere2: { id: wsId },
      workSpaceMainsWhere2: { realm: auth.realm },
      parentOfStatesWhere2: { isDefault: true },
      where: { edge: { isDeleted: false }, node: { isDeleted: false } },
      taskTypeWhere2: { language, isDeleted: false },
      parentOfWorkFlowsWhere2: { isDeleted: false },
    },
  });

  useEffect(() => {
    console.log("GraphQL data fetched:", data);
  }, [data]);

  const memorizedWorkFlows = useMemo(() => {
    const flows = newQuery(data?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.workflows?.[0], ["parentOfWorkFlows"], ["id", "name"]);
    console.log("Memorized workflows:", flows);
    return flows;
  }, [data]);

  const dmnSchema = [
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
          getGroupsOfWorkflow(props.value,(val: any)=>{
            updateField("stateOptions",val)
          },(val: any)=>{
            updateField("groupOptions",val)
          });
        }, [memorizedWorkFlows]);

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
                (parentOfWorkflow) => parentOfWorkflow.id ===  e.value,
              );
              updateField("workflowName", foundWorkFlow?.taskType?.[0]?.code);
              updateField("workflow", e.value);
              getGroupsOfWorkflow(e.value,(val: any)=>{
                updateField("stateOptions",val)
              },(val: any)=>{
                updateField("groupOptions",val)
              });
              
            }}
            style={{ width: "100%" }}
            useVirtualScroll={true}
          />
        );
      },
    },
    {
      field: "category",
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
        : selectedWorkflowName.includes("MaterialRequest001")
        ? MaterialRequestCategoryData
        : woCategoriesData;
        const optionsKey = selectedWorkflowName?.includes("AdditionalSupport001")
        ? "AdditionalSupportRequestType"
        : selectedWorkflowName?.includes("Issue001")
        ? "IssueRequestType"
        : selectedWorkflowName?.includes("MaterialRequest001")
        ? "MaterialRequestCategory"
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
            setCode={(val: any) => {
              updateField("category", val);
              props.onValueChange(val);
            }}
            required="required"
            moduleType="dmn"
          /></div>
        );
      },
    },
    {
      field: "building",
      header: "Building",
      dataType: "text",
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
      
        useEffect(() => {
          updateField("building", props.value);
        }, []);

        return (
          <MemoizedMultiSelect
            disabled={props.operator === "*"}
            value={state.building ?? props.value}
            options={buildings}
            placeholder="Building"
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              updateField("building", e.value);
              props.onValueChange(e.value);
            }}
            style={{ width: "100%" }}
            useVirtualScroll={true}
          />
        );
      },
    },

    // feature flage bağlayacan sonra ilgili yerlerde zone çekip onu koyacan
    ...(isZoneGroupDmnFeatureFlag ? [{
      field: "zone",
      header: "Zone",
      dataType: "text",
      possibleOperators: [positionOperator.IN, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
      
        useEffect(() => {
          updateField("zone", props.value);
        }, []);

        // Transform zones data to tree structure for MultiSelect
        const zoneOptions = zonesData.flatMap((building) => 
          building.zones?.zones?.map((zone: any) => ({
            name: `${building.name} - ${zone.name}`,
            value: zone.key,
            buildingName: building.name,
            zoneName: zone.name,
            code: zone.code,
            spaceNames: zone.spaceNames
          })) || []
        );

        return (
          <MemoizedMultiSelect
            disabled={props.operator === "*"}
            value={state.zone ?? props.value}
            options={zoneOptions}
            placeholder="Zone"
            optionLabel="name"
            optionValue="value"
            onChange={(e) => {
              updateField("zone", e.value);
              props.onValueChange(e.value);
            }}
            style={{ width: "100%" }}
            useVirtualScroll={true}
            itemTemplate={(option) => (
              <div>
                <div><strong>{option.buildingName}</strong></div>
                <div>{option.zoneName} ({option.code})</div>
                {option.spaceNames && (
                  <div style={{ fontSize: '0.8em', color: '#666' }}>
                    Spaces: {option.spaceNames}
                  </div>
                )}
              </div>
            )}
          />
        );
      },
    }]: []),
    {
      field: "state",
      header: "State",
      dataType: "text",
      possibleOperators: [positionOperator.EQUAL, positionOperator.ANY],
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        console.log(state)
        useEffect(()=>{
          updateField('state', props.value);
        },[]);
        return (
          <MemoizedDropdown
            disabled={props.operator === "*"}
            value={state.state ?? props.value}
            options={state?.stateOptions ??[]}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              console.log("State changed:", e.value);
              updateField("state", e.value);
              props.onValueChange(e.value);
            }}
            placeholder="State"
            style={{ width: "100%" }}
            useVirtualScroll={true}
          />
        );
      },
    },
    {
      field: "userGroup",
      header: "Group",
      dataType: "text",
      possibleOperators: null,
      isResult: true,
      component: (props: any) => {
        const { state, updateField } = useRowPair(props.rowId);
        const groupOptions = state?.groupOptions ?? []
        const selectedState = groupOptions.find((s: any) => s.id === state.state);
        const formattedGroups = selectedState?.stateGroups?.map((g: any) => ({
          id: typeof g.id === "object" ? g?.id?.low : g?.id,
          name: g?.name,
        }));
        console.log("Setting group options from state:", formattedGroups);
        return (
          <MemoizedDropdown
            value={ props.value}
            options={formattedGroups ?? []}
            placeholder="Group"
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              console.log("User group selected:", e.value);
              updateField("userGroup", e.value);
              props.onValueChange(e.value);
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

export default GroupDmn;
