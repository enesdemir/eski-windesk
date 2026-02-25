import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Chips } from "primereact/chips";
import { Column, ColumnBodyOptions } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { FileUpload } from "primereact/fileupload";
import { InputText } from "primereact/inputtext";
import { RadioButton } from "primereact/radiobutton";
import React, { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../app/hook";
import CustomWorkFlowByTaskType from "../../../components/CustomWorkFlowByTaskType/CustomWorkFlowByTaskType";
import CustomWorkOrderClassification from "../../../components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import { SignumGeneralDialog, SignumLoading } from "../../../components/SignumComponents";
import {
  useMaintenanceTypesQuery,
  useUserMainsQuery,
  useWorkSpaceMaintenanceMainsQuery,
} from "../../../graphql/queries/workorder/maintenanceplan.queries.general.hooks";
import { useMaintenancePrioritiysQuery } from "../../../graphql/queries/workorder/priorityOfMaintenance.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import MaintenanceService from "../../../services/maintenance";
import { ComponentSelectTable } from "../components/ComponentSelectTable";
import { LocationSelectTable } from "../components/LocationSelectTable";
import { SystemSelectTable } from "../components/SystemSelectTable";
import "../styles/maintenance.css";
import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import { convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import { use } from "i18next";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import { Customers, SourceModule } from "@/Enums/Common/common.enum";
import CustomWorkSpaceUserGraphql from "@/components/CustomWorkSpaceUserGraphql/CustomWorkSpaceUserGraphql";
import env from "@env";

interface Params {
  setSubmitted?: any;
  register?: any;
  setScopeData?: any;
  scopeData?: any;
  setSelectedScope?: any;
  selectedScope?: any;
  errors?: any;
  control?: any;
  files?: any;
  setFiles?: any;
  file?: any;
  setFile?: any;
  scopeOfMaintenance: any;
  setStartDate: any;
  setEndDate: any;
  savedComponentsTypeId: Number;
  setSavedComponentsTypeId: React.Dispatch<React.SetStateAction<Number>>;
  selectedMaintenancePlanning: any;
  startDate: any;
  editDia: boolean;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  sourceModule?: SourceModule;
}

const GeneralTab = ({
  setSubmitted,
  register,
  setScopeData,
  scopeData,
  setSelectedScope,
  selectedScope,
  errors,
  control,
  files,
  setFiles,
  file,
  setFile,
  scopeOfMaintenance,
  setStartDate,
  setEndDate,
  savedComponentsTypeId,
  setSavedComponentsTypeId,
  selectedMaintenancePlanning,
  startDate,
  editDia,
  setEditDia,
  sourceModule,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const { toast } = useToast();
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [showScopeDialog, setShowScopeDialog] = useState(false);
  const [changeDia, setChangeDia] = useState<boolean>(false);
  const [currentScope, setCurrentScope] = useState<any>({});
  const [charLimit, setCharLimit] = useState<boolean>(false);
  const [requestTypeName, setRequestTypeName] = useState("");
  const [codeRequestType, setCodeRequestType] = useState("");

  let language = localStorage.getItem("i18nextLng")?.toString();
  const customerCode = env.VITE_API_CUSTOMER_CODE;

  const { data: maintenanceTypeData } = useMaintenanceTypesQuery({
    variables: {
      where: {
        language: localStorage.getItem("i18nextLng"),
      },
    },
  });

  // const { data: userData } = useUserMainsQuery({
  //   variables: {
  //     where: {
  //       isCanceled: false,
  //       isDeleted: false,
  //       realm: auth?.auth?.realm,
  //     },
  //     childsConnectionWhere2: {
  //       edge: {
  //         isCanceled: false,
  //         isDeleted: false,
  //       },
  //       node: {
  //         isCanceled: false,
  //         isDeleted: false,
  //         OR: [
  //           {
  //             isSystemUser: null,
  //           },
  //           {
  //             isSystemUser: false,
  //           },
  //         ],
  //       },
  //     },
  //   },
  // });
  // const userData1 = userData?.userMains?.[0]?.childsConnection?.edges?.map((edge: any) => {
  //   if (edge?.node?.nameOriginal != "User Not Found") {
  //     return edge;
  //   }
  // });
  // const userDataList = userData1?.filter((item: any) => item != undefined);
  const {
    data: wsMaintenanceMainData,
    loading: wsMaintenanceMainLoading,
    error,
    refetch: docRefetch,
  } = useWorkSpaceMaintenanceMainsQuery({
    variables: {
      where: {
        id: selectedMaintenancePlanning?.WorkSpaceMaintenanceMains?.[0]?.id,
      },
      documentsWhere2: {
        isDeleted: false,
      },
      imagesWhere2: {
        isDeleted: false,
      },
    },
  });

  useEffect(() => {
    if (changeDia) {
      setScopeData([]);
      setSelectedScope(currentScope);
    }
  }, [changeDia]);

  useEffect(() => {
    let params = {
      where: {
        id: selectedMaintenancePlanning?.WorkSpaceMaintenanceMains?.[0]?.id || null,
      },
      documentsWhere2: {
        isDeleted: false,
      },
      imagesWhere2: {
        isDeleted: false,
      },
    };
    docRefetch(params);
  }, [editDia]);

  const newMaintenanceMainDocs = (res: any) => {
    if (!res?.workSpaceMaintenanceMains.length) return [];
    let docsData = res?.workSpaceMaintenanceMains[0];
    return docsData;
  };

  const memorizedMaintenanceMainDocsData = useMemo(
    () => newMaintenanceMainDocs(wsMaintenanceMainData),
    [wsMaintenanceMainData],
  );

  const accept = () => {
    setChangeDia(true);
    setSelectedScope(currentScope);
    toast.current.show({
      severity: "info",
      summary: t("Confirmed"),
      detail: t("You have accepted"),
      life: 3000,
    });
  };

  const reject = () => {
    setChangeDia(false);
    toast.current.show({
      severity: "warn",
      summary: t("Rejected"),
      detail: t("You have rejected"),
      life: 3000,
    });
  };

  const confirmScopeChange = () => {
    setChangeDia(false);
    confirmDialog({
      message: t("The scopes you selected will be empty. Are you sure you want to change?"),
      header: t("Scope Change Confirmation"),
      icon: "pi pi-info-circle",
      acceptClassName: "p-button-danger",
      acceptLabel: t("Yes"),
      rejectLabel: t("No"),
      accept,
      reject,
    });
  };

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      // handleSubmit(onSubmit)();
      //CHECK IF ITS TRUE
      setSubmitted(true);
    }
  }

  const handleScopeChanges = (scopeName: string) => {
    setShowScopeDialog(true);
  };

  const removeScope = (rowData: any, e: any) => {    
    if (selectedScope.name === t("Location")) {
      setScopeData(scopeData.filter((row: any) => row.id !== rowData.id));
      e.preventDefault();
    }
    if (selectedScope.name === t("System")) {
      setScopeData(scopeData.filter((row: any) => row?._id?.low !== rowData?._id?.low));
      e.preventDefault();
    }
    if (selectedScope.name === t("Component")) {
      setScopeData(scopeData.filter((row: any) => row?.id !== rowData?.id));
      e.preventDefault();
    }
  };

  const removeSystemScope = (rowData: any, e: any) => {
    setScopeData(scopeData.filter((row: any) => row?._id?.low !== rowData));
  };

  const removeLocationScope = (rowData: any, e: any) => {
    setScopeData(scopeData.filter((row: any) => row?.id !== rowData));
  };

  const removeFile = (rfile: any) => {
    setFiles(files.filter((file: any) => file?.name !== rfile.name));
  };
  const removeTemplate = (rowData: any, column: any, label: string, options?: any) => {
    const field = column?.field;
    // const value = rowData?.[field];
    return (
      <div className="w-3rem flex justify-content-center">
        <Button
          icon="pi pi-minus"
          className="p-button-rounded p-button-secondary "
          onClick={(e: any) => {
            removeScope(rowData, e);
          }}
        />
      </div>
    );
  };

  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;

    return null;
  };

  const handleDeleteFile = (file: any) => {
    if (file?.id) {
      const acceptDelete = () => {
        let singleDeleteFile = {
          id: file?.id.toString(),
          labels: (file.__typename === "Image" && ["Image"]) || (file.__typename === "Document" && ["Document"]),
        };

        let mainNodeData: any = [
          {
            id: selectedMaintenancePlanning?.WorkSpaceMaintenanceMains?.[0]?.id?.toString(),
            labels: ["WorkSpaceMaintenanceMain"],
          },
        ];

        let fileUploadData = {
          idLabel: [singleDeleteFile],
          mainNode: mainNodeData,
        };

        MaintenanceService.deleteFiles(fileUploadData)
          .then(async (res) => {
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("File Deleted"),
              life: 3000,
            });
            docRefetch();
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });
      };
      confirmDialog({
        message: t("Are you sure you want to delete file?"),
        header: t("Confirm"),
        icon: "pi pi-exclamation-triangle",
        acceptLabel: t("Yes"),
        rejectLabel: t("No"),
        accept: acceptDelete,
      });
    }
  };

  return (
    <>
      <div className="formgrid grid">
        <div className="field col-12 md:col-6">
          <h5 className="required text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Name")}
          </h5>
          <InputText
            className="required"
            autoComplete="off"
            {...register("name")}
            style={{ width: "100%" }}
            defaultValue={""}
            onKeyDown={handleKeyDown}
          />
          <p style={{ color: "red" }}>{errors.name?.message}</p>
        </div>

        <div className="field col-12 md:col-3 task-tab-category">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {customerCode === Customers.EmlakYonetim ? "Site" : "Workspace"}
          </h5>
          <Controller
            defaultValue={""}
            name="workspace"
            control={control}
            render={({ field }) => (
              <>
                <Dropdown
                  placeholder={defaultWorkSpace.name}
                  emptyMessage={t("No Data Found")}
                  style={{ width: "100%" }}
                  disabled
                />
              </>
            )}
          />
        </div>
        <div className="field col-12 md:col-3 task-tab-category">
          <CustomWorkFlowByTaskType
            fieldLabel="Workflow"
            name="workflow"
            placeholder={t("Select Workflow")}
            control={control}
            errors={errors}
            // data={data?.workflow}
            data={""}
            className="text-sm font-medium line-height-1"
            workSpaceId={defaultWorkSpace?.id}
            taskType="Maintenance"
            required="required"
          />
          {/* <p style={{ color: "red" }}>{errors.workflow?.message}</p> */}
        </div>

        <div className="field col-12 md:col-6 task-tab-category">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Description")}
          </h5>
          <InputText autoComplete="off" {...register("description")} style={{ width: "100%" }} defaultValue={""} />
          {/* <p style={{ color: "red" }}>{errors.description?.message}</p> */}
        </div>

        {/* <div className="field col-12 md:col-3 task-tab-category">
          <h5 className="required text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Maintenance Type")}
          </h5>
          <Controller
            defaultValue={""}
            name="maintenanceType"
            control={control}
            render={({ field }) => (
              <>
                <Dropdown
                  className="required"
                  value={field.value || []}
                  options={maintenanceTypeData?.maintenanceTypes}
                  optionLabel="name"
                  onChange={(e) => {
                    field.onChange(e.value);
                    console.log("e.value", e.value);
                  }}
                  placeholder={t("Select Type")}
                  style={{ width: "100%" }}
                  // showClear
                  // disabled={disabled}
                  emptyMessage={t("No Data Found")}
                />
              </>
            )}
          />
          <p style={{ color: "red" }}>{errors?.maintenanceType?.message}</p>
        </div> */}

        <div className="field col-12 md:col-3 task-tab-category">
          <h5 className="required text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Maintenance Type")}
          </h5>
          <Controller
            defaultValue={""}
            name="maintenanceType"
            control={control}
            render={({ field }) => (
              <>
                <Dropdown
                  className="required"
                  value={field.value || []}
                  options={maintenanceTypeData?.maintenanceTypes}
                  optionLabel="name"
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  placeholder={t("Select Type")}
                  style={{ width: "100%" }}
                  // showClear
                  // disabled={disabled}
                  emptyMessage={t("No Data Found")}
                />
              </>
            )}
          />
          <p style={{ color: "red" }}>{errors?.maintenanceType?.message}</p>
        </div>

        <div className="field col-12 md:col-3 task-tab-category">
          <CustomWorkOrderClassification
            fieldLabel="Category"
            name="category"
            placeholder={t("Select Category")}
            control={control}
            errors={errors}
            classificationLabel="WoCategory"
            className="text-sm font-medium line-height-1"
            required="required"
          />
        </div>

        <div className="field col-12 md:col-6 maintenance-tag ">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Tag")}
          </h5>

          <Controller
            defaultValue={[]}
            name="tag"
            control={control}
            render={({ field }) => (
              <Chips
                value={field.value}
                onChange={(e: any) => {
                  if (e.value.some((value: any) => value?.length > 500)) {
                    setCharLimit(true);
                  }

                  const slicedValue = e.value.map((value: string) => value?.slice(0, 500));
                  field.onChange(slicedValue);
                }}
                style={{ width: "100%", wordBreak: "break-all", maxWidth: "100%" }}
                placeholder={t("Press Enter to add tag")}
                id="MaintenancePlanTagChips"
              />
            )}
          />
          {charLimit ? (
            <p className="text-sm font-medium line-height-1 mt-1" style={{ color: "red" }}>
              {t("*Max character limit is 500, any input exceeding this limit will be deleted")}
            </p>
          ) : null}
        </div>

        <div className="field col-12 md:col-3 task-tab-category">
          <h5 className="required text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Start Date")}
          </h5>
          <Controller
            defaultValue={null}
            name="startDate"
            control={control}
            render={({ field }) => (
              <Calendar
                inputClassName="integrated-input required"
                dateFormat="dd/mm/yy"
                value={field.value}
                showIcon
                style={{ width: "100%" }}
                onChange={(e: any) => {
                  setStartDate(e.value);
                  field.onChange(e.value);
                }}
                locale={language}
                minDate={new Date()}
              />
            )}
          />
          <p style={{ color: "red" }}>{errors?.startDate?.message}</p>
        </div>
        <div className="field col-12 md:col-3 task-tab-category">
          <h5 className="required text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("End Date")}
          </h5>
          <Controller
            defaultValue={null}
            name="endDate"
            control={control}
            render={({ field }) => (
              <Calendar
                inputClassName="integrated-input required"
                dateFormat="dd/mm/yy"
                value={field.value}
                showIcon
                style={{ width: "100%" }}
                onChange={(e: any) => {
                  setEndDate(e.value);
                  field.onChange(e.value);
                }}
                locale={language}
                minDate={new Date(startDate)} // Set the minimum date to today
              />
            )}
          />
          <p style={{ color: "red" }}>{errors?.endDate?.message}</p>
        </div>

        <div className="field col-12 md:col-6 pmscope-table pt-3 pb-3">
          <div className="scope-div">
            <div className="col-10 scope-radio-div">
              {scopeOfMaintenance.map((scope: any) => {
                return (
                  <div key={scope.key} className="col-4 flex align-items-center pl-0">
                    <>
                      <RadioButton
                        inputId={scope.key}
                        name="pmScopeType"
                        value={scope}
                        onChange={(e) => {
                          if (scopeData && scopeData.length > 0) {
                            confirmScopeChange();
                            setCurrentScope(e.value);
                          } else {
                            setSelectedScope(e.value);
                          }
                        }}
                        checked={selectedScope.key === scope.key}
                      />
                      <label className="ml-2" htmlFor={scope.key}>{scope.name}</label>
                    </>
                  </div>
                );
              })}
            </div>
            <div className="col-2">
              {scopeOfMaintenance.map((scope: any) => {
                return (
                  <div key={scope.key} className="col-3 align-items-center pl-0 text-right">
                    {selectedScope.key === scope.key ? (
                      <Button
                        icon="pi pi-plus"
                        className="p-button-primary "
                        rounded
                        outlined
                        aria-label="Filter"
                        size="small"
                        onClick={(e: any) => {
                          e.preventDefault();
                          handleScopeChanges(selectedScope?.name);
                        }}
                        style={{ background: "#5897f0", color: "white" }}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* <div className="field col-12 md:col-3 task-tab-category">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Priority")}
          </h5>
          <Controller
            name="maintenancePriority"
            control={control}
            render={({ field }) => (
              <>
                <Dropdown
                  value={field.value || []}
                  className="required"
                  options={priorityData?.maintenancePrioritiys}
                  optionLabel="name"
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  placeholder={t("Select Priority")}
                  style={{ width: "100%", textTransform: "capitalize" }}
                  emptyMessage={t("No Data Found")}
                />
              </>
            )}
          />
          <p style={{ color: "red" }}>{errors?.maintenancePriority?.message}</p>
        </div> */}

        {/* <div className="field col-12 md:col-3">
          <Controller
            name="maintenancePriority"
            control={control}
            render={({ field }) => (
              <>
                <CustomWorkOrderClassification
                  fieldLabel="Priority"
                  name="priority"
                  placeholder={t("Select Priority")}
                  control={control}
                  errors={errors}
                  classificationLabel="Priority"
                  className="text-sm font-medium line-height-1"
                  required="required"
                  setClassificationValue={(value: any) => {
                    field.onChange(value);
                  }}
                />
              </>
            )}
          />
          <p style={{ color: "red" }}>{errors?.maintenancePriority?.message}</p>
        </div>
 */}

        {/* <div className="field col-12 md:col-6 task-tab-category">
          <h5 className="required text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Responsible User")}
          </h5>
          <Controller
            defaultValue={""}
            name="responsibleUser"
            control={control}
            render={({ field }) => (
              <>
                <Dropdown
                  className="required"
                  value={field.value || []}
                  optionValue="referenceId"
                  options={userDataList?.map((edge: any) => edge.node)}
                  optionLabel="nameOriginal"
                  //optionLabel="referenceId"
                  onChange={(e) => {
                    console.log("e-----------------------------", e);
                    field.onChange(e.value);
                  }}
                  placeholder={t("Select Type")}
                  style={{ width: "100%" }}
                  // showClear
                  // disabled={disabled}
                  emptyMessage={t("No Data Found")}
                />
              </>
            )}
          />
          <p style={{ color: "red" }}>{errors?.responsibleUser?.message}</p>
        </div> */}

        <div className="field col-12 md:col-6">
          <CustomWorkSpaceUserGraphql
            fieldLabel="Responsible"
            name="responsibleUser"
            placeholder={t("Select")}
            control={control}
            errors={errors}
            isDisabled={false}
            className="text-sm font-medium line-height-1"
            required="required"
            workspaceId={defaultWorkSpace?.id.toString()}
          />
        </div>

        {/* <div className="field col-12 md:col-3 task-tab-category">
          <CustomUserGraphql
            fieldLabel="Responsible By"
            name="responsibleUser"
            placeholder={t("Select Responsible By")}
            control={control}
            errors={errors}
            //setValue={setValue}
            // selectedData={issueInformations?.issueRequestedBy?.referenceId || data?.requestedBy}
            isDisabled={false}
            className="text-sm font-medium line-height-1"
            required="required"
          />
        </div> */}

        <div className="col-12">
          <div className="card">
            <DataTable value={scopeData} emptyMessage={t("No Scope Select")}>
               <Column field="tagNumber" header={t("Tag Number")}></Column>
              <Column field="name" header={t("Component Code")}></Column>
               <Column field="description" header={t("Component Name")}></Column>
              {/* <Column field="description" header={t("Description")}></Column> */}
              <Column
                className="w-9rem"
                header={t("Remove")}
                body={(data: any, options: ColumnBodyOptions) => {
                  return removeTemplate(data, options.column, "remove");
                }}
              ></Column>
            </DataTable>
          </div>
        </div>

        <div className="col-12 maintenance-file-upload-div" style={{ paddingTop: "2.86rem" }}>
          <div className="card">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("File Upload")}
            </h5>
            <FileUpload
              {...register("file")}
              className="file-upload-container-create-task"
              maxFileSize={10000000} //10mb
              customUpload={true}
              // onSelect={(e: any) => {
              //   setFiles((prev: any) => [...prev, e.originalEvent.target.files[0]]);
              // }}
              onSelect={(e: any) => {
                const selectedFile = e.originalEvent.target.files[0];
                if (selectedFile && selectedFile.size <= 10000000) {
                  // 10MB kontrolü
                  setFiles((prev: any) => [...prev, selectedFile]);
                }
              }}
              // onRemove={(e: any) => {
              //   setFiles((prev: any) => prev.filter((item: any) => item.name !== e.file.name));
              // }}
              auto={true}
              multiple
              accept="/*"
              chooseOptions={{
                icon: "pi pi-fw pi-upload",
                label: t("Choose"),
                className: "p-button-text file-upload-create-task",
                iconOnly: true,
              }}
              emptyTemplate={<p className="m-0 text-center"> {t("Select File")} </p>}
              itemTemplate={itemTemplate}
              // chooseLabel={t("Choose")}
              invalidFileSizeMessageSummary={""}
              invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
            />
            {files.map((file: any, f: any) => {
              return (
                <div className="flex align-items-center flex-wrap" style={{ padding: "2rem 1rem" }} key={f}>
                  <div className="flex align-items-center" style={{ width: "80%" }}>
                    {file.objectURL ? (
                      <img alt={file.name} title={file.name} role="presentation" src={file.objectURL} width={100} />
                    ) : file.name.split(".").pop() === "pdf" ||
                      file.name.split(".").pop() === "doc" ||
                      file.name.split(".").pop() === "docx" ||
                      file.name.split(".").pop() === "xlsx" ||
                      file.name.split(".").pop() === "xls" ? (
                      <>
                        <img
                          alt={file.name}
                          title={file.name}
                          role="presentation"
                          width={100}
                          src={"/documentIcons/" + file.name.split(".").pop() + ".png"}
                        />
                      </>
                    ) : null}
                    <span className="flex flex-column text-left ml-3">
                      {file.name}
                      <small>{new Date().toLocaleDateString()}</small>
                    </span>
                  </div>
                  <Button
                    type="button"
                    icon="pi pi-times"
                    className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                    onClick={() => removeFile(file)}
                  />
                </div>
              );
            })}
          </div>
          {wsMaintenanceMainLoading ? (
            <SignumLoading />
          ) : (
            <div className="card">
              {memorizedMaintenanceMainDocsData.images &&
                memorizedMaintenanceMainDocsData.images.map((file: any, f: any) => {
                  return (
                    <div className="flex align-items-center flex-wrap" style={{ padding: "2rem 1rem" }}>
                      <div className="flex align-items-center" style={{ width: "80%" }}>
                        <img alt={file.name} title={file.name} role="presentation" src={file.url} width={100} />
                        <span className="flex flex-column text-left ml-3">
                          {file.name}
                          <small>{new Date().toLocaleDateString()}</small>
                        </span>
                      </div>
                      <Button
                        type="button"
                        icon="pi pi-times"
                        className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                        onClick={() => handleDeleteFile(file)}
                      />
                    </div>
                  );
                })}

              {memorizedMaintenanceMainDocsData.documents &&
                memorizedMaintenanceMainDocsData.documents.map((file: any, f: any) => {
                  return (
                    <div className="flex align-items-center flex-wrap" style={{ padding: "2rem 1rem" }}>
                      <div className="flex align-items-center" style={{ width: "80%" }}>
                        {file.url.split(".").pop() === "pdf" ||
                        file.url.split(".").pop() === "doc" ||
                        file.url.split(".").pop() === "docx" ||
                        file.url.split(".").pop() === "xlsx" ||
                        file.url.split(".").pop() === "xls" ? (
                          <>
                            <img
                              alt={file.name}
                              title={file.name}
                              role="presentation"
                              width={100}
                              src={"/documentIcons/" + file.url.split(".").pop() + ".png"}
                            />
                          </>
                        ) : null}
                        <span className="flex flex-column text-left ml-3">
                          {file.name}
                          <small>{new Date().toLocaleDateString()}</small>
                        </span>
                      </div>
                      <Button
                        type="button"
                        icon="pi pi-times"
                        className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                        onClick={() => handleDeleteFile(file)}
                      />
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
      <SignumGeneralDialog
        show={showScopeDialog}
        setShow={setShowScopeDialog}
        title={t("Scope Selection")}
        dialogStyle={{ width: "80vw" }}
        handleSubmit={() => {
          setShowScopeDialog(false);
          setCharLimit(false);
        }}
        onHide={() => {
          // setScopeData([]);
          // setSavedComponentsTypeId(0);
          setFiles([]);
          setCharLimit(false);
        }}
        submitButtonDisabled={!scopeData?.length && buttonDisabled}
      >
        {selectedScope.name === t("System") && (
          <SystemSelectTable
            selectedSystemData={scopeData}
            setSelectedSystemData={setScopeData}
            removeSystemScope={removeSystemScope}
            defaultWorkSpace={defaultWorkSpace}
            resourcesOwner="WorkSpace"
          />
        )}
        {selectedScope.name === t("Component") && (
          <ComponentSelectTable
            selectedComponentData={scopeData}
            setSelectedComponentData={setScopeData}
            removeLocationScope={removeLocationScope}
            resourcesOwner="WorkSpace"
            defaultWorkSpace={defaultWorkSpace}
            savedComponentsTypeId={savedComponentsTypeId}
            showScopeDialog={showScopeDialog}
          />
        )}
        {selectedScope.name === t("Location") && (
          <LocationSelectTable
            selectedLocationData={scopeData}
            setSelectedLocationData={setScopeData}
            removeLocationScope={removeLocationScope}
            defaultWorkSpace={defaultWorkSpace}
          />
        )}
      </SignumGeneralDialog>
    </>
  );
};

export default GeneralTab;
