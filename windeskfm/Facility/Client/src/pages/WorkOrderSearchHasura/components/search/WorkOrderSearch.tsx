import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, set, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useParams } from "react-router-dom";

import { SignumGeneralDialog } from "@/components/SignumComponents";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CustomTaskLocation from "@/pages/WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import CustomUser from "@/components/CustomUser/CustomUser";
import { IFilter } from "../../interfaces";
import FacilityStructureService from "@/services/facilitystructure";
import useToast from "@/hooks/useToast";
import { InputNumber } from "primereact/inputnumber";
import CustomWorkspaceGroupUsers from "@/components/CustomWorkspaceGroupUsers/CustomWorkspaceGroupUsers";
import { Dropdown } from "primereact/dropdown";
import { v4 as uuidv4 } from "uuid";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import CustomDefaultWorkspaceStates from "@/components/CustomDefaultWorkspaceStates/CustomDefaultWorkspaceStates";
import { useAppSelector } from "@/app/hook";
import CustomWorkOrderTreeClassificationCheckbox from "@/components/CustomWorkOrderTreeClassificationCheckbox/CustomWorkOrderTreeClassificationCheckbox";
import { Calendar } from "primereact/calendar";
import ComponentPage from "@/pages/WorkSpaces/WorkOrder/Task/components/FormMaterials/Components/ComponentPage";
import CustomWorkSpaceGroup from "@/components/CustomWorkSpaceGroup/CustomWorkSpaceGroup";
import CustomWorkSpaceGroupSingle from "@/components/CustomWorkSpaceGroupSingle/CustomWorkSpaceGroupSingle";
import { SourceModule } from "@/Enums/Common/common.enum";
import "./WorkOrderSearch.css";

const getExistingSearches = () => {
  const existingSearchesStr = localStorage.getItem("woSearches");
  const existingSearches = existingSearchesStr ? JSON.parse(existingSearchesStr) : [];
  return existingSearches;
};

interface Params {
  filter: IFilter;
  setFilter: React.Dispatch<React.SetStateAction<IFilter>>;
  taskType?: TaskType;
  sourceModule?: SourceModule;
}

export const WorkOrderSearch = React.memo(({ filter, setFilter, taskType, sourceModule }: Params) => {
  const { toast } = useToast();
  const [data, setData] = useState<any>();
  const [selectedSpace, setSelectedSpace] = useState<{ id: string | undefined | null; labels: string[] }>({
    id: undefined,
    labels: [],
  });
  const [savedSearches, setSavedSearches] = useState<IFilter[]>();
  const [selectedSearch, setSelectedSearch] = useState<IFilter>();
  const [codeIssueRequestType, setCodeIssueRequestType] = useState<string[]>([]);
  const [selectedIssueRequestTypeKeys, setSelectedIssueRequestTypeKeys] = useState<Record<
    string,
    { checked: boolean; partialChecked: boolean }
  > | null>(null);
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
  const [createdAtDates, setCreatedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
  const [completedAtDates, setCompletedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "" });
  const [showComponents, setShowComponents] = useState(false);
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const language = useAppSelector((state) => state.language.language);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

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
      filter?.issueRequestType !== undefined &&
      filter?.issueRequestType !== null &&
      filter?.issueRequestType.length > 0
    ) {
      setCodeIssueRequestType(filter.issueRequestType);
      setSelectedIssueRequestTypeKeys(filter.issueRequestTypeKeys ?? null);
      setValue("issueRequestType", filter.issueRequestTypeKeys);
    } else {
      setValue("issueRequestType", filter.issueRequestType);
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

    if (filter?.completedAt !== undefined && filter?.completedAt !== null) {
      let completedAt = filter.completedAt.map((date: string) => new Date(date));
      setValue("completedAt", completedAt);
    } else {
      setValue("completedAt", filter.completedAt);
    }

    console.log("filter", filter);

    setValue("taskCode", filter.taskCode);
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

  const handleSearchReset = async () => {
    setSelectedSpace({ id: undefined, labels: [] });
    setCodeIssueRequestType([]);
    setSelectedIssueRequestTypeKeys(null);
    setCodeFaultRequestType([]);
    setSelectedFaultRequestTypeKeys(null);
    setCodeAdditionalRequestType([]);
    setSelectedAdditionalRequestTypeKeys(null);
    setCreatedAtDates([]);
    setCompletedAtDates([]);
    setSelectedComponent({ id: "", name: "" });

    setFilter({
      taskCode: "",
      summary: "",
      requestedSpaces: null,
      requestedBy: null,
      woCategory: null,
      priority: null,
      workspace: null,
      assignedUser: null,
      taskType: null,
      issueRequestType: null,
      issueRequestTypeKeys: null,
      faultRequestType: null,
      faultRequestTypeKeys: null,
      additionalRequestType: null,
      additionalRequestTypeKeys: null,
      status: null,
      requestedComponents: null,
      createdAt: null,
      assignedGroup: null,
      searchName: "",
      completedAt: null,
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
      summary: data.summary,
      requestedSpaces: selectedSpace.id,
      requestedBy: data.requestedBy,
      woCategory: data.woCategory,
      priority: data.priority,
      workspace: data.workspace,
      assignedUser: data.assignedUser,
      taskType: data.taskType,
      issueRequestType: codeIssueRequestType,
      issueRequestTypeKeys: selectedIssueRequestTypeKeys,
      faultRequestType: codeFaultRequestType,
      faultRequestTypeKeys: selectedFaultRequestTypeKeys,
      additionalRequestType: codeAdditionalRequestType,
      additionalRequestTypeKeys: selectedAdditionalRequestTypeKeys,
      status: data.status,
      createdAt: data.createdAt,
      completedAt: data.completedAt,
      requestedComponents: data.requestedComponents,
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
      localStorage.setItem("woSearches", JSON.stringify(updatedSearches));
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
      localStorage.setItem("woSearches", JSON.stringify(updatedSearches));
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
          localStorage.setItem("woSearches", JSON.stringify(updatedSearches));

          // Filtre listesini güncelle ve seçili filtreyi temizle
          setSavedSearches(updatedSearches);
          setSelectedSearch(undefined);
          setFilter({
            taskCode: "",
            summary: "",
            requestedSpaces: null,
            requestedBy: null,
            woCategory: null,
            priority: null,
            workspace: null,
            assignedUser: null,
            taskType: null,
            issueRequestType: null,
            issueRequestTypeKeys: null,
            faultRequestType: null,
            faultRequestTypeKeys: null,
            additionalRequestType: null,
            additionalRequestTypeKeys: null,
            status: null,
            createdAt: null,
            requestedComponents: null,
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
    console.log("data", data);
    let filterParams: IFilter = {
      taskCode: data.taskCode,
      summary: data.summary,
      requestedSpaces: selectedSpace.id,
      requestedBy: data.requestedBy,
      woCategory: data.woCategory,
      priority: data.priority,
      workspace: data.workspace,
      assignedUser: data.assignedUser,
      issueRequestType: codeIssueRequestType,
      issueRequestTypeKeys: selectedIssueRequestTypeKeys,
      faultRequestType: codeFaultRequestType,
      faultRequestTypeKeys: selectedFaultRequestTypeKeys,
      additionalRequestType: codeAdditionalRequestType,
      additionalRequestTypeKeys: selectedAdditionalRequestTypeKeys,
      status: data.status,
      createdAt: data.createdAt,
      requestedComponents: selectedComponent.id.toString(),
      assignedGroup: data.assignedGroup,
      taskType: data.taskType,
      completedAt: data.completedAt,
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

  const handleCompletedAtHide = () => {
    if (completedAtDates[1] === null) {
      setCompletedAtDates((prevDates) => {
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
        setValue("completedAt", updatedDates);

        return updatedDates;
      });
    }

    const date1 = new Date(completedAtDates[0] as Date);
    const date2 = new Date(completedAtDates[1] as Date);

    if (date1.getTime() === date2.getTime()) {
      setCompletedAtDates((prevDates) => {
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
        setValue("completedAt", updatedDates);

        return updatedDates;
      });
    }
  };

  return (
    <>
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
                          requestedBy: null,
                          woCategory: null,
                          priority: null,
                          workspace: null,
                          assignedUser: null,
                          taskType: null,
                          tabType: "",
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
          {/* <div className="field col-12 md:col-3" id="summaryID">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Summary2")}
              </h5>
              <InputText
                autoComplete="off"
                {...register("summary")}
                style={{ width: "100%" }}
                defaultValue={data?.summary || ""}
              />
              <p style={{ color: "red" }}>{errors.summary?.message}</p>
            </div> */}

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

          {taskType === TaskType.Fault && (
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

          {taskType === TaskType.Issue && (
            <div className="field col-12 md:col-3">
              <CustomWorkOrderTreeClassificationCheckbox
                fieldLabel="Request Type"
                name="issueRequestType"
                placeholder={t("")}
                control={control}
                errors={errors}
                classificationLabel="IssueRequestType"
                className="text-sm font-medium line-height-1"
                code={codeIssueRequestType}
                setCode={setCodeIssueRequestType}
                setSelectedIssueRequestTypeKeys={setSelectedIssueRequestTypeKeys}
                sourceModule={sourceModule as SourceModule}
              />
            </div>
          )}

          {taskType === TaskType.AdditionalSupport && (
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

          {taskType !== TaskType.MaterialRequest && (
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

          {(taskType === TaskType.Fault || taskType === TaskType.Issue || taskType === TaskType.AdditionalSupport) && (
            <div className="field col-12 md:col-3">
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
          )}

          {taskType === TaskType.Fault && (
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
          {taskType === TaskType.Maintenance && (
            <div className="field col-12 md:col-3">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Closed Date")}
              </h5>
              <Controller
                name="completedAt"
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
                      setCompletedAtDates(Array.isArray(e.value) ? e.value : [e.value]);
                    }}
                    selectionMode="range"
                    readOnlyInput
                    onHide={handleCompletedAtHide}
                  />
                )}
              />
            </div>
          )}
          {/* <div className="field col-12 md:col-3">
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

          {/* <div className="field col-12 md:col-3">
              <WorkspaceSelecter name="workspace" control={control} errors={errors} />
            </div> */}

          {/* <div className="field col-12 md:col-3">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Task Type")}
              </h5>
              <Controller
                name="taskType"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    value={field.value}
                    options={taskTypeOptions}
                    optionLabel="name"
                    optionValue="code"
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    style={{ width: "100%" }}
                    emptyMessage={t("No Data Found")}
                    showClear
                  />
                )}
              />
            </div> */}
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
    </>
  );
});
