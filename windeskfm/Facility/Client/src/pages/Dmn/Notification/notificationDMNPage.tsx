import { useAppSelector } from "@/app/hook";
import { useGetWorkflowsOfWorkspaceQuery } from "@/graphql/queries/workorder/dmn.queries.general.hooks";
import { useNotificationNodesQuery } from "@/graphql/queries/notification/notification.queries.general.hooks";
import useToast from "@/hooks/useToast";
import React, { useEffect, useMemo, useState, memo } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { addNewRuleAndMerge, newQuery, parseDMN } from "../Common";
import DmnService from "../../../services/dmn";
import WorkflowService from "../../../services/workflow";
import { useStatesOfWorkFlowQuery } from "@/graphql/queries/workorder/dmn.queries.hooks";
import { Dropdown } from "primereact/dropdown";
import { DmnV2, positionOperator } from "../v2/DmnV2";
import { MultiSelect } from "primereact/multiselect";
import { useSearchParams } from "react-router-dom";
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

const NotificationDmnPage = React.forwardRef(({ code }, ref) => {
  const { toast } = useToast();
  const { auth } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();
  const wsId = searchParams.get('id') as unknown as number;

  const [selectedWorkflow, setSelectedWorkflow] = useState<number | null>(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedNotificationChannel, setSelectedNotificationChannel] = useState(null);
  const [selectedNotificationValue, setSelectedNotificationValue] = useState(null);
  const [selectedNotificationUserType, setSelectedNotificationUserType] = useState(null);
  const [states, setStates] = useState([]);

  const { data, loading, error } = useGetWorkflowsOfWorkspaceQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      parentOfWorkSpacesWhere2: { id: ~~wsId },
      workSpaceMainsWhere2: { realm: auth?.realm },
    },
  });

  const { data: workflowStatesData } = useStatesOfWorkFlowQuery({
    notifyOnNetworkStatusChange: true,
    variables: { statesOfWorkFlowId: selectedWorkflow ?? 0 },
    skip: !selectedWorkflow,
  });

  useEffect(() => {
    console.log("Selected workflow:", selectedWorkflow);
    console.log("Workflow states data:", workflowStatesData);
    if (workflowStatesData?.statesOfWorkFlow?.states) {
      setStates(workflowStatesData?.statesOfWorkFlow?.states);
    }
  }, [selectedWorkflow, workflowStatesData]);

  const { data: data1 } = useNotificationNodesQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: { realm_EQ: auth?.realm },
      parentOfNotificationUserTypeWhere2: { language_EQ: language, isDeleted_EQ: false },
      notificationActionMainsWhere2: { realm_EQ: auth?.realm },
      parentOfNotificationActionWhere2: { language_EQ: language, isDeleted_EQ: false },
      emailTemplateMainsWhere2: { realm_EQ: auth?.realm },
      parentOfEmailTemplateWhere2: { isDeleted_EQ: false },
      mobileNotificationTemplateMainsWhere2: { realm_EQ: auth?.realm },
      parentOfMobileNotificationTemplateWhere2: { isDeleted_EQ: false },
    },
  });

  useEffect(() => {
    console.log("Notification data:", data1);
  }, [data1]);

  const memorizedWorkflow = useMemo(() => {
    const result = newQuery(data?.workSpaceMains[0].parentOfWorkSpaces[0].workflows[0], ["parentOfWorkFlows"], ["name", "id"]);
    console.log("Memorized workflows:", result);
    return result;
  }, [data]);

  const memorizedNotificationChannel = useMemo(() => {
    const result = newQuery(data1?.notificationActionMains?.[0], ["parentOfNotificationAction"], ["id", "name", "code"]).filter(
      (item) => item?.code === "0" || item?.code === "1" || item?.code === "2"
    );
    console.log("Notification channels:", result);
    return result;
  }, [data1]);

  const memorizedEmailTemplates = useMemo(() => {
    const result = newQuery(data1?.emailTemplateMains[0], ["parentOfEmailTemplate"], ["name", "key"]);
    console.log("Email templates:", result);
    return result;
  }, [data1]);

  const memorizedMobilNotification = useMemo(() => {
    const result = newQuery(data1?.mobileNotificationTemplateMains[0], ["parentOfMobileNotificationTemplate"], ["name", "key"]);
    console.log("Mobile templates:", result);
    return result;
  }, [data1]);

  const memorizedNotificationUserType = useMemo(() => {
    const result = newQuery(data1?.notificationUserTypeMains[0], ["parentOfNotificationUserType"], ["name", "code"]);
    console.log("Notification user types:", result);
    return result;
  }, [data1]);

  const dmnSchema = [
    {
      field: 'workflow',
      header: 'Workflow',
      dataType: 'text',
      possibleOperators: [positionOperator.EQUAL, positionOperator.ANY],
      component: (props: any) => {      
        const {updateField,state} = useRowPair(props.rowId);
        useEffect(() => {
          updateField("workflow", props.value);
        },[])
        return <MemoizedDropdown
          disabled={props.operator === "*"}
          value={props.value}
          options={memorizedWorkflow}
          placeholder="Workflow"
          optionLabel="name"
          optionValue="id"
          onChange={(e: any) => { updateField("workflow", e.value); console.log("Workflow changed"); props.onValueChange(e?.value); }}
          style={{ width: "100%" }}
          useVirtualScroll={true}
        />
      }
    }, {
      field: 'state',
      header: 'State',
      dataType: 'text',
      possibleOperators: [positionOperator.EQUAL, positionOperator.ANY],
      component: (props: any) => {
        const {state} = useRowPair(props.rowId);
        const { data: workflowStatesData } = useStatesOfWorkFlowQuery({
          notifyOnNetworkStatusChange: true,
          variables: { statesOfWorkFlowId: state?.workflow ?? 0 },
          // skip: !selectedWorkflow,
        });
        return <MemoizedDropdown
          disabled={props.operator === "*"}
          value={props.value}
          options={workflowStatesData?.statesOfWorkFlow?.states ?? []}
          placeholder="State"
          optionLabel="name"
          optionValue="id"
          onChange={(e: any) => { console.log("State changed:", e.value); props.onValueChange(e?.value); }}
          style={{ width: "100%" }}
          useVirtualScroll={true}
        />
      }
    }, {
      field: 'notificationChannel',
      header: 'Notification Channel',
      dataType: 'text',
      isResult: true,
      possibleOperators: null,
      component: (props: any) => {
        const {updateField} = useRowPair(props.rowId);
        
        return <MemoizedDropdown
          value={props.value}
          options={memorizedNotificationChannel}
          placeholder="Notification Channel"
          optionLabel="name"
          optionValue="code"
          onChange={(e) => { console.log("Notification Channel changed:", e.value);
            updateField("notificationChannel", e.value);
            props.onValueChange(e?.value); }}
          style={{ width: "100%" }}
        />
      }
    }, {
      field: 'notificationValue',
      header: 'Notification Value',
      dataType: 'text',
      possibleOperators: null,
      isResult: true,
      component: (props: any) => {
        const {state} = useRowPair(props.rowId);
        return <MemoizedDropdown
          value={props.value}
          options={state?.notificationChannel  === "1" ? memorizedEmailTemplates : memorizedMobilNotification}
          placeholder="Notification Value"
          optionLabel="name"
          optionValue="key"
          onChange={(e) => { 
            console.log("Notification Value changed:", e); 
            setSelectedNotificationValue(e.value);
            props.onValueChange(e?.value);
          }}
          style={{ width: "100%" }}
          useVirtualScroll={true}
        />
      }
    }, {
      field: 'notificationUserType',
      header: 'Notification User Type',
      dataType: 'text',
      possibleOperators: null,
      isResult: true,
      component: (props: any) => {
        return <MemoizedDropdown
          value={props.value}
          options={memorizedNotificationUserType}
          placeholder="Notification User Type"
          optionLabel="name"
          optionValue="code"
          onChange={(e) => { console.log("User type changed:", e.value); props.onValueChange(e?.value); }}
          style={{ width: "100%", borderColor: "#a0d2fa", borderWidth: "2px" }}
          useVirtualScroll={true}
        />
      }
    }
  ];

  return (
    <DmnV2 code={code} ref={ref} columnsSchema={dmnSchema} />
  );
});

export default NotificationDmnPage;
