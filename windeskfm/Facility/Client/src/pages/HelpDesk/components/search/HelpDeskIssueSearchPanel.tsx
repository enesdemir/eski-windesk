import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { confirmDialog } from "primereact/confirmdialog";
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";

import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CustomTaskLocation from "@/pages/WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import FacilityStructureService from "@/services/facilitystructure";
import useToast from "@/hooks/useToast";
import CustomWorkspaceGroupUsers from "@/components/CustomWorkspaceGroupUsers/CustomWorkspaceGroupUsers";
import { Dropdown } from "primereact/dropdown";
import { v4 as uuidv4 } from "uuid";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import { IFilterIssue } from "../../interfaces";
import CustomWorkOrderTreeClassificationCheckbox from "@/components/CustomWorkOrderTreeClassificationCheckbox/CustomWorkOrderTreeClassificationCheckbox";
import { Calendar } from "primereact/calendar";
import { useAppSelector } from "@/app/hook";
import CustomDefaultWorkspaceStates from "@/components/CustomDefaultWorkspaceStates/CustomDefaultWorkspaceStates";
import { SourceModule } from "@/Enums/Common/common.enum";
import CustomWorkSpaceGroupSingle from "@/components/CustomWorkSpaceGroupSingle/CustomWorkSpaceGroupSingle";
import CustomTaskLocationTree from "@/components/CustomTaskLocationTree/CustomTaskLocationTree";
import { Panel } from "primereact/panel";
import { Ripple } from "primereact/ripple";
import "./HelpDeskIssueSearch.css";
import CustomTaskLocationTreeMultiple from "@/components/CustomTaskLocationTreeMultiple/CustomTaskLocationTreeMultiple";

interface Params {
  filter: IFilterIssue;
  setFilter: React.Dispatch<React.SetStateAction<IFilterIssue>>;
  tabLabel: string;
  sourceModule?: SourceModule;
  /** Optional actions (e.g. refresh, export) rendered in the gray header row on the right */
  headerActions?: React.ReactNode;
  allowedFields?: Array<
    | "taskCode"
    | "status"
    | "issueRequestType"
    | "priority"
    | "requestedSpacesMultiple"
    | "createdAt"
    | "requestedBy"
    | "assignedUser"
    | "assignedGroup"
  >;
}

export const HelpDeskIssueSearchPanel = React.memo(
  ({ filter, setFilter, tabLabel, sourceModule, headerActions, allowedFields }: Params) => {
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
    const [selectedSpaceMultipleKeys, setSelectedSpaceMultipleKeys] = useState<Record<string, boolean> | undefined | null>(null);
    const [codeIssueRequestType, setCodeIssueRequestType] = useState<string[]>([]);
    const [selectedIssueRequestTypeKeys, setSelectedIssueRequestTypeKeys] = useState<Record<
      string,
      { checked: boolean; partialChecked: boolean }
    > | null>(null);
    const [createdAtDates, setCreatedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
    const [closedAtDates, setClosedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
    const [savedSearches, setSavedSearches] = useState<IFilterIssue[]>();
    const [selectedSearch, setSelectedSearch] = useState<IFilterIssue>();
    const language = useAppSelector((state) => state.language.language);
    const auth = useAppSelector((state) => state.auth);
    const sessionUser = auth.auth.id;
    const { t } = useTranslation(["common"]);
    const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
    const savedSearchKey = sourceModule + "-" + tabLabel + "-" + sessionUser;
    const isFieldAllowed = (field: NonNullable<Params["allowedFields"]>[number]) =>
      !allowedFields || allowedFields.includes(field);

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

      if (filter?.createdAt !== undefined && filter?.createdAt !== null) {
        let createdAt = filter.createdAt.map((date: string) => new Date(date));
        setValue("createdAt", createdAt);
      } else {
        setValue("createdAt", filter.createdAt);
      }

      if (filter?.closedAt !== undefined && filter?.closedAt !== null) {
        let closedAt = filter.closedAt.map((date: string) => new Date(date));
        setValue("closedAt", closedAt);
      } else {
        setValue("closedAt", filter.closedAt);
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
      setValue("summary", filter.summary);
      setValue("requestedBy", filter.requestedBy);
      setValue("priority", filter.priority);
      setValue("workspace", filter.workspace);
      setValue("requestedSpaces", filter.requestedSpaces);
      setValue("assignedUser", filter.assignedUser);
      setValue("taskType", filter.taskType);
      setValue("status", filter.status);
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
      setCodeIssueRequestType([]);
      setSelectedIssueRequestTypeKeys(null);
      setCreatedAtDates([]);
      setClosedAtDates([]);
      setSelectedSpaces([]);
      setSelectedSpaceKeys(null);
      setSelectedSpaceMultipleKeys(null);

      setFilter({
        taskCode: "",
        summary: "",
        requestedSpaces: null,
        requestedSpacesMultiple: null,
        selectedSpacesKeys: null,
        selectedSpaceMultipleKeys: null,
        requestedBy: null,
        issueRequestType: null,
        issueRequestTypeKeys: null,
        priority: null,
        workspace: null,
        assignedUser: null,
        taskType: null,
        createdAt: null,
        updatedAt: null,
        closedAt: null,
        status: null,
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

      let filterParams: IFilterIssue = {
        taskCode: data.taskCode,
        summary: data.summary,
        requestedSpaces: selectedSpace.id,
        requestedSpacesMultiple: selectedSpaces,
        selectedSpacesKeys: selectedSpaceKeys,
        selectedSpaceMultipleKeys: selectedSpaceMultipleKeys,
        requestedBy: data.requestedBy,
        issueRequestType: codeIssueRequestType,
        issueRequestTypeKeys: selectedIssueRequestTypeKeys,
        priority: data.priority,
        workspace: data.workspace,
        assignedUser: data.assignedUser,
        taskType: data.taskType,
        createdAt: data.createdAt,
        closedAt: data.closedAt,
        status: data.status,
        assignedGroup: data.assignedGroup,
        searchName: data.searchName,
        key: uuidv4(),
      };

      const existingSearches = getExistingSearches();

      // Aynı isimde bir arama olup olmadığını kontrol et
      const searchWithSameName = existingSearches.find(
        (filter: IFilterIssue) => filter?.searchName === data?.searchName,
      );

      // Eğer seçilmiş bir arama varsa, bu aramayı güncelle
      if (selectedSearch) {
        const updatedSearches = existingSearches.map((filter: IFilterIssue) => {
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
            const updatedSearches = existingSearches.filter(
              (filter: IFilterIssue) => filter?.key !== selectedSearch?.key,
            );
            localStorage.setItem(savedSearchKey, JSON.stringify(updatedSearches));

            // Filtre listesini güncelle ve seçili filtreyi temizle
            setSavedSearches(updatedSearches);
            setSelectedSearch(undefined);
            setFilter({
              taskCode: "",
              summary: "",
              requestedSpaces: null,
              requestedSpacesMultiple: null,
              selectedSpacesKeys: null,
              selectedSpaceMultipleKeys: null,
              requestedBy: null,
              issueRequestType: null,
              issueRequestTypeKeys: null,
              priority: null,
              workspace: null,
              assignedUser: null,
              taskType: null,
              createdAt: null,
              updatedAt: null,
              closedAt: null,
              status: null,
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
      let filterParams: IFilterIssue = {
        taskCode: data.taskCode,
        summary: data.summary,
        requestedSpaces: selectedSpace.id,
        requestedSpacesMultiple: selectedSpaces,
        selectedSpacesKeys: selectedSpaceKeys,
        selectedSpaceMultipleKeys: selectedSpaceMultipleKeys,
        requestedBy: data.requestedBy,
        issueRequestType: codeIssueRequestType,
        issueRequestTypeKeys: selectedIssueRequestTypeKeys,
        priority: data.priority,
        workspace: data.workspace,
        assignedUser: data.assignedUser,
        taskType: data.taskType,
        createdAt: data.createdAt,
        closedAt: data.closedAt,
        status: data.status,
        assignedGroup: data.assignedGroup,
        searchName: data.searchName,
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

      if (closedAtDates[1] === null) {
        setClosedAtDates((prevDates) => {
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
          setValue("closedAt", updatedDates);

          return updatedDates;
        });
      }
    };

    const templatePanel = (options: any) => {
      const toggleIcon = options.collapsed ? "pi pi-chevron-down" : "pi pi-chevron-up";
      const className = `${options.className} justify-content-between align-items-center w-full`;
      const titleClassName = `${options.titleClassName} ml-2 text-color`;
      const style = { fontSize: "1rem" };

      return (
        <div className={className} style={{ display: "flex" }}>
          <div className="flex align-items-center">
            <button className={options.togglerClassName} onClick={options.onTogglerClick}>
              <span className={toggleIcon}></span>
              <Ripple />
            </button>
            <span className={titleClassName} style={style}>
              {t("Search Filters")}
            </span>
          </div>
          {headerActions ? <div className="flex align-items-center gap-2">{headerActions}</div> : null}
        </div>
      );
    };

    return (
      <>
        <Panel headerTemplate={templatePanel} toggleable collapsed={true} className="helpdesk-search-panel">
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
                          issueRequestType: null,
                          issueRequestTypeKeys: null,
                          priority: null,
                          workspace: null,
                          assignedUser: null,
                          taskType: null,
                          createdAt: null,
                          updatedAt: null,
                          closedAt: null,
                          status: null,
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
                // defaultValue={selectedSearch?.searchName || ""}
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

            {/* <div className="field col-12 md:col-6" id="summaryID">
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
                  taskType={TaskType.Issue}
                  userId={sessionUser}
                />
              </div>
            )}

            {isFieldAllowed("issueRequestType") && (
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
                  sourceModule={sourceModule}
                />
              </div>
            )}

            {/* <div className="field col-12 md:col-6">
              <CustomWorkOrderClassification
                fieldLabel="Priority"
                name="priority"
                placeholder={""}
                control={control}
                errors={errors}
                classificationLabel="Priority"
                className="text-sm font-medium line-height-1"
              />
            </div> */}

            {/* <div className="field col-12 md:col-6">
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
            </div> */}

            {isFieldAllowed("requestedSpacesMultiple") && (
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

            {/* <div className="field col-12 md:col-6">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Closed On")}
              </h5>
              <Controller
                name="closedAt"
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
                      setClosedAtDates(Array.isArray(e.value) ? e.value : [e.value]);
                    }}
                    selectionMode="range"
                    readOnlyInput
                    onHide={handleHide}
                  />
                )}
              />
            </div> */}

            {/* <div className="field col-12 md:col-6">
              <WorkspaceSelecter name="workspace" control={control} errors={errors} />
            </div> */}

            {/* {tabName === TabType.OurWorks && (
              <div className="field col-12 md:col-6">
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
              </div>
            )} */}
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
                type="button"
                icon="pi pi-search"
                label={t("Search2")}
                className="p-button w-10rem font-semibold"
                onClick={handleSubmit(onSubmit)}
              />
            </div>
          </div>
        </Panel>
      </>
    );
  },
);
