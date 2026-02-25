import { Button } from "primereact/button";
import { Divider } from "primereact/divider";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Toolbar } from "primereact/toolbar";
import { Calendar } from "primereact/calendar";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAppSelector } from "@/app/hook";
import { useEffect, useState } from "react";
import ComponentPage from "@/pages/WorkSpaces/WorkOrder/Task/components/FormMaterials/Components/ComponentPage";
import { InputMask } from "primereact/inputmask";
import IssueRequestTypeFullTextSearch from "./IssueRequestTypeFullTextSearch";
import SpaceFullTextSearch from "./SpaceFullTextSearch";
import { CallDirection, CallStatus, CallChannel, CallResultCode } from "@/graphql/types/workorder.types.d";
import moment from "moment";
import useToast from "@/hooks/useToast";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { Tag } from "primereact/tag";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Checkbox, CheckboxChangeEvent } from "primereact/checkbox";
import { SignumConfirmDialog } from "@components/SignumComponents";
import { useCreateCallMutation, useUpdateCallMutation } from "@/graphql/mutations/workorder/call.mutations.hooks";
import { DocumentsForCall } from "./DocumentsForCall";
import WorkOrderClassificationService from "@/services/workorderclassifications";
import { CallSource, SlaTypeEnum } from "@/Enums/Call/call.enum";
import { RelatedIssueRootCauseForClosedTask } from "@/Enums/Workorder/workorder.enum";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import KarelService from "@/services/karel";
import TaskService from "@/services/tasks";
import env from "@env";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";

interface CurrentCall {
  uid: string;
  code: string;
  status: string;
  channel: string;
  resultCode: string;
}

interface Params {
  callUserReferenceId: string;
  issuePreData: any[];
  setIssuePreData: (data: any[]) => void;
  handleResetCallerUser?: () => void;
  currentCall: CurrentCall;
  setCurrentCall: React.Dispatch<React.SetStateAction<CurrentCall>>;
  callSource?: string;
  selectedCallData?: any;
  setShowCreateCallDia?: React.Dispatch<React.SetStateAction<boolean>>;
  phoneCallData?: any;
  missedCallTaskData?: any;
  handleCloseTaskTab?: () => void;
  relatedTaskData?: any;
}

interface UnderutilizationCategory {
  name: string;
  code: string;
}

interface FormValues {
  description: string;
  requestedComponents: { id: string; name: string };
  requestedSpacesFrom: any;
  requestedSpacesTo: any;
  requestType: any;
  additionalSupportRequestType: string | null;
  appointmentDate: string;
  contactNumber: string;
  patientName: string;
  patientProtocolNumber: string;
  viewingDate: string;
  viewingPlaningDate: string;
  underutilizationCategory: UnderutilizationCategory | null;
  underutilizationArea: any;
  isComplaintRequest: boolean;
}

export const CallRecord = ({
  callUserReferenceId,
  issuePreData,
  setIssuePreData,
  handleResetCallerUser,
  currentCall,
  setCurrentCall,
  callSource,
  selectedCallData,
  setShowCreateCallDia,
  phoneCallData,
  missedCallTaskData,
  handleCloseTaskTab,
  relatedTaskData,
}: Params) => {
  const [appointmentDateOnly, setAppointmentDateOnly] = useState<Date | null>(null);
  const [appointmentTime, setAppointmentTime] = useState<string>("");
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "" });
  const [showComponents, setShowComponents] = useState(false);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { toast } = useToast();
  const [isRelocationRequest, setIsRelocationRequest] = useState(false);
  const [imagingRequest, setImagingRequest] = useState(false);
  const [isUnderutilization, setIsUnderutilization] = useState(false);
  const [showLineCutConfirm, setShowLineCutConfirm] = useState(false);
  const [showWrongCallConfirm, setShowWrongCallConfirm] = useState(false);
  const [showInfoProvidedConfirm, setShowInfoProvidedConfirm] = useState(false);
  const [showCreateRecordConfirm, setShowCreateRecordConfirm] = useState(false);
  const [showEndCallConfirm, setShowEndCallConfirm] = useState(false);
  const [showPhoneNotAnsweredConfirm, setShowPhoneNotAnsweredConfirm] = useState(false);
  const [showCallerNotReachedConfirm, setShowCallerNotReachedConfirm] = useState(false);
  const [issueSlaInfo, setIssueSlaInfo] = useState<any>(null);
  const [triageKey, setTriageKey] = useState(0);
  const [previousIssueRequestTypeDescription, setPreviousIssueRequestTypeDescription] = useState<string>("");
  const [createTaskLoading, setCreateTaskLoading] = useState<boolean>(false);
  const [codeAdditionalServiceRequestType, setCodeAdditionalServiceRequestType] = useState("");
  const callCenterTriggerKarelService = useFeatureFlag("call_center_end_process_trigger_karel_service");

  console.log("callSource", callSource);

  const sessionUser = useAppSelector((state) => state?.auth?.auth?.id);

  const defaultWorkSpace = useAppSelector(
    (state: { defaultWorkSpace: { items: any } }) => state.defaultWorkSpace.items,
  );

  const validateRequestedBy = (): boolean => {
    if (!callUserReferenceId) {
      toast.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("Requested by is required to create a call record"),
        life: 3000,
      });
      return false;
    }
    return true;
  };

  const schema = yup.object({
    description: yup
      .string()
      .required(t("This field is required"))
      .max(20000, t("This field accepts max {{count}} characters", { count: 20000 })),
    requestType: yup.object().when("isComplaintRequest", {
      is: false,
      then: (schema) => schema.required(t("This field is required")).nullable(),
      otherwise: (schema) => schema.nullable(),
    }),
    additionalSupportRequestType: yup.string().when("isComplaintRequest", {
      is: true,
      then: (schema) => schema.required(t("This field is required")).nullable(),
      otherwise: (schema) => schema.nullable(),
    }),
    requestedSpacesFrom: yup.object().when("isComplaintRequest", {
      is: false,
      then: (schema) => schema.required(t("This field is required")).nullable(),
      otherwise: (schema) => schema.nullable(),
    }),
  });

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
    control,
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      description: "",
      requestedComponents: { id: "", name: "" },
      requestedSpacesFrom: null,
      requestedSpacesTo: null,
      requestType: null,
      additionalSupportRequestType: null,
      appointmentDate: "",
      contactNumber: "",
      patientName: "",
      patientProtocolNumber: "",
      viewingDate: "",
      viewingPlaningDate: "",
      underutilizationCategory: null,
      underutilizationArea: null,
      isComplaintRequest: false,
    },
    resolver: yupResolver(schema),
  });

  console.log("selectedCallData in CallRecord", selectedCallData);

  console.log("phoneCallData", phoneCallData);

  const isComplaintRequest = watch("isComplaintRequest");

  useEffect(() => {
    if (
      (callSource === CallChannel.Email || callSource === CallChannel.Web || callSource === CallChannel.Dispute) &&
      selectedCallData
    ) {
      // setValue("description", selectedCallData?.description || "");

      // Handle requestedSpacesFrom from GraphQL connection structure
      const requestedSpaceFromEdges = selectedCallData?.requestedSpaceFromConnection?.edges;
      const requestedSpaceFrom = requestedSpaceFromEdges?.[0]?.node;

      const { space, floor, block, building } = selectedCallData?.requestedSpaceFromAllPath?.[0] || {};
      const locationAllPath = [space?.code, building?.name, block?.name, floor?.name, space?.name]
        .filter(Boolean)
        .join(" >> ");

      if (requestedSpaceFrom) {
        setValue("requestedSpacesFrom", {
          spaceId: requestedSpaceFrom?.referenceId,
          hierarchy: locationAllPath, // This is what AutoComplete displays
          space: {
            id: requestedSpaceFrom?.referenceId,
            name: `Space ${requestedSpaceFrom?.referenceId}`,
            key: selectedCallData?.requestedSpaceFromAllPath?.[0]?.space?.key,
          },
        });
      }

      // Handle requestType from GraphQL connection structure
      const issueRequestTypeEdges = selectedCallData?.issueRequestTypeConnection?.edges;
      const issueRequestType = issueRequestTypeEdges?.[0]?.node;

      if (issueRequestType) {
        setValue("requestType", {
          hierarchy: selectedCallData?.issueRequestTypeAllPath?.[0]?.name,
          issueRequestType: {
            code: issueRequestType?.code,
            name: issueRequestType?.name,
            key: issueRequestType?.key,
          },
        });
      }

      // Handle requestedComponents from GraphQL connection structure
      const requestedComponentEdges = selectedCallData?.requestedComponentConnection?.edges;
      const requestedComponent = requestedComponentEdges?.[0]?.node;

      if (requestedComponent) {
        setValue("requestedComponents", {
          id: selectedCallData?.requestedComponentOriginal?.[0]?.id,
          name: selectedCallData?.requestedComponentOriginal?.[0]?.name,
        });
      }

      const contactNumber = selectedCallData?.contactNumber;
      if (contactNumber) {
        setValue("contactNumber", contactNumber);
      }
    }

    if (phoneCallData?.location) {
      setValue("requestedSpacesFrom", {
        spaceId: phoneCallData.location.space?.id?.toString(),
        hierarchy: phoneCallData.location.locationName,
        space: {
          id: phoneCallData.location.space?.id,
          name: phoneCallData.location.space?.name,
          key: phoneCallData.location.space?.key,
        },
      });
    }

    if (phoneCallData?.ani) {
      let description = `\n\n${t("Contact Number")} : ${phoneCallData.ani}`;
      setValue("description", description);
    }

    if (missedCallTaskData?.location) {
      setValue("requestedSpacesFrom", {
        spaceId: missedCallTaskData.location.space?.id?.toString(),
        hierarchy: missedCallTaskData.location.locationName,
        space: {
          id: missedCallTaskData.location.space?.id,
          name: missedCallTaskData.location.space?.name,
          key: missedCallTaskData.location.space?.key,
        },
      });
    }

    if (callSource === CallSource.ISSUE && relatedTaskData) {
      setValue("requestedSpacesFrom", {
        spaceId: relatedTaskData.location.space?.id?.toString(),
        hierarchy: relatedTaskData.location.locationName,
        space: {
          id: relatedTaskData.location.space?.id,
          name: relatedTaskData.location.space?.name,
          key: relatedTaskData.location.space?.key,
        },
      });

      setValue("requestedComponents", {
        id: relatedTaskData?.requestedComponents?.id,
        name: relatedTaskData?.requestedComponents?.name,
      });
    }

    if (callSource === CallChannel.Complaint) {
      setValue("isComplaintRequest", true);
    }
  }, [selectedCallData, callSource, phoneCallData, missedCallTaskData, relatedTaskData]);

  const [createCallMutation, { data, loading: createCallLoading, error }] = useCreateCallMutation();

  const [updateCallMutation, { data: updateCallData, loading: updateCallLoading, error: updateCallError }] =
    useUpdateCallMutation();

  const createIssueTask = async (callData: any) => {
    let enhancedDescription = callData?.description || "";

    if (callData?.requestedSpaceTo && callData?.requestedSpaceTo.length > 0) {
      if (callData?.whereFrom?.hierarchy) {
        enhancedDescription += `\n${t("Where from?")}: ${callData?.whereFrom?.hierarchy}`;
      }
      if (callData?.whereTo?.hierarchy) {
        enhancedDescription += `\n${t("Where To?")}: ${callData?.whereTo?.hierarchy}`;
      }
    }

    if (callData?.patientFullName) {
      enhancedDescription += `\n${t("Patient Name and Surname")}: ${callData?.patientFullName}`;
    }

    if (callData?.patientProtocolNumber) {
      enhancedDescription += `\n${t("Patient Protocol Number")}: ${callData?.patientProtocolNumber}`;
    }

    if (callData?.contactNumber) {
      enhancedDescription += `\n${t("Contact Mobile Number")}: ${callData?.contactNumber}`;
    }

    let taskParams: any = {
      ...(!isComplaintRequest && { auto: true }),
      createTaskParamsInput: {
        isMyWork: true,
        slaType: callData?.slaType,
      },
      taskPropsInput: {
        name: callData?.requestType?.name,
        description: enhancedDescription,
        ...(callData?.appointmentDate && { appointmentDate: callData?.appointmentDate }),
        timeZone: "Turkey",
      },
      createTaskRelationsOutInput: {
        requestedBy: [
          {
            id: callUserReferenceId,
            label: ["User"],
          },
        ],
        ...(callData?.requestedSpaceFrom?.[0]?.id && {
          requestedSpaces: [
            {
              id: callData?.requestedSpaceFrom?.[0]?.id?.toString(),
              label: ["Space"],
            },
          ],
        }),
        ...(callData?.requestedComponent?.[0]?.id && {
          requestedComponents: [
            {
              id: callData?.requestedComponent?.[0]?.id?.toString(),
              label: ["Component"],
            },
          ],
        }),
        createdBy: [{ id: sessionUser, label: ["User"] }],
      },
      createTaskRelationsInCodeInput: {
        templatedBy: isComplaintRequest ? TaskType.Complaint : TaskType.Issue,
        ...(isComplaintRequest
          ? { additionalSupportRequestType: [codeAdditionalServiceRequestType] }
          : { issueRequestType: [callData?.issueRequestType] }),
      },
      createTaskRelationsInIdInput: {
        callId: callData?.uid,
      },
      slaType: callData?.slaType,
    };

    setCreateTaskLoading(true);
    TaskService.createTaskV2(taskParams)
      .then(async (res: any) => {
        setIssuePreData([
          isComplaintRequest
            ? { taskCode: res?.data?.[0]?.taskCode }
            : {
                taskCode: res?.data?.taskCode,
                slaTime: res?.data?.slaTime,
                appointmentDate: res?.data?.appointmentDate,
              },
          ...issuePreData,
        ]);

        // appointmentTask ilişkisini Call'a ekleme
        await updateCallMutation({
          variables: {
            updateCallInput: {
              uid: callData?.uid,
              appointmentTask: {
                taskCode: res?.data?.taskCode,
                categoryProtocolCode: res?.data?.categoryProtocolCode,
                performanceParameter: res?.data?.performanceParameter,
                slaTime: JSON.stringify(res?.data?.slaTime),
                timeZone: res?.data?.timeZone,
                issueRequestType: callData?.issueRequestType,
                requestedSpaceFrom: callData?.requestedSpaceFrom?.[0]?.id?.toString(),
                requestedSpaceTo: callData?.requestedSpaceTo?.[0]?.id?.toString(),
                requestedComponent: callData?.requestedComponent?.[0]?.id?.toString(),
                appointmentDate: callData?.appointmentDate,
                description: callData?.description,
                requestedBy: callUserReferenceId,
                jobId: res?.data?.jobId,
              },
            },
          },
        });

        resetCallForm(false);
        setCreateTaskLoading(false);

        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${isComplaintRequest ? res?.data?.[0]?.taskCode : res?.data?.taskCode} ` + t("created successfully"),
          life: 3000,
        });
      })
      .catch((err) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const createRelatedIssueTask = async (callData: any) => {
    let enhancedDescription = callData?.description || "";

    if (callData?.requestedSpaceTo && callData?.requestedSpaceTo.length > 0) {
      if (callData?.whereFrom?.hierarchy) {
        enhancedDescription += `\n${t("Where from?")}: ${callData?.whereFrom?.hierarchy}`;
      }
      if (callData?.whereTo?.hierarchy) {
        enhancedDescription += `\n${t("Where To?")}: ${callData?.whereTo?.hierarchy}`;
      }
    }

    if (callData?.patientFullName) {
      enhancedDescription += `\n${t("Patient Name and Surname")}: ${callData?.patientFullName}`;
    }

    if (callData?.patientProtocolNumber) {
      enhancedDescription += `\n${t("Patient Protocol Number")}: ${callData?.patientProtocolNumber}`;
    }

    if (callData?.contactNumber) {
      enhancedDescription += `\n${t("Contact Mobile Number")}: ${callData?.contactNumber}`;
    }

    let taskParams: any = {
      createTaskParamsInput: {
        isMyWork: true,
        slaType: callData?.slaType,
      },
      taskPropsInput: {
        name: callData?.requestType?.name,
        description: enhancedDescription,
        ...(callData?.appointmentDate && { appointmentDate: callData?.appointmentDate }),
        timeZone: "Turkey",
      },
      createTaskRelationsOutInput: {
        requestedBy: [
          {
            id: callUserReferenceId,
            label: ["User"],
          },
        ],
        ...(callData?.requestedSpaceFrom?.[0]?.id && {
          requestedSpaces: [
            {
              id: callData?.requestedSpaceFrom?.[0]?.id?.toString(),
              label: ["Space"],
            },
          ],
        }),
        ...(callData?.requestedComponent?.[0]?.id && {
          requestedComponents: [
            {
              id: callData?.requestedComponent?.[0]?.id?.toString(),
              label: ["Component"],
            },
          ],
        }),
        createdBy: [{ id: sessionUser, label: ["User"] }],
      },
      createTaskRelationsInCodeInput: {
        templatedBy: TaskType.Issue,
        issueRequestType: [callData?.issueRequestType],
      },
      createTaskRelationsInIdInput: {
        originiatedBy: relatedTaskData?.id?.toString(),
      },
      slaType: callData?.slaType,
    };

    setCreateTaskLoading(true);
    TaskService.createTaskV2(taskParams)
      .then(async (res: any) => {
        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${res?.data?.[0]?.taskCode} ` + t("created successfully"),
          life: 3000,
        });
        resetCallForm(false);

        // Rooot cause update

        const targetState = relatedTaskData?.currentState?.nextStateStatesConnection?.edges?.filter(
          (edge: any) => edge?.node?.isRelatedIssueTargetState,
        )[0]?.node;

        if (targetState?.id) {
          let rootCauseUpdateNode: any = {};
          let rootCauseDescriptionUpdateNode: any = {};
          let updatedNodeArray: any = {};

          rootCauseUpdateNode = {
            label: ["Task"],
            identifier: relatedTaskData?.id?.toString(),
            variableName: "rootCause",
            value: relatedTaskData?.mainTaskRootCause?.code || "",
            updateType: "rootCause",
          };

          rootCauseDescriptionUpdateNode = {
            label: ["Task"],
            identifier: relatedTaskData?.id?.toString(),
            variableName: "rootCauseDescription",
            value: relatedTaskData?.latestRelatedNote || "",
            updateType: "rootCause",
          };

          updatedNodeArray = [rootCauseUpdateNode, rootCauseDescriptionUpdateNode];

          TaskService.updateTask(updatedNodeArray)
            .then(async () => {
              let changeStatusParams = {
                label: ["Task"],
                identifier: relatedTaskData?.id?.toString(),
                identifier_target: targetState?.id?.toString(),
                boolean2: true,
              };

              TaskService.changeStatus(changeStatusParams)
                .then(async () => {
                  handleCloseTaskTab && handleCloseTaskTab();
                  setShowCreateCallDia && setShowCreateCallDia(false);
                  setCreateTaskLoading(false);
                })
                .catch((err) => {
                  console.log("Error while changing status:", err);
                  if (err?.response?.data?.message?.code === "9012") {
                    setShowCreateCallDia && setShowCreateCallDia(false);
                    setCreateTaskLoading(false);
                  }
                });
            })
            .catch((err) => {
              console.log("Error while updating root cause:", err);
            });
        } else {
          setShowCreateCallDia && setShowCreateCallDia(false);
          setCreateTaskLoading(false);
        }
      })
      .catch((err) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const resetCallForm = (clearAll: boolean = false) => {
    if (clearAll) {
      reset({
        description: "",
        requestedComponents: { id: "", name: "" },
        requestedSpacesTo: null,
        requestType: null,
        appointmentDate: "",
        contactNumber: "",
        patientName: "",
        patientProtocolNumber: "",
        viewingDate: "",
        viewingPlaningDate: "",
        underutilizationCategory: null,
        underutilizationArea: null,
        requestedSpacesFrom: null,
      });

      setAppointmentDateOnly(null);
      setAppointmentTime("");
      handleResetCallerUser?.(); //NOTE: Whenever you connect the real soft phone call to the call center, you need to reset the caller user
      setTriageKey((prev) => prev + 1); // Force Triage component to re-render
    } else {
      reset({
        description: "",
        requestedComponents: { id: "", name: "" },
        requestedSpacesTo: null,
        requestType: null,
        appointmentDate: "",
        contactNumber: "",
        patientName: "",
        patientProtocolNumber: "",
        viewingDate: "",
        viewingPlaningDate: "",
        underutilizationCategory: null,
        underutilizationArea: null,
        requestedSpacesFrom: getValues("requestedSpacesFrom"), // Keep current value
      });

      setAppointmentDateOnly(null);
      setAppointmentTime("");
      setTriageKey((prev) => prev + 1); // Force Triage component to re-render
    }
  };

  const resetCurrentCall = (callData: Partial<CurrentCall> = {}) => {
    setCurrentCall((prev) => ({
      ...prev,
      uid: callData.uid || "",
      code: callData.code || "",
      status: callData.status || "",
      channel: callData.channel || "",
      resultCode: callData.resultCode || "",
    }));
  };

  const determineSlaType = (underutilizationCategory?: UnderutilizationCategory | null): SlaTypeEnum => {
    if (!underutilizationCategory?.code) {
      return SlaTypeEnum.SERVICE_DEFICIENCY;
    }

    switch (underutilizationCategory.code) {
      case "part":
        return SlaTypeEnum.USAGE_DEFICIENCY_HALF;
      case "full":
        return SlaTypeEnum.USAGE_DEFICIENCY_COMPLETE;
      default:
        return SlaTypeEnum.SERVICE_DEFICIENCY;
    }
  };

  const formatDuration = (duration: string): string => {
    if (!duration || duration === "-") {
      return "-";
    }

    const parts = duration.split(":");
    if (parts.length !== 3) {
      return duration;
    }

    const days = parseInt(parts[0], 10);
    const hours = parseInt(parts[1], 10);
    const minutes = parseInt(parts[2], 10);

    const result = [];

    result.push(`${days} ${days !== 1 ? t("days") : t("day")}`);
    result.push(`${hours} ${hours !== 1 ? t("hours") : t("hour")}`);
    result.push(`${minutes} ${minutes !== 1 ? t("minutes") : t("minute")}`);

    return result.join(" ");
  };

  const onSubmit = async (data: any) => {
    if (!validateRequestedBy()) {
      return;
    }
    const slaType = determineSlaType(data?.underutilizationCategory);

    const callParams = {
      appointmentDate: data?.appointmentDate ? moment(data?.appointmentDate).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      requestedComponent:
        data?.requestedComponents?.id !== undefined
          ? [{ id: data?.requestedComponents?.id?.toString(), label: ["Component"] }]
          : [],
      contactNumber: data?.contactNumber || "",
      description: data?.description || "",
      patientFullName: data?.patientName || "",
      patientProtocolNumber: data?.patientProtocolNumber || "",
      issueRequestType: data?.requestType?.issueRequestType?.code,
      requestedBy:
        callUserReferenceId !== undefined
          ? [
              {
                id: callUserReferenceId,
                label: ["User"],
              },
            ]
          : [],
      requestedSpaceFrom:
        data?.requestedSpacesFrom?.spaceId !== undefined
          ? [{ id: data?.requestedSpacesFrom?.spaceId, label: ["Space"] }]
          : [],
      requestedSpaceTo:
        data?.requestedSpacesTo?.spaceId !== undefined
          ? [{ id: data?.requestedSpacesTo?.spaceId, label: ["Space"] }]
          : [],
      viewingDate: data?.viewingDate ? moment(data?.viewingDate).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      viewingPlaningDate: data?.viewingPlaningDate
        ? moment(data?.viewingPlaningDate).format("YYYY-MM-DDTHH:mm:ss")
        : undefined,
      ANI: phoneCallData?.ani,
      DNIS: phoneCallData?.dnis,
      IVRDigits: phoneCallData?.ivrdigits,
      callCode: phoneCallData?.callercode,
      channel: callSource === CallSource.HELP_DESK ? CallChannel.Manual : CallChannel.Phone,
      direction: callSource === CallSource.MISSED_CALL ? CallDirection.Outbound : CallDirection.Inbound,
      resultCode: CallResultCode.Solved,
      status: CallStatus.Open,
      voiceRecordId: callSource === CallSource.MISSED_CALL ? missedCallTaskData.callId : phoneCallData?.callid,
      createdBy: sessionUser !== undefined ? [{ id: sessionUser, label: ["User"] }] : [],
      slaType: slaType,
    };

    if (
      currentCall.uid &&
      currentCall.uid !== "" &&
      currentCall.uid !== null &&
      currentCall.resultCode !== CallResultCode.GivenInfo
    ) {
      // if there is a call record in the screen use it and not create new one until user click "Görüşmeyi Sonlandır"
      await createIssueTask({
        ...callParams,
        appointmentDate: data?.appointmentDate,
        whereFrom: data?.requestedSpacesFrom,
        whereTo: data?.requestedSpacesTo,
        uid: currentCall.uid,
      })
        .then(() => {})
        .catch((err) => {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.message : err.message,
            life: 3000,
          });
        });
    } else if (callSource === CallSource.ISSUE && relatedTaskData) {
      await createRelatedIssueTask({
        ...callParams,
        appointmentDate: data?.appointmentDate,
        whereFrom: data?.requestedSpacesFrom,
        whereTo: data?.requestedSpacesTo,
      });
    } else {
      createCallMutation({
        variables: {
          createCallInput: callParams,
        },
      })
        .then(async (res) => {
          const newCallData = res?.data?.createCall?.[0];
          setCurrentCall((prev) => ({
            ...prev,
            uid: newCallData?.uid || "",
            code: newCallData?.code || "",
            status: newCallData?.status || "",
            channel: newCallData?.channel || "",
            resultCode: newCallData?.resultCode || "",
          }));
          await createIssueTask({
            ...callParams,
            appointmentDate: data?.appointmentDate,
            whereFrom: data?.requestedSpacesFrom,
            whereTo: data?.requestedSpacesTo,
            uid: newCallData?.uid,
          });

          if (callSource === CallSource.MISSED_CALL) {
            updateCallMutation({
              variables: {
                updateCallInput: {
                  uid: newCallData?.uid || "",
                  taskId: missedCallTaskData?.taskId?.toString(),
                },
              },
            });
          }

          resetCallForm(false);

          toast.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${res?.data?.createCall?.[0]?.code} ` + t("created successfully"),
            life: 3000,
          });
        })
        .catch((err) => {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.message : err.message,
            life: 3000,
          });
        });
    }
  };

  const createCallWithoutIssueTask = async (data: any, resultCode: CallResultCode) => {
    if (callSource !== CallSource.MISSED_CALL && !validateRequestedBy()) {
      return;
    }

    const callParams = {
      appointmentDate: data?.appointmentDate ? moment(data?.appointmentDate).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      requestedComponent:
        data?.requestedComponents?.id !== undefined
          ? [{ id: data?.requestedComponents?.id?.toString(), label: ["Component"] }]
          : [],
      contactNumber: data?.contactNumber || "",
      description: data?.description || "",
      patientFullName: data?.patientName || "",
      patientProtocolNumber: data?.patientProtocolNumber || "",
      issueRequestType: data?.requestType?.issueRequestType?.code,
      requestedBy:
        callUserReferenceId !== undefined
          ? [
              {
                id: callUserReferenceId,
                label: ["User"],
              },
            ]
          : [],
      requestedSpaceFrom:
        data?.requestedSpacesFrom?.spaceId !== undefined
          ? [{ id: data?.requestedSpacesFrom?.spaceId, label: ["Space"] }]
          : [],
      requestedSpaceTo:
        data?.requestedSpacesTo?.spaceId !== undefined
          ? [{ id: data?.requestedSpacesTo?.spaceId, label: ["Space"] }]
          : [],
      viewingDate: data?.viewingDate ? moment(data?.viewingDate).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      viewingPlaningDate: data?.viewingPlaningDate
        ? moment(data?.viewingPlaningDate).format("YYYY-MM-DDTHH:mm:ss")
        : undefined,
      ANI: phoneCallData?.ani,
      DNIS: phoneCallData?.dnis,
      IVRDigits: phoneCallData?.ivrdigits,
      callCode: phoneCallData?.callercode,
      channel: callSource === CallSource.HELP_DESK ? CallChannel.Manual : CallChannel.Phone,
      direction: callSource === CallSource.MISSED_CALL ? CallDirection.Outbound : CallDirection.Inbound,
      resultCode: resultCode,
      status: CallStatus.Closed,
      voiceRecordId: phoneCallData?.callid,
      createdBy: sessionUser !== undefined ? [{ id: sessionUser, label: ["User"] }] : [],
    };
    createCallMutation({
      variables: {
        createCallInput: callParams,
      },
    })
      .then(async (res) => {
        const newCallData = res?.data?.createCall?.[0];
        setCurrentCall((prev) => ({
          ...prev,
          uid: newCallData?.uid || "",
          code: newCallData?.code || "",
          status: newCallData?.status || "",
          channel: newCallData?.channel || "",
          resultCode: newCallData?.resultCode || "",
        }));
        const resultText =
          resultCode === CallResultCode.LineCut
            ? t("Line Cut")
            : resultCode === CallResultCode.WrongCall
              ? t("Wrong Call")
              : resultCode === CallResultCode.GivenInfo
                ? t("Info Provided")
                : resultCode === CallResultCode.PhoneNotAnswered
                  ? t("Phone Not Answered")
                  : resultCode === CallResultCode.CallerNotReached
                    ? t("Caller Not Reached")
                    : "";

        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${res?.data?.createCall?.[0]?.code} ` + t("created successfully") + ` ${resultText}`,
          life: 3000,
        });

        if (callSource === CallSource.MISSED_CALL) {
          updateCallMutation({
            variables: {
              updateCallInput: {
                uid: newCallData?.uid || "",
                taskId: missedCallTaskData?.taskId?.toString(),
              },
            },
          });
        }

        if (resultCode === CallResultCode.LineCut) {
          resetCallForm(true);
        }

        if (resultCode === CallResultCode.WrongCall || resultCode === CallResultCode.GivenInfo) {
          resetCallForm(false);
        }
      })
      .catch((err) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.message : err.message,
          life: 3000,
        });
      });
  };

  const endCall = () => {
    if (currentCall.uid && currentCall.uid !== "" && currentCall.uid !== null) {
      updateCallMutation({
        variables: {
          updateCallInput: {
            uid: currentCall.uid,
            status: CallStatus.Closed,
          },
        },
      }).then((res) => {
        resetCallForm(true);
        setShowCreateCallDia && setShowCreateCallDia(false);
        resetCurrentCall();
        handleResetCallerUser && handleResetCallerUser();
        handleCloseTaskTab && handleCloseTaskTab();

        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${currentCall?.code} ` + t("ended successfully"),
          life: 3000,
        });
      });

      if (callCenterTriggerKarelService && phoneCallData !== null) {
        (async () => {
          try {
            const tokenParam = {
              username: env.VITE_API_N8N_TOKEN_USERNAME,
              password: env.VITE_API_N8N_TOKEN_PASSWORD,
            };
            const tokenResponse = await KarelService.getToken(tokenParam);
            const token = tokenResponse?.data?.token;
            const agentPauseParam = {
              token: token,
              pAgentID: phoneCallData?.agentid,
            };
            await KarelService.agentPause(agentPauseParam);
          } catch (error) {
            console.error("Error interacting with Karel service:", error);
          } finally {
            setTimeout(() => {
              window.close();
            }, 3000);
          }
        })();
      }
    }
  };

  const getIssueSlaInfo = (data: any) => {
    const slaType = determineSlaType(data?.underutilizationCategory);

    let taskParams: any = {
      auto: false,
      createTaskParamsInput: {
        isMyWork: true,
      },

      taskPropsInput: {
        timeZone: "Turkey",
      },
      createTaskRelationsOutInput: {
        requestedBy: [
          {
            id: callUserReferenceId,
            label: ["User"],
          },
        ],
        ...(data?.requestedSpacesFrom?.spaceId && {
          requestedSpaces: [
            {
              id: data?.requestedSpacesFrom?.spaceId?.toString(),
              label: ["Space"],
            },
          ],
        }),
      },
      createTaskRelationsInCodeInput: {
        templatedBy: TaskType.Issue,
        issueRequestType: [data?.requestType?.issueRequestType?.code],
      },
      slaType: slaType,
    };

    TaskService.createTaskV2(taskParams)
      .then(async (res: any) => {
        let requestTypeName = res?.data?.requestType.map((item: any) => item.name).join(">>");
        let categoryProtocolCode = res?.data?.categoryProtocolCode;
        let performanceParameter = res?.data?.performanceParameter;
        let targetResponseDuration = res?.data?.slaTime.find((obj: any) => obj.RSPP)?.RSPP || "-";
        let targetFixDuration = res?.data?.slaTime.find((obj: any) => obj.FXPP)?.FXPP || "-";
        setIssueSlaInfo({
          requestType: requestTypeName,
          categoryProtocol: categoryProtocolCode,
          performanceParameter: performanceParameter,
          targetResponseDuration: targetResponseDuration,
          targetFixDuration: targetFixDuration,
        });
      })
      .catch((err) => {
        setIssueSlaInfo(false); // SLA bulunamadı durumu
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const leftToolbarTemplate = () => {
    return (
      <>
        <Button
          label={t("Line Cut")}
          className="m-1 p-button-outlined"
          onClick={() => {
            if (currentCall.uid) {
              if (currentCall.resultCode === CallResultCode.LineCut) {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("Line Cut has already been created record for this call"),
                  life: 3000,
                });
                return;
              }

              if (currentCall.resultCode === CallResultCode.WrongCall) {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("Can not create Line Cut after Wrong Call"),
                  life: 3000,
                });
                return;
              }
            }
            const currentDescription = getValues("description") || "";
            const lineCutText = t("Line Cut");
            // Only add if description is empty
            if (!currentDescription) {
              setValue("description", lineCutText);
            }
            setShowLineCutConfirm(true);
          }}
          style={{ borderRadius: "8px" }}
          severity="danger"
          loading={createCallLoading}
          disabled={createCallLoading || callSource === CallSource.HELP_DESK || callSource === CallSource.ISSUE}
        />
        <Button
          label={t("Wrong Call")}
          className="p-button-outlined border-red-800"
          onClick={() => {
            if (currentCall.uid) {
              if (currentCall.resultCode === CallResultCode.WrongCall) {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("Wrong Call has already been created record for this call"),
                  life: 3000,
                });
                return;
              }

              if (currentCall.resultCode === CallResultCode.LineCut) {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("Can not create Wrong Call after Line Cut"),
                  life: 3000,
                });
                return;
              }
            }
            const currentDescription = getValues("description") || "";
            if (!currentDescription.trim()) {
              toast.current?.show({
                severity: "warn",
                summary: t("Warning"),
                detail: t("Description is required for Wrong Call"),
                life: 3000,
              });
              return;
            }
            setShowWrongCallConfirm(true);
          }}
          style={{ borderRadius: "8px" }}
          severity="danger"
          loading={createCallLoading}
          disabled={createCallLoading || callSource === CallSource.HELP_DESK || callSource === CallSource.ISSUE}
        />
      </>
    );
  };

  const leftToolbarTemplateForMissedCall = () => {
    return (
      <>
        <Button
          label={t("Phone not answered")}
          className="m-1 p-button-outlined"
          onClick={() => {
            if (currentCall.uid) {
              if (currentCall.resultCode === CallResultCode.PhoneNotAnswered) {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("Phone Not Answered has already been created record for this call"),
                  life: 3000,
                });
                return;
              }

              if (currentCall.resultCode === CallResultCode.CallerNotReached) {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("Can not create Phone Not Answered after Caller Not Reached"),
                  life: 3000,
                });
                return;
              }
            }
            setShowPhoneNotAnsweredConfirm(true);
          }}
          style={{ borderRadius: "8px" }}
          severity="danger"
          loading={createCallLoading}
          disabled={createCallLoading || callSource === CallSource.HELP_DESK}
        />
        <Button
          label={t("Caller not reached")}
          className="p-button-outlined border-red-800"
          onClick={() => {
            if (currentCall.uid) {
              if (currentCall.resultCode === CallResultCode.CallerNotReached) {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("Caller Not Reached has already been created record for this call"),
                  life: 3000,
                });
                return;
              }

              if (currentCall.resultCode === CallResultCode.PhoneNotAnswered) {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("Can not create Caller Not Reached after Phone Not Answered"),
                  life: 3000,
                });
                return;
              }
            }
            setShowCallerNotReachedConfirm(true);
          }}
          style={{ borderRadius: "8px" }}
          severity="danger"
          loading={createCallLoading}
          disabled={createCallLoading || callSource === CallSource.HELP_DESK}
        />
      </>
    );
  };

  const centerToolbarTemplate = () => {
    return (
      <>
        <Button
          label={t("End Process")}
          severity="secondary"
          rounded
          className=""
          onClick={() => {
            if (currentCall.uid && currentCall.uid !== "" && currentCall.uid !== null) {
              setShowEndCallConfirm(true);
            } else {
              toast.current?.show({
                severity: "warn",
                summary: t("Warning"),
                detail: t("There is no call record"),
                life: 3000,
              });
            }
          }}
          disabled={callSource === CallSource.ISSUE}
        />
      </>
    );
  };

  const rightToolbarTemplate = () => {
    return (
      <>
        <Button
          label={t("Info Provided")}
          className="m-1 p-button-outlined"
          onClick={() => {
            if (
              currentCall.uid &&
              (currentCall.resultCode === CallResultCode.LineCut || currentCall.resultCode === CallResultCode.WrongCall)
            ) {
              toast.current?.show({
                severity: "warn",
                summary: t("Warning"),
                detail: t("Can not create record after Line Cut or Wrong Call"),
                life: 3000,
              });
              return;
            }
            const currentDescription = getValues("description") || "";
            if (!currentDescription.trim()) {
              toast.current?.show({
                severity: "warn",
                summary: t("Warning"),
                detail: t("Description is required for Info Provided"),
                life: 3000,
              });
              return;
            }
            setShowInfoProvidedConfirm(true);
          }}
          style={{ borderRadius: "8px" }}
          loading={createCallLoading}
          disabled={createCallLoading || callSource === CallSource.ISSUE}
        />
        <Button
          label={t("Create Record")}
          className="m-1 p-button-outlined"
          onClick={() => {
            if (
              currentCall.uid &&
              (currentCall.resultCode === CallResultCode.LineCut || currentCall.resultCode === CallResultCode.WrongCall)
            ) {
              toast.current?.show({
                severity: "warn",
                summary: t("Warning"),
                detail: t("Can not create record after Line Cut or Wrong Call"),
                life: 3000,
              });
              return;
            } else if (
              currentCall.uid &&
              (currentCall.resultCode === CallResultCode.PhoneNotAnswered ||
                currentCall.resultCode === CallResultCode.CallerNotReached)
            ) {
              toast.current?.show({
                severity: "warn",
                summary: t("Warning"),
                detail: t("Can not create record after Phone Not Answered or Caller Not Reached"),
                life: 3000,
              });
              return;
            }

            handleSubmit(() => {
              if (!validateRequestedBy()) {
                return;
              }

              if (isComplaintRequest) {
                handleSubmit(onSubmit)();
              } else {
                WorkOrderClassificationService.findClassificationByCode(
                  getValues("requestType").issueRequestType.code,
                ).then((res) => {
                  if (res?.data?.properties?.leaf === true) {
                    setShowCreateRecordConfirm(true);
                  } else {
                    toast.current?.show({
                      severity: "warn",
                      summary: t("Warning"),
                      detail: t("Please select a leaf request type to create a record"),
                      life: 3000,
                    });
                  }
                });
                getIssueSlaInfo(getValues());
              }
            })();
          }}
          style={{ borderRadius: "8px" }}
          loading={createCallLoading || createTaskLoading}
          disabled={createCallLoading}
        />
      </>
    );
  };

  // const DescriptionTag = ({ value }: { value: string }) => {
  //   return (
  //     <Tag
  //       className="mr-2 p-2 mt-1 cursor-pointer	"
  //       value={value}
  //       severity="success"
  //       onClick={() => {
  //         const currentDescription = getValues("description");
  //         const contactNumberText = `${t("Contact Number")} : ${phoneCallData?.ani}`;

  //         if (phoneCallData?.ani && currentDescription && currentDescription.includes(contactNumberText)) {
  //           setValue("description", value + "\n" + currentDescription);
  //         } else {
  //           setValue("description", currentDescription ? currentDescription + "\n" + value : value);
  //         }
  //       }}
  //     />
  //   );
  // };

  const underutilizationCategories: UnderutilizationCategory[] = [
    { name: t("Part of the area is unavailable"), code: "part" },
    { name: t("Entire area is unavailable"), code: "full" },
  ];

  return (
    <div className="case-record-card card">
      <div className="flex flex-column h-full">
        <Divider align="center">
          <div className="inline-flex align-items-center mb-3">
            <b>
              {" "}
              {t("Case Registration")} {currentCall?.code && `- ${currentCall.code}`}{" "}
            </b>
          </div>
        </Divider>

        {/* <div className="flex flex-column gap-3 flex-grow-1"> */}
        <div
          className="grid"
          style={{ width: "100%", maxWidth: "100%", minWidth: 0, overflowX: "auto", boxSizing: "border-box" }}
        >
          <div className="col-12 md:col-12">
            <Toolbar
              start={callSource === CallSource.MISSED_CALL ? leftToolbarTemplateForMissedCall : leftToolbarTemplate}
              end={rightToolbarTemplate}
              center={centerToolbarTemplate}
            />
          </div>
          <div className="col-12 md:col-12">
            <div className="flex align-items-center">
              <Controller
                name="isComplaintRequest"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    inputId="isComplaintRequest"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.checked)}
                  />
                )}
              />
              <label htmlFor="isComplaintRequest" className="ml-2 cursor-pointer">
                {t("Is this a complaint request?")}
              </label>
            </div>
          </div>
          <div className="col-12 md:col-12">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Description")}
            </h5>
            {!phoneCallData && callSource !== CallSource.HELP_DESK && callSource !== CallSource.MISSED_CALL ? (
              <div className="flex gap-2 align-items-start">
                <div style={{ width: "50%" }}>
                  <InputTextarea
                    autoComplete="off"
                    value={selectedCallData?.description || relatedTaskData?.description || ""}
                    readOnly
                    style={{ width: "100%", resize: "none" }}
                    rows={6}
                  />
                  <p style={{ color: "transparent", height: "1.2em" }}>&nbsp;</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", paddingTop: "40px" }}>
                  <Button
                    icon="pi pi-arrow-right"
                    onClick={() => {
                      setValue("description", selectedCallData?.description || relatedTaskData?.description || "");
                    }}
                    tooltip={t("Transfer description")}
                    tooltipOptions={{ position: "top" }}
                    className="p-button-rounded p-button-text"
                  />
                </div>
                <div style={{ width: "50%" }}>
                  <InputTextarea
                    className="required"
                    autoComplete="off"
                    {...register("description")}
                    style={{ width: "100%", resize: "none" }}
                    rows={6}
                  />
                  <p style={{ color: "red" }}>{errors.description?.message}</p>
                </div>
              </div>
            ) : (
              <>
                <InputTextarea
                  className="required"
                  autoComplete="off"
                  {...register("description")}
                  style={{ width: "100%", resize: "none" }}
                  rows={6}
                />
                <p style={{ color: "red" }}>{errors.description?.message}</p>
              </>
            )}
            {/* <DescriptionTag value="Kullanıcı Taşıma Talebinde Bulunuyor" />
            <DescriptionTag value="Kat için temizlik talebinde bulunuyor" />
            <DescriptionTag value="Kullanıcının kullanımında sorun var" />
            <DescriptionTag value="Asansör elektrik sorunu tespit edildi" />
            <DescriptionTag value="Görevli hedefe ulaşmamış" /> */}
          </div>

          <div className="field col-12 md:col-12">
            {!isComplaintRequest ? (
              <>
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Triage")}
                </h5>
                <Controller
                  name="requestType"
                  control={control}
                  render={({ field }) => (
                    <IssueRequestTypeFullTextSearch
                      key={triageKey} // Add key to force re-render when reset
                      value={field.value}
                      onChange={(e: any) => {
                        field.onChange(e);

                        // Check if tags include relocation related terms
                        const tags = Array.isArray(e?.issueRequestType?.tag) ? e?.issueRequestType?.tag : [];
                        const hasRelocationTag = tags.some(
                          (tag: string) =>
                            tag.toLowerCase().includes("taşıma") || tag.toLowerCase().includes("relocation"),
                        );
                        setIsRelocationRequest(hasRelocationTag || false);

                        const hasImagingTag = tags.some(
                          (tag: string) =>
                            tag.toLowerCase().includes("görüntüleme") || tag.toLowerCase().includes("imaging"),
                        );
                        setImagingRequest(hasImagingTag || false);

                        if (e?.issueRequestType?.description) {
                          const currentDescription = getValues("description") || "";

                          // Remove previous issue description if it exists
                          let updatedDescription = currentDescription;
                          if (previousIssueRequestTypeDescription) {
                            updatedDescription = currentDescription
                              .replace(previousIssueRequestTypeDescription, "")
                              .trim();
                          }

                          // Add new description with line breaks
                          const newDescription = updatedDescription
                            ? `${updatedDescription}\n\n\n${e.issueRequestType.description}`
                            : e.issueRequestType.description;

                          setValue("description", newDescription);
                          setPreviousIssueRequestTypeDescription(e.issueRequestType.description);
                        }
                      }}
                      placeholder={t("Type at least 3 letters to search")}
                      showSelectedDetails={false}
                      required={true}
                      className="w-full"
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.requestType?.message}</p>
              </>
            ) : (
              <CustomWorkOrderTreeClassification
                fieldLabel="Request Type"
                name="additionalSupportRequestType"
                placeholder={t("Select Request Type")}
                control={control}
                errors={errors}
                classificationLabel="AdditionalSupportRequestType"
                className="required text-sm font-medium line-height-1"
                setCode={setCodeAdditionalServiceRequestType}
                required="required"
              />
            )}
          </div>

          <div className="field col-12 md:col-12">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {isRelocationRequest ? t("Where from?") : t("Location")}
            </h5>
            <Controller
              name="requestedSpacesFrom"
              control={control}
              render={({ field }) => (
                <SpaceFullTextSearch
                  value={field.value}
                  onChange={field.onChange}
                  placeholder={t("Type at least 3 letters to search")}
                  showSelectedDetails={false}
                  required={!isComplaintRequest}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.requestedSpacesFrom?.message}</p>
          </div>

          {isRelocationRequest && (
            <div className="field col-12 md:col-12">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Where To?")}
              </h5>
              <Controller
                name="requestedSpacesTo"
                control={control}
                render={({ field }) => (
                  <SpaceFullTextSearch
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={t("Type at least 3 letters to search")}
                    showSelectedDetails={false}
                    className="w-full"
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.requestedSpacesTo?.message}</p>
            </div>
          )}

          {imagingRequest && (
            <div className="field col-6   md:col-6">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Imaging Application")}
              </h5>
              <Controller
                name="viewingDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    dateFormat="dd/mm/yy"
                    inputClassName="integrated-input"
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
                    minDate={new Date()}
                    showTime
                    showButtonBar
                    locale={language}
                    hideOnDateTimeSelect={true}
                    onChange={(e: any) => {
                      field.onChange(e.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.viewingDate?.message}</p>
            </div>
          )}

          {imagingRequest && (
            <div className="field col-6   md:col-6">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Imaging Scheduling")}
              </h5>
              <Controller
                name="viewingPlaningDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    dateFormat="dd/mm/yy"
                    inputClassName="integrated-input"
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
                    minDate={new Date()}
                    showTime
                    showButtonBar
                    locale={language}
                    hideOnDateTimeSelect={true}
                    onChange={(e: any) => {
                      field.onChange(e.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.viewingDate?.message}</p>
            </div>
          )}

          <div className="col-6 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Patient Name and Surname")}
            </h5>
            <InputText autoComplete="off" {...register("patientName")} style={{ width: "100%", resize: "none" }} />
          </div>

          <div className="col-6 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Patient Protocol Number")}
            </h5>
            <InputText
              autoComplete="off"
              {...register("patientProtocolNumber")}
              style={{ width: "100%", resize: "none" }}
            />
          </div>

          <div className="field col-6 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Appointment Date")}
            </h5>
            <div className="flex align-items-center gap-2">
              <Calendar
                dateFormat="dd/mm/yy"
                inputClassName="integrated-input"
                value={appointmentDateOnly}
                showIcon
                style={{ width: "50%" }}
                minDate={(() => {
                  const now = new Date();
                  const minTime = new Date();
                  minTime.setMinutes(minTime.getMinutes() + 20);

                  // If current time + 20 minutes is still today, allow today
                  if (
                    minTime.getDate() === now.getDate() &&
                    minTime.getMonth() === now.getMonth() &&
                    minTime.getFullYear() === now.getFullYear()
                  ) {
                    return now;
                  } else {
                    // If adding 20 minutes pushes us to next day, set min date to tomorrow
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    tomorrow.setHours(0, 0, 0, 0);
                    return tomorrow;
                  }
                })()}
                locale={language}
                hourFormat="24"
                showButtonBar
                onChange={(e: any) => {
                  setAppointmentDateOnly(e.value);
                  if (e.value) {
                    const now = new Date();
                    const selectedDate = new Date(e.value);
                    const today = new Date();

                    // Check if selected date is today and ensure 20 minutes rule
                    const isToday =
                      selectedDate.getFullYear() === today.getFullYear() &&
                      selectedDate.getMonth() === today.getMonth() &&
                      selectedDate.getDate() === today.getDate();

                    if (isToday) {
                      // For today, ensure time is at least 20 minutes from now
                      const minTime = new Date();
                      minTime.setMinutes(minTime.getMinutes() + 20);

                      // Check if there's enough time left today for 20 minutes rule
                      if (minTime.getDate() !== today.getDate()) {
                        // If 20 minutes from now goes to next day, prevent today selection
                        toast.current?.show({
                          severity: "warn",
                          summary: t("Warning"),
                          detail: t("Not enough time remaining today for appointment. Please select a future date."),
                          life: 3000,
                        });
                        setAppointmentDateOnly(null);
                        setAppointmentTime("");
                        setValue("appointmentDate", "");
                        return;
                      }

                      now.setMinutes(now.getMinutes() + 20);
                    } else {
                      // For future dates, check if 20 minutes from now goes to the next day
                      const minTime = new Date();
                      minTime.setMinutes(minTime.getMinutes() + 20);

                      if (minTime.getDate() !== today.getDate()) {
                        // If 20 minutes from now is on the next day, use that time for tomorrow
                        now.setHours(minTime.getHours(), minTime.getMinutes(), 0, 0);
                      } else {
                        // If 20 minutes from now is still today, start from 00:05 for future dates
                        now.setHours(0, 5, 0, 0);
                      }
                    }

                    let minutes = now.getMinutes();
                    minutes = Math.ceil(minutes / 5) * 5;
                    if (minutes >= 60) {
                      now.setHours(now.getHours() + 1);
                      minutes = 0;
                    }
                    const hourStr = String(now.getHours()).padStart(2, "0");
                    const minStr = String(minutes).padStart(2, "0");
                    const autoTime = `${hourStr}:${minStr}`;
                    setAppointmentTime(autoTime);

                    const combined = new Date(e.value);
                    combined.setHours(Number(hourStr), Number(minStr), 0, 0);
                    setValue("appointmentDate", combined.toISOString());
                  } else {
                    setAppointmentTime("");
                    setValue("appointmentDate", "");
                  }
                }}
              />
              <Calendar
                value={
                  appointmentTime
                    ? (() => {
                        if (!appointmentDateOnly) return null;
                        const [hour, minute] = appointmentTime.split(":");
                        const d = new Date(appointmentDateOnly);
                        d.setHours(Number(hour), Number(minute), 0, 0);
                        return d;
                      })()
                    : null
                }
                onFocus={() => {
                  if (!appointmentTime && appointmentDateOnly) {
                    const selectedDate = new Date(appointmentDateOnly);
                    const today = new Date();
                    const now = new Date();

                    // Check if selected date is today
                    const isToday =
                      selectedDate.getFullYear() === today.getFullYear() &&
                      selectedDate.getMonth() === today.getMonth() &&
                      selectedDate.getDate() === today.getDate();

                    if (isToday) {
                      now.setMinutes(now.getMinutes() + 20);
                    } else {
                      // For future dates, check if 20 minutes from now goes to the next day
                      const currentTime = new Date();
                      const minTime = new Date();
                      minTime.setMinutes(minTime.getMinutes() + 20);

                      if (minTime.getDate() !== currentTime.getDate()) {
                        // If 20 minutes from now is on the next day, use that time for tomorrow
                        now.setHours(minTime.getHours(), minTime.getMinutes(), 0, 0);
                      } else {
                        // If 20 minutes from now is still today, start from 00:05 for future dates
                        now.setHours(0, 5, 0, 0);
                      }
                    }

                    let minutes = now.getMinutes();
                    minutes = Math.ceil(minutes / 5) * 5;
                    if (minutes === 60) {
                      now.setHours(now.getHours() + 1);
                      minutes = 0;
                    }
                    const hourStr = String(now.getHours()).padStart(2, "0");
                    const minStr = String(minutes).padStart(2, "0");
                    const autoTime = `${hourStr}:${minStr}`;
                    setAppointmentTime(autoTime);
                    const combined = new Date(appointmentDateOnly);
                    combined.setHours(Number(hourStr), Number(minStr), 0, 0);
                    setValue("appointmentDate", combined.toISOString());
                  }
                }}
                onChange={(e) => {
                  if (e.value && appointmentDateOnly && e.value instanceof Date) {
                    const selectedTime = e.value;
                    const selectedDate = new Date(appointmentDateOnly);
                    const today = new Date();

                    // Check if selected date is today
                    const isToday =
                      selectedDate.getFullYear() === today.getFullYear() &&
                      selectedDate.getMonth() === today.getMonth() &&
                      selectedDate.getDate() === today.getDate();

                    if (isToday) {
                      // For today, ensure selected time is at least 20 minutes from now
                      const minTime = new Date();
                      minTime.setMinutes(minTime.getMinutes() + 20);

                      // Create a proper date object for comparison
                      const selectedDateTime = new Date(appointmentDateOnly);
                      selectedDateTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);

                      if (selectedDateTime <= minTime) {
                        // If selected time is too early, set to minimum allowed time
                        let minutes = minTime.getMinutes();
                        minutes = Math.ceil(minutes / 5) * 5;
                        if (minutes >= 60) {
                          minTime.setHours(minTime.getHours() + 1);
                          minutes = 0;
                        }
                        minTime.setMinutes(minutes, 0, 0);

                        const hour = String(minTime.getHours()).padStart(2, "0");
                        const minute = String(minutes).padStart(2, "0");
                        setAppointmentTime(`${hour}:${minute}`);

                        const combined = new Date(appointmentDateOnly);
                        combined.setHours(Number(hour), Number(minute), 0, 0);
                        setValue("appointmentDate", combined.toISOString());

                        toast.current?.show({
                          severity: "warn",
                          summary: t("Warning"),
                          detail: t("The selected time is in the past. Minimum time has been set automatically."),
                          life: 3000,
                        });
                        return;
                      }
                    }

                    const d = selectedTime;
                    const hour = String(d.getHours()).padStart(2, "0");
                    const minute = String(d.getMinutes()).padStart(2, "0");
                    setAppointmentTime(`${hour}:${minute}`);
                    const combined = new Date(appointmentDateOnly);
                    combined.setHours(Number(hour), Number(minute), 0, 0);
                    setValue("appointmentDate", combined.toISOString());
                  } else {
                    setAppointmentTime("");
                    setValue("appointmentDate", "");
                  }
                }}
                timeOnly
                hourFormat="24"
                stepMinute={5}
                placeholder="--:--"
                style={{ width: "50%" }}
                locale={language}
                disabled={!appointmentDateOnly}
                minDate={(() => {
                  if (!appointmentDateOnly) return undefined;
                  const today = new Date();
                  const selected = new Date(appointmentDateOnly);
                  if (
                    today.getFullYear() === selected.getFullYear() &&
                    today.getMonth() === selected.getMonth() &&
                    today.getDate() === selected.getDate()
                  ) {
                    const min = new Date();
                    min.setMinutes(min.getMinutes() + 20);
                    let minutes = min.getMinutes();
                    minutes = Math.ceil(minutes / 5) * 5;
                    if (minutes === 60) {
                      min.setHours(min.getHours() + 1);
                      minutes = 0;
                    }
                    min.setMinutes(minutes, 0, 0);
                    return min;
                  }
                  return undefined;
                })()}
              />
            </div>
            <p style={{ color: "red" }}>{errors.appointmentDate?.message}</p>
          </div>

          <div className="col-6 md:col-6">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Contact Mobile Number")}
            </h5>
            <InputMask
              mask="0(999)999-99-99"
              placeholder="0(___)__-__-__"
              autoComplete="off"
              {...register("contactNumber")}
              style={{ width: "100%", resize: "none" }}
              maxLength={500}
            />
            <p style={{ color: "red" }}>{errors.contactNumber?.message}</p>
          </div>
          <div className="field col-12 md:col-12">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Equipment")}
            </h5>
            <div className="p-inputgroup">
              <span className="p-input-icon-right" style={{ width: "100%" }}>
                <i
                  className="pi pi-times"
                  onClick={() => {
                    const newComponent = { id: "", name: "" };
                    setSelectedComponent(newComponent);
                    setValue("requestedComponents", newComponent);
                  }}
                />
                <Controller
                  name="requestedComponents"
                  control={control}
                  render={({ field }) => (
                    <InputText
                      className="integrated-input"
                      style={{ width: "100%" }}
                      value={field.value?.name || ""}
                      onChange={(e) => {
                        const newComponent = { ...field.value, name: e.target.value };
                        field.onChange(newComponent);
                        setSelectedComponent(newComponent);
                      }}
                    />
                  )}
                />
              </span>
              <Button
                icon="pi pi-search"
                className="p-button border-noround-left	 "
                onClick={(event) => {
                  event?.preventDefault();
                  setShowComponents(true);
                }}
              />
            </div>
            <p style={{ color: "red" }}>{errors.requestedComponents?.message}</p>
          </div>

          <Accordion className="col-12 md:col-12">
            <AccordionTab header="Kullanım Eksikliği">
              <div className="col-12 md:col-12">
                <p style={{ color: "red" }}>
                  {t("If there is a usage deficiency declared by the user, please select the following sections")}
                </p>
              </div>
              {underutilizationCategories.map((category) => {
                return (
                  <div key={category.code} className="flex align-items-center mb-2">
                    <Controller
                      name="underutilizationCategory"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          inputId={category.code}
                          name="underutilizationCategory"
                          value={category}
                          onChange={(e: CheckboxChangeEvent) => {
                            if (e.checked) {
                              if (field.value?.code === category.code) {
                                field.onChange(null);
                              } else {
                                field.onChange(category);
                              }
                            } else {
                              field.onChange(null);
                            }
                          }}
                          checked={field.value?.code === category.code}
                          className="ml-3"
                        />
                      )}
                    />
                    <label htmlFor={category.code} className="ml-2 cursor-pointer">
                      {category.name}
                    </label>
                  </div>
                );
              })}

              {/* <div className="field col-12 md:col-12">
                <p style={{ color: "red" }}>Etkilenen başka alan varsa seçiniz.</p>
                <Controller
                  name="underutilizationArea"
                  control={control}
                  render={({ field }) => (
                    <SpaceFullTextSearch
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={t("Type at least 3 letters to search")}
                      showSelectedDetails={false}
                      required={true}
                      className="w-full"
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.requestedSpacesFrom?.message}</p>
              </div> */}
            </AccordionTab>
            <AccordionTab header={t("Documents")}>
              <DocumentsForCall fileData={selectedCallData?.documentsConnection} />
            </AccordionTab>
          </Accordion>

          <ComponentPage
            showComponents={showComponents}
            setShowComponents={setShowComponents}
            selectedComponent={selectedComponent}
            setSelectedComponent={(component) => {
              setSelectedComponent(component);
              setValue("requestedComponents", component);
            }}
          />

          <SignumConfirmDialog
            message={
              <>
                <p className="text-lg font-semibold">
                  {t("This action will not create an issue and will label the call as Line Disconnected")}
                </p>
                <p className="text-lg font-semibold">{t("The conversation will be terminated")}</p>
              </>
            }
            iconColor="red"
            header={t("Confirm")}
            showConfirm={showLineCutConfirm}
            setShowConfirm={setShowLineCutConfirm}
            confirmAccept={() => {
              const data = getValues();
              createCallWithoutIssueTask(data, CallResultCode.LineCut);
              setShowLineCutConfirm(false);
            }}
            loading={createCallLoading}
          />

          <SignumConfirmDialog
            message={
              <>
                <p className="text-lg font-semibold">
                  {t("This action will not create a issue and will label the call as Wrong Call")}
                </p>
              </>
            }
            iconColor="red"
            header={t("Confirm")}
            showConfirm={showWrongCallConfirm}
            setShowConfirm={setShowWrongCallConfirm}
            confirmAccept={() => {
              const data = getValues();
              createCallWithoutIssueTask(data, CallResultCode.WrongCall);
              setShowWrongCallConfirm(false);
            }}
            loading={createCallLoading}
          />

          <SignumConfirmDialog
            message={
              <>
                <p className="text-lg font-semibold">
                  {t("This action will not create a issue and will label the call as Info Provided")}
                </p>
              </>
            }
            iconColor="red"
            header={t("Confirm")}
            showConfirm={showInfoProvidedConfirm}
            setShowConfirm={setShowInfoProvidedConfirm}
            confirmAccept={() => {
              const data = getValues();
              createCallWithoutIssueTask(data, CallResultCode.GivenInfo);
              setShowInfoProvidedConfirm(false);
            }}
            loading={createCallLoading}
          />

          <SignumConfirmDialog
            message={
              <>
                <p className="text-lg font-semibold mb-3">
                  {t("This action will create an issue and forwarded to service unit")}
                </p>
                {issueSlaInfo === null ? (
                  <div className="flex justify-content-center align-items-center py-4">
                    <i className="pi pi-spin pi-spinner" style={{ fontSize: "2rem" }}></i>
                  </div>
                ) : issueSlaInfo === false ? (
                  <div className="flex justify-content-center align-items-center py-4">
                    <p className="text-lg font-semibold text-red-600">{t("SLA not found")}</p>
                  </div>
                ) : (
                  <div style={{ maxWidth: "600px", margin: "0 auto" }}>
                    <table className="w-full" style={{ borderCollapse: "collapse", fontSize: "0.95rem" }}>
                      <tbody>
                        <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                          <td className="font-bold text-blue-600 py-2 px-3" style={{ width: "45%" }}>
                            {t("Service")}
                          </td>
                          <td className="py-2 px-3">{issueSlaInfo?.requestType}</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                          <td className="font-bold text-blue-600 py-2 px-3">{t("Category Protocol")}</td>
                          <td className="py-2 px-3">{issueSlaInfo?.categoryProtocol}</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                          <td className="font-bold text-blue-600 py-2 px-3">{t("Performance Parameter")}</td>
                          <td className="py-2 px-3">{issueSlaInfo?.performanceParameter}</td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                          <td className="font-bold text-blue-600 py-2 px-3">{t("Target Response Duration")}</td>
                          <td className="py-2 px-3">{formatDuration(issueSlaInfo?.targetResponseDuration)}</td>
                        </tr>
                        <tr>
                          <td className="font-bold text-blue-600 py-2 px-3">{t("Target Fix Duration")}</td>
                          <td className="py-2 px-3">{formatDuration(issueSlaInfo?.targetFixDuration)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            }
            showIcon={false}
            header={t("Confirm")}
            showConfirm={showCreateRecordConfirm}
            setShowConfirm={setShowCreateRecordConfirm}
            confirmAccept={() => {
              handleSubmit(onSubmit)();
              setShowCreateRecordConfirm(false);
            }}
            loading={createCallLoading}
          />

          <SignumConfirmDialog
            message={
              <>
                <p className="text-lg font-semibold">
                  {t("The Current Call will be ended and you will be available for new call")}
                </p>
              </>
            }
            iconColor="red"
            header={t("Confirm")}
            showConfirm={showEndCallConfirm}
            setShowConfirm={setShowEndCallConfirm}
            confirmAccept={() => {
              endCall();
              setShowEndCallConfirm(false);
            }}
            loading={createCallLoading}
          />

          {/* Missed call dialogs */}

          <SignumConfirmDialog
            message={
              <>
                <p className="text-lg font-semibold">
                  {t("This action will not create an issue and will label the call as Phone Not Answered")}
                </p>
                <p className="text-lg font-semibold">{t("The conversation will be terminated")}</p>
              </>
            }
            iconColor="red"
            header={t("Confirm")}
            showConfirm={showPhoneNotAnsweredConfirm}
            setShowConfirm={setShowPhoneNotAnsweredConfirm}
            confirmAccept={() => {
              const data = getValues();
              createCallWithoutIssueTask(data, CallResultCode.PhoneNotAnswered);
              setShowPhoneNotAnsweredConfirm(false);
            }}
            loading={createCallLoading}
          />

          <SignumConfirmDialog
            message={
              <>
                <p className="text-lg font-semibold">
                  {t("This action will not create an issue and will label the call as Caller Not Reached")}
                </p>
              </>
            }
            iconColor="red"
            header={t("Confirm")}
            showConfirm={showCallerNotReachedConfirm}
            setShowConfirm={setShowCallerNotReachedConfirm}
            confirmAccept={() => {
              const data = getValues();
              createCallWithoutIssueTask(data, CallResultCode.CallerNotReached);
              setShowCallerNotReachedConfirm(false);
            }}
            loading={createCallLoading}
          />
        </div>
      </div>
    </div>
  );
};
