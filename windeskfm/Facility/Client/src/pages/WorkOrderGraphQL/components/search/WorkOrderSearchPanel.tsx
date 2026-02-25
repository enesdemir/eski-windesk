import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { confirmDialog } from "primereact/confirmdialog";
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { useParams } from "react-router-dom";

import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import { IFilter } from "../../interfaces";
import FacilityStructureService from "@/services/facilitystructure";
import useToast from "@/hooks/useToast";
import { v4 as uuidv4 } from "uuid";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import { useAppSelector } from "@/app/hook";
import { IssueTabLabel, TabLabel, TaskType } from "@/Enums/Workorder/workorder.enum";
import CustomDefaultWorkspaceStates from "@/components/CustomDefaultWorkspaceStates/CustomDefaultWorkspaceStates";
import CustomWorkOrderTreeClassificationCheckbox from "@/components/CustomWorkOrderTreeClassificationCheckbox/CustomWorkOrderTreeClassificationCheckbox";
import ComponentPage from "@/pages/WorkSpaces/WorkOrder/Task/components/FormMaterials/Components/ComponentPage";
import { Calendar } from "primereact/calendar";
import CustomWorkSpaceGroupSingle from "@/components/CustomWorkSpaceGroupSingle/CustomWorkSpaceGroupSingle";
import CustomTaskLocationTree from "@/components/CustomTaskLocationTree/CustomTaskLocationTree";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import "./WorkOrderSearch.css";
import CustomTaskLocationTreeMultiple from "@/components/CustomTaskLocationTreeMultiple/CustomTaskLocationTreeMultiple";

interface Params {
  filter: IFilter;
  setFilter: React.Dispatch<React.SetStateAction<IFilter>>;
  tabLabel: string;
  allowedFields?: Array<
    | "taskCode"
    | "status"
    | "createdAt"
    | "requestedBy"
    | "assignedUser"
    | "assignedGroup"
    | "serviceRequestNo"
    | "priority"
    | "requestedSpacesMultiple"
    | "faultRequestType"
    | "additionalRequestType"
    | "requestedSpaces"
    | "requestType"
  >;
}

export const WorkOrderSearchPanel = React.memo(({ filter, setFilter, tabLabel, allowedFields }: Params) => {
  const { toast } = useToast();
  const [data, setData] = useState<any>();
  const [selectedSpace, setSelectedSpace] = useState<{ id: string | undefined | null; labels: string[] }>({
    id: undefined,
    labels: [],
  });
  const [selectedSpaces, setSelectedSpaces] = useState<string[]>([]);
  const [selectedSpaceKeys, setSelectedSpaceKeys] = useState<Record<
    string,
    { checked: boolean; partialChecked: boolean }
  > | null>(null);
  const [selectedSpaceMultipleKeys, setSelectedSpaceMultipleKeys] = useState<
    Record<string, boolean> | undefined | null
  >(null);
  const [codeFaultRequestType, setCodeFaultRequestType] = useState<string[]>([]);
  const [selectedFaultRequestTypeKeys, setSelectedFaultRequestTypeKeys] = useState<Record<
    string,
    { checked: boolean; partialChecked: boolean }
  > | null>(null);
  const [codeAdditionalRequestType, setCodeAdditionalRequestType] = useState<string[]>([]);
  const [selectedAdditionalRequestTypeKeys, setSelectedAdditionalRequestTypeKeys] = useState<Record<
    string,
    { checked: boolean; partialChecked: boolean }
  > | null>(null);
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "" });
  const [showComponents, setShowComponents] = useState(false);
  const [createdAtDates, setCreatedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
  const [savedSearches, setSavedSearches] = useState<IFilter[]>();
  const [selectedSearch, setSelectedSearch] = useState<IFilter>();
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const language = useAppSelector((state) => state.language.language);
  const { taskType } = useParams();
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const savedSearchKey = taskType + "-" + tabLabel + "-" + sessionUser;
  const isFieldAllowed = (field: NonNullable<Params["allowedFields"]>[number]) =>
    !allowedFields || allowedFields.includes(field);
  const showAdvancedFilters = !allowedFields;
  const searchTitle =
    tabLabel === TabLabel.MyTasks
      ? t("Tasks assigned to you")
      : tabLabel === TabLabel.OurTasks
        ? t("Tasks assigned to your group")
        : tabLabel === TabLabel.ApproveTasks
          ? t("Tasks awaiting your approval")
          : tabLabel === TabLabel.AllOpenTasks
            ? t("All open tasks")
            : tabLabel === IssueTabLabel.WorkOrdersInMyGroup
              ? t("Work Orders in My Group")
              : "";

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    // resolver: yupResolver(),
  });

  useEffect(() => {
    if (filter?.requestedSpaces !== undefined && filter?.requestedSpaces !== null && filter?.requestedSpaces !== "") {
      let nodeParameters: any = {};
      nodeParameters = {
        label: ["Space"],
        identifier: filter.requestedSpaces,
      };
      setSelectedSpace({
        id: filter?.requestedSpaces,
        labels: ["Space"],
      });
      getLocations(nodeParameters);
    }

    if (
      filter?.faultRequestType !== undefined &&
      filter?.faultRequestType !== null &&
      filter?.faultRequestType.length > 0
    ) {
      setCodeFaultRequestType(filter.faultRequestType);
      setSelectedFaultRequestTypeKeys(filter.faultRequestTypeKeys ?? null);
      setValue("faultRequestType", filter.faultRequestTypeKeys);
    } else {
      setValue("faultRequestType", filter.faultRequestType);
    }

    if (
      filter?.additionalRequestType !== undefined &&
      filter?.additionalRequestType !== null &&
      filter?.additionalRequestType.length > 0
    ) {
      setCodeFaultRequestType(filter.additionalRequestType);
      setSelectedFaultRequestTypeKeys(filter.additionalRequestTypeKeys ?? null);
      setValue("additionalRequestType", filter.additionalRequestTypeKeys);
    } else {
      setValue("additionalRequestType", filter.additionalRequestType);
    }

    if (filter?.createdAt !== undefined && filter?.createdAt !== null) {
      let createdAt = filter.createdAt.map((date: string) => new Date(date));
      setValue("createdAt", createdAt);
    } else {
      setValue("createdAt", filter.createdAt);
    }

    if (
      filter?.requestedSpacesMultiple !== undefined &&
      filter?.requestedSpacesMultiple !== null &&
      filter?.requestedSpacesMultiple.length > 0
    ) {
      setSelectedSpaceMultipleKeys(filter.selectedSpaceMultipleKeys ?? null);
      setValue("requestedSpacesMultiple", filter.requestedSpacesMultiple);
      setSelectedSpaces(filter.requestedSpacesMultiple);
    } else {
      setValue("requestedSpacesMultiple", filter.requestedSpacesMultiple);
    }

    setValue("taskCode", filter.taskCode);
    setValue("serviceRequestNo", filter.serviceRequestNo);
    setValue("summary", filter.summary);
    setValue("requestedBy", filter.requestedBy);
    setValue("woCategory", filter.woCategory);
    setValue("priority", filter.priority);
    setValue("workspace", filter.workspace);
    setValue("requestedSpaces", filter.requestedSpaces);
    setValue("assignedUser", filter.assignedUser);
    setValue("taskType", filter.taskType);
    setValue("status", filter.status);
    setValue("requestedComponents", filter.requestedComponents);
    setValue("assignedGroup", filter.assignedGroup);
    setValue("searchName", filter.searchName);
  }, [filter, selectedSearch]);

  useEffect(() => {
    setSavedSearches(getExistingSearches());
  }, []);

  const getLocations = async (nodeParameters: any) => {
    if (filter?.requestedSpaces !== undefined && filter?.requestedSpaces !== null) {
      await FacilityStructureService.nodeInfoById(nodeParameters)
        .then((res) => {
          setValue("requestedSpaces", res?.data?.properties?.key);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };

  const getExistingSearches = () => {
    const existingSearchesStr = localStorage.getItem(savedSearchKey);
    const existingSearches = existingSearchesStr ? JSON.parse(existingSearchesStr) : [];
    return existingSearches;
  };

  const handleSearchReset = async () => {
    setSelectedSpace({ id: undefined, labels: [] });
    setCodeFaultRequestType([]);
    setSelectedFaultRequestTypeKeys(null);
    setCodeAdditionalRequestType([]);
    setSelectedAdditionalRequestTypeKeys(null);
    setSelectedComponent({ id: "", name: "" });
    setCreatedAtDates([]);
    setSelectedSpaces([]);
    setSelectedSpaceKeys(null);
    setSelectedSpaceMultipleKeys(null);

    setFilter({
      taskCode: "",
      serviceRequestNo: null,
      summary: "",
      requestedSpaces: null,
      requestedSpacesMultiple: null,
      selectedSpacesKeys: null,
      selectedSpaceMultipleKeys: null,
      requestedBy: null,
      woCategory: null,
      priority: null,
      workspace: null,
      assignedUser: null,
      taskType: null,
      status: null,
      faultRequestType: null,
      faultRequestTypeKeys: null,
      additionalRequestType: null,
      additionalRequestTypeKeys: null,
      requestedComponents: null,
      createdAt: null,
      assignedGroup: null,
      searchName: "",
    });
    setValue("savedSearches", null);
    setSelectedSearch(undefined);
  };

  const onSaveSearch = async (data: any) => {
    if (!data.searchName) {
      toast?.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("Search Name cannot be empty"),
        life: 3000,
      });
      return;
    }

    let filterParams: IFilter = {
      taskCode: data.taskCode,
      serviceRequestNo: data.serviceRequestNo,
      summary: data.summary,
      requestedSpaces: selectedSpace.id,
      requestedSpacesMultiple: selectedSpaces,
      selectedSpacesKeys: selectedSpaceKeys,
      selectedSpaceMultipleKeys: selectedSpaceMultipleKeys,
      requestedBy: data.requestedBy,
      woCategory: data.woCategory,
      priority: data.priority,
      workspace: data.workspace,
      assignedUser: data.assignedUser,
      taskType: data.taskType,
      status: data.status,
      faultRequestType: codeFaultRequestType,
      faultRequestTypeKeys: selectedFaultRequestTypeKeys,
      additionalRequestType: codeAdditionalRequestType,
      additionalRequestTypeKeys: selectedAdditionalRequestTypeKeys,
      requestedComponents: data.requestedComponents,
      createdAt: data.createdAt,
      assignedGroup: data.assignedGroup,
      searchName: data.searchName,
      key: uuidv4(),
    };

    const existingSearches = getExistingSearches();

    // Aynı isimde bir arama olup olmadığını kontrol et
    const searchWithSameName = existingSearches.find((filter: IFilter) => filter?.searchName === data?.searchName);

    // Eğer seçilmiş bir arama varsa, bu aramayı güncelle
    if (selectedSearch) {
      const updatedSearches = existingSearches.map((filter: IFilter) => {
        if (filter.key === selectedSearch.key) {
          return filterParams; // Güncellenmiş aramayı döndür
        }
        return filter; // Diğer aramaları olduğu gibi döndür
      });
      localStorage.setItem(savedSearchKey, JSON.stringify(updatedSearches));
      setSavedSearches(updatedSearches);
      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("<searchName> search updated successfully", { searchName: selectedSearch?.searchName }),
        life: 3000,
      });
    } else {
      if (searchWithSameName) {
        toast?.current?.show({
          severity: "warn",
          summary: t("Warning"),
          detail: t("A search with the same name already exists"),
          life: 3000,
        });
        return;
      }
      // Eğer seçilmiş bir arama yoksa, yeni aramayı ekle
      const updatedSearches = [...existingSearches, filterParams];
      localStorage.setItem(savedSearchKey, JSON.stringify(updatedSearches));
      setSavedSearches(updatedSearches);
      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("<searchName> search created successfully", { searchName: filterParams?.searchName }),
        life: 3000,
      });
    }
  };

  const onDeleteSearch = async () => {
    if (selectedSearch) {
      confirmDialog({
        message: t("Are you sure you want to delete search <searchName>", { searchName: selectedSearch?.searchName }),
        header: t("Confirmation"),
        icon: "pi pi-exclamation-triangle",
        accept: () => {
          const existingSearches = getExistingSearches();
          const updatedSearches = existingSearches.filter((filter: IFilter) => filter?.key !== selectedSearch?.key);
          localStorage.setItem(savedSearchKey, JSON.stringify(updatedSearches));

          // Filtre listesini güncelle ve seçili filtreyi temizle
          setSavedSearches(updatedSearches);
          setSelectedSearch(undefined);
          setFilter({
            taskCode: "",
            serviceRequestNo: null,
            summary: "",
            requestedSpaces: null,
            requestedSpacesMultiple: null,
            selectedSpaceMultipleKeys: null,
            selectedSpacesKeys: null,
            requestedBy: null,
            woCategory: null,
            priority: null,
            workspace: null,
            assignedUser: null,
            taskType: null,
            status: null,
            faultRequestType: null,
            faultRequestTypeKeys: null,
            additionalRequestType: null,
            additionalRequestTypeKeys: null,
            requestedComponents: null,
            createdAt: null,
            assignedGroup: null,
            searchName: "",
          });
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("<searchName> search deleted successfully", { searchName: selectedSearch?.searchName }),
            life: 3000,
          });
        },
        reject: () => {},
        acceptLabel: t("Yes"),
        rejectLabel: t("No"),
      });
    }
  };

  const onSubmit = async (data: any) => {
    let filterParams: IFilter = {
      taskCode: data.taskCode,
      serviceRequestNo: data.serviceRequestNo,
      summary: data.summary,
      requestedSpaces: selectedSpace.id,
      requestedSpacesMultiple: selectedSpaces,
      selectedSpacesKeys: selectedSpaceKeys,
      selectedSpaceMultipleKeys: selectedSpaceMultipleKeys,
      requestedBy: data.requestedBy,
      woCategory: data.woCategory,
      priority: data.priority,
      workspace: data.workspace,
      assignedUser: data.assignedUser,
      taskType: data.taskType,
      status: data.status,
      faultRequestType: codeFaultRequestType,
      faultRequestTypeKeys: selectedFaultRequestTypeKeys,
      additionalRequestType: codeAdditionalRequestType,
      additionalRequestTypeKeys: selectedAdditionalRequestTypeKeys,
      requestedComponents: selectedComponent.id.toString(),
      createdAt: data.createdAt,
      assignedGroup: data.assignedGroup,
    };
    setFilter(filterParams);
  };

  const handleHide = () => {
    if (createdAtDates[1] === null) {
      setCreatedAtDates((prevDates) => {
        const updatedDates = prevDates.map((date) => {
          if (date === null) {
            const newDate = new Date(prevDates[0] as Date);
            newDate.setHours(newDate.getHours() + 23);
            newDate.setMinutes(newDate.getMinutes() + 59);
            newDate.setSeconds(newDate.getSeconds() + 59);
            return newDate;
          }
          return date;
        });
        setValue("createdAt", updatedDates);

        return updatedDates;
      });
    }

    const date1 = new Date(createdAtDates[0] as Date);
    const date2 = new Date(createdAtDates[1] as Date);

    if (date1.getTime() === date2.getTime()) {
      setCreatedAtDates((prevDates) => {
        const updatedDates = prevDates.map((date, index) => {
          if (index === 1) {
            const newDate = new Date(date as Date);
            newDate.setHours(newDate.getHours() + 23);
            newDate.setMinutes(newDate.getMinutes() + 59);
            newDate.setSeconds(newDate.getSeconds() + 59);
            return newDate;
          }
          return date;
        });
        setValue("createdAt", updatedDates);

        return updatedDates;
      });
    }
  };

  const templatePanel = (options: any) => {
    const toggleIcon = options.collapsed ? "pi pi-chevron-down" : "pi pi-chevron-up";
    const className = `${options.className} justify-content-start`;
    const titleClassName = `${options.titleClassName} ml-2 text-color`;
    const style = { fontSize: "1rem" };

    return (
      <div className={className}>
        <button className={options.togglerClassName} onClick={options.onTogglerClick}>
          <span className={toggleIcon}></span>
          <Ripple />
        </button>
        <span className={titleClassName} style={style}>
          {t("Search Filters")}
        </span>
      </div>
    );
  };

  return (
    <>
      <Panel headerTemplate={templatePanel} toggleable collapsed={true}>
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* <div className="formgrid grid search-save">
            <div className="field col-12 md:col-6" id="summaryID">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Saved Searches")}
              </h5>
              <Controller
                name="savedSearches"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    value={field.value}
                    options={savedSearches}
                    optionLabel="searchName"
                    onChange={(e) => {
                      field.onChange(e.value);
                      if (e.value === undefined) {
                        setFilter({
                          taskCode: "",
                          summary: "",
                          requestedSpaces: null,
                          requestedSpacesMultiple: null,
                          selectedSpacesKeys: null,
                          requestedBy: null,
                          woCategory: null,
                          priority: null,
                          workspace: null,
                          assignedUser: null,
                          taskType: null,
                          status: null,
                          faultRequestType: null,
                          faultRequestTypeKeys: null,
                          additionalRequestType: null,
                          additionalRequestTypeKeys: null,
                          requestedComponents: null,
                          createdAt: null,
                          assignedGroup: null,
                          searchName: "",
                        });
                      } else {
                        setSelectedSearch(e.value);
                        setFilter(e.value);
                      }
                    }}
                    style={{ width: "100%" }}
                    filter
                    showClear
                    emptyMessage={t("No Data Found")}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.savedFilters?.message}</p>
            </div>
            <div className="field col-12 md:col-4" id="summaryID">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Search Name")}
              </h5>
              <InputText
                autoComplete="off"
                {...register("searchName")}
                style={{ width: "100%" }}
                defaultValue={selectedSearch?.searchName || ""}
              />
              <p style={{ color: "red" }}>{errors.searchName?.message}</p>
            </div>
            <div className="field col-12 lg:col-2 gap-2 flex" id="summaryID">
              <Button
                type="button"
                icon="pi pi-save"
                style={{ marginTop: "1.1em" }}
                onClick={handleSubmit(onSaveSearch)}
                rounded
                outlined
                severity="info"
                title={t("Save Search")}
              />
              {selectedSearch && (
                <Button
                  type="button"
                  icon="pi pi-trash"
                  style={{ marginTop: "1.1em" }}
                  onClick={onDeleteSearch}
                  rounded
                  outlined
                  severity="danger"
                  title={t("Delete Search")}
                />
              )}
            </div>
          </div> */}
          <div className="formgrid grid">
            {/* <div className="field col-12 md:col-6" id="woNoID">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Work Order No")}
            </h5>
            <Controller
              name="taskCode"
              control={control}
              render={({ field }) => (
                <InputNumber
                  style={{ width: "100%" }}
                  value={field.value}
                  useGrouping={false}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.woNo?.message}</p>
          </div> */}
            {isFieldAllowed("taskCode") && (
              <div className="field col-12 md:col-3" id="taskCode">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Task No")}
                </h5>
                <InputText
                  autoComplete="off"
                  {...register("taskCode")}
                  style={{ width: "100%" }}
                  defaultValue={data?.taskCode || ""}
                />
                <p style={{ color: "red" }}>{errors.taskCode?.message}</p>
              </div>
            )}

            {isFieldAllowed("status") && (
              <div className="field col-12 md:col-3">
                <CustomDefaultWorkspaceStates
                  fieldLabel="Status"
                  name="status"
                  placeholder={t("")}
                  control={control}
                  errors={errors}
                  isDisabled={false}
                  className="text-sm font-medium line-height-1"
                  taskType={taskType}
                  userId={sessionUser}
                />
              </div>
            )}

            {isFieldAllowed("priority") && (
              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="Priority"
                  name="priority"
                  placeholder={t("Select")}
                  control={control}
                  errors={errors}
                  classificationLabel="Priority"
                  className="text-sm font-medium line-height-1"
                />
              </div>
            )}

            {isFieldAllowed("serviceRequestNo") && (
              <div className="field col-12 md:col-3" id="serviceRequestNo">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Service Request No")}
                </h5>
                <InputText
                  autoComplete="off"
                  {...register("serviceRequestNo")}
                  style={{ width: "100%" }}
                  defaultValue={data?.serviceRequestNo || ""}
                />
                <p style={{ color: "red" }}>{errors.serviceRequestNo?.message}</p>
              </div>
            )}

            {(showAdvancedFilters || isFieldAllowed("requestType")) && taskType === TaskType.Fault && (
              <div className="field col-12 md:col-3">
                <CustomWorkOrderTreeClassificationCheckbox
                  fieldLabel="Request Type"
                  name="faultRequestType"
                  placeholder={t("")}
                  control={control}
                  errors={errors}
                  classificationLabel="RequestType"
                  className="text-sm font-medium line-height-1"
                  code={codeFaultRequestType}
                  setCode={setCodeFaultRequestType}
                  setSelectedIssueRequestTypeKeys={setSelectedFaultRequestTypeKeys}
                />
              </div>
            )}

            {(showAdvancedFilters || isFieldAllowed("requestType")) && taskType === TaskType.AdditionalSupport && (
              <div className="field col-12 md:col-3">
                <CustomWorkOrderTreeClassificationCheckbox
                  fieldLabel="Request Type"
                  name="additionalRequestType"
                  placeholder={t("")}
                  control={control}
                  errors={errors}
                  classificationLabel="AdditionalSupportRequestType"
                  className="text-sm font-medium line-height-1"
                  code={codeAdditionalRequestType}
                  setCode={setCodeAdditionalRequestType}
                  setSelectedIssueRequestTypeKeys={setSelectedAdditionalRequestTypeKeys}
                />
              </div>
            )}

            {showAdvancedFilters && (
              <div className="field col-12 md:col-3">
                <CustomWorkOrderClassification
                  fieldLabel="Priority"
                  name="priority"
                  placeholder={""}
                  control={control}
                  errors={errors}
                  classificationLabel="Priority"
                  className="text-sm font-medium line-height-1"
                />
              </div>
            )}

            {/* {(taskType === TaskType.Fault || taskType === TaskType.AdditionalSupport) && (
              <div className="field col-12 md:col-6">
                <CustomTaskLocation
                  fieldLabel={t("Location")}
                  name="requestedSpaces"
                  control={control}
                  errors={errors}
                  data={selectedSpace}
                  setSelectedSpace={setSelectedSpace}
                  className="text-sm font-medium line-height-1"
                  onlySpace={true}
                />
              </div>
            )} */}

            {(showAdvancedFilters ||
              (isFieldAllowed("requestedSpaces") &&
                (taskType === TaskType.Fault ||
                  taskType === TaskType.Issue ||
                  taskType === TaskType.AdditionalSupport))) && (
              <div className="field col-12 md:col-3">
                <CustomTaskLocationTreeMultiple
                  fieldLabel={t("Location")}
                  name="requestedSpacesMultiple"
                  control={control}
                  errors={errors}
                  data={selectedSpaces}
                  setSelectedSpace={setSelectedSpaces}
                  selectedSpaceMultipleKeys={selectedSpaceMultipleKeys}
                  setSelectedSpaceMultipleKeys={setSelectedSpaceMultipleKeys}
                  className="text-sm font-medium line-height-1"
                />
              </div>
            )}

            {showAdvancedFilters && taskType === TaskType.Fault && (
              <div className="field col-12 md:col-3">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Component")}
                </h5>
                <div className="p-inputgroup">
                  <span className="p-input-icon-right" style={{ width: "100%" }}>
                    <i
                      className="pi pi-times"
                      onClick={() => {
                        setSelectedComponent({
                          id: "",
                          name: "",
                        });
                        setValue("requestedSpaces", "");
                      }}
                    />
                    <InputText
                      {...register("requestedComponents")}
                      className="integrated-input"
                      style={{ width: "100%" }}
                      value={selectedComponent?.name}
                    />
                  </span>
                  <Button
                    icon="pi pi-search"
                    className="p-button"
                    onClick={(event) => {
                      event?.preventDefault();
                      setShowComponents(true);
                    }}
                    type="button"
                  />
                </div>
              </div>
            )}

            {isFieldAllowed("createdAt") && (
              <div className="field col-12 md:col-3">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Created At")}
                </h5>
                <Controller
                  name="createdAt"
                  control={control}
                  render={({ field }) => (
                    <Calendar
                      dateFormat="dd/mm/yy"
                      inputClassName="integrated-input"
                      value={field.value}
                      showIcon
                      style={{ width: "100%" }}
                      showButtonBar
                      locale={language}
                      hideOnDateTimeSelect={true}
                      onChange={(e) => {
                        field.onChange(e.value);
                        setCreatedAtDates(Array.isArray(e.value) ? e.value : [e.value]);
                      }}
                      selectionMode="range"
                      readOnlyInput
                      onHide={handleHide}
                    />
                  )}
                />
              </div>
            )}

            {isFieldAllowed("requestedBy") && (
              <div className="field col-12 md:col-3">
                <CustomUserGraphql
                  fieldLabel="Requested By"
                  name="requestedBy"
                  placeholder={t("")}
                  control={control}
                  errors={errors}
                  selectedData={data?.requestedBy}
                  isDisabled={false}
                  className="text-sm font-medium line-height-1"
                />
              </div>
            )}

            {/* <div className="field col-12 md:col-6">
              <CustomWorkOrderClassification
                fieldLabel="Category"
                name="woCategory"
                placeholder={""}
                control={control}
                errors={errors}
                classificationLabel="WoCategory"
                className="text-sm font-medium line-height-1"
              />
            </div> */}

            {/* <div className="field col-12 md:col-6">
              <WorkspaceSelecter name="workspace" control={control} errors={errors} />
            </div> */}

            {/* <div className="field col-12 md:col-6">
              <CustomWorkspaceGroupUsers
                fieldLabel="Assigned User"
                name="assignedUser"
                placeholder={""}
                control={control}
                errors={errors}
                data={data?.assignedUser}
                isDisabled={false}
                className="text-sm font-medium line-height-1"
              />
            </div> */}

            {isFieldAllowed("assignedUser") && (
              <div className="field col-12 md:col-3">
                <CustomUserGraphql
                  fieldLabel="Assigned User"
                  name="assignedUser"
                  placeholder={t("")}
                  control={control}
                  errors={errors}
                  selectedData={data?.assignedUser}
                  isDisabled={false}
                  className="text-sm font-medium line-height-1"
                />
              </div>
            )}

            {isFieldAllowed("assignedGroup") && (
              <div className="field col-12 md:col-3">
                <CustomWorkSpaceGroupSingle
                  fieldLabel="Assigned Group"
                  name="assignedGroup"
                  placeholder={t("")}
                  control={control}
                  errors={errors}
                  workSpaceId={defaultWorkSpace.id}
                  className="text-sm font-medium line-height-1"
                />
              </div>
            )}
          </div>
          <div className="formgrid grid ml-1 mt-5">
            <div>
              <Button
                type="button"
                icon="pi pi-filter-slash"
                label={t("Clear")}
                className="p-button-outlined w-10rem"
                onClick={handleSearchReset}
              />
            </div>

            <div className="ml-4">
              <Button
                type="submit"
                icon="pi pi-search"
                label={t("Search2")}
                className="p-button w-10rem font-semibold"
                autoFocus
              />
            </div>
          </div>
          <ComponentPage
            showComponents={showComponents}
            setShowComponents={setShowComponents}
            selectedComponent={selectedComponent}
            setSelectedComponent={setSelectedComponent}
          />
        </form>
      </Panel>
    </>
  );
});
