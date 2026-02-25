import { InputText } from "primereact/inputtext";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, set, useForm } from "react-hook-form";
import { Calendar } from "primereact/calendar";
import { useAppSelector } from "@/app/hook";
import CommonFileUpload from "@/components/FileUpload/CommonFileUpload/CommonFileUpload";
import { Dropdown } from "primereact/dropdown";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useBudgetActions } from "../hooks/useBudgetActions";
import { useWorkSpacesNewQuery } from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import { ProgressSpinner } from "primereact/progressspinner";
import useToast from "@/hooks/useToast";

type OtherBudgetFormProps = {
  activeBudgetType?: any;
  dialogVisible?: boolean;
  closeDialog?: () => void;
  selectedWorkspace?: any;
  siteUid?: string;
  refetch?: () => void;
  editDia?: boolean;
  selectedItem?: any;
};
const OtherBudgetForm = ({
  activeBudgetType,
  dialogVisible,
  closeDialog,
  selectedWorkspace,
  siteUid,
  refetch,
  editDia,
  selectedItem,
}: OtherBudgetFormProps) => {
  const [data, setData] = useState<any>();
  const [files, setFiles] = useState<any[]>([]);
  const [buildings, setBuildings] = useState<any[]>([]);
  const { toast } = useToast();
  const { submitBudget, updateBudget } = useBudgetActions();

  const [loading, setLoading] = useState<boolean>(false);

  const { t } = useTranslation(["common"]);
  const today = new Date();
  const language = useAppSelector((state) => state.language.language);

  const schema = yup.object({
    budgetName: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    startDate: yup.string().required(t("This field is required")),
    endDate: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    // watch,
    reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });
  const {
    data: BuildingData,
    loading: buildingLoading,
    error,
    refetch: buildingDataRefetch,
  } = useWorkSpacesNewQuery({
    variables: {
      where: {
        id: selectedWorkspace?.id,
      },
    },
  });

  const workspaceCategory = [
    { name: t("Site"), code: "HEALTHCARE_FACILITY" },
    { name: t("Campus"), code: "CAMPUS" },
    { name: t("WorkPlace"), code: "WORKPLACE" },
    { name: t("Residantal Site"), code: "RESIDANTAL_SITE" },
  ];
  useEffect(() => {
    setBuildings(
      BuildingData?.workSpaces[0]?.workSpaceEnvironments?.FacilityStructure.filter(
        (facility) => facility.type === "Building",
      ) || [],
    );
  }, [BuildingData]);

  const transformToTreeNodes = (node: any): any => {
    let children = (node.children || []).map((child: any) => {
      if (typeof child.leaf === "undefined") {
        child.leaf = false;
      }
      return transformToTreeNodes(child);
    });
    const isLeaf = typeof node.leaf === "undefined" ? false : node.leaf;
    return {
      key: node.key,
      data: node,
      leaf: isLeaf,
      children,
    };
  };
  const setFileData = async () => {
    setLoading(true);
    const files: File[] = await Promise.all(
      selectedItem?.Document.map(async (doc: any) => {
        const response = await fetch(doc.url);
        const blob = await response.blob();
        return new File([blob], doc.name);
      }) || [],
    );
    setLoading(false);

    setFiles(files);
  };

  useEffect(() => {
    if (editDia && selectedItem) {
      reset({
        budgetName: selectedItem.name || "",
        startDate: selectedItem.startDate ? new Date(selectedItem.startDate) : null,
        endDate: selectedItem.endDate ? new Date(selectedItem.endDate) : null,
        building: selectedItem.buildingUid || "",
        category: selectedItem.accrualType || "",
      });
    }
    if (editDia && selectedItem?.Document.length > 0) {
      setFileData();
    }
  }, [editDia, selectedItem, reset]);

  const onSubmit = async (formValues: any) => {
    try {
      setLoading(true);
      let res;

      if (editDia && selectedItem) {
        res = await updateBudget({
          uid: selectedItem.uid,
          accrualType: formValues.category,
          buildingUid: formValues.building,
          name: formValues.budgetName,
          startDate: formValues.startDate,
          endDate: formValues.endDate,
          files,
        });
      } else {
        res = await submitBudget({
          accrualType: formValues.category,
          buildingUid: formValues.building,
          name: formValues.budgetName,
          type: activeBudgetType.code,
          startDate: formValues.startDate,
          endDate: formValues.endDate,
          siteUid: siteUid,
          files,
        });
      }
      if (res) {
        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Budget created successfully"),
          life: 3000,
        });
        reset();
        closeDialog && closeDialog();
        refetch && refetch();
      }
    } catch (err) {
      console.error("Error creating budget:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={t(activeBudgetType.name)}
        show={dialogVisible}
        onHide={closeDialog}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        dialogStyle={{ width: "30vw" }}
      >
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-12 md:col-12">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormFirstNameTitle"
            >
              {t("Budget Name")}
            </h5>
            <InputText
              className="required p-inputtext-sm"
              autoComplete="off"
              {...register("budgetName")}
              style={{ width: "100%" }}
            />
            <p style={{ color: "red" }}>{errors.budgetName?.message}</p>
          </div>
          <div className="field col-12 md:col-12">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormFirstNameTitle"
            >
              {t("Island / Plot")}
            </h5>
            <Controller
              defaultValue={data?.building || ""}
              name="building"
              control={control}
              render={({ field }) => (
                <div>
                  <Dropdown
                    value={field.value}
                    className="required"
                    options={buildings}
                    optionLabel="name"
                    optionValue="key"
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    placeholder={t("Select")}
                    style={{ width: "100%" }}
                    showClear
                    emptyMessage={t("No Data Found")}
                  />
                </div>
              )}
            />
            <p style={{ color: "red" }}>{errors.category?.message}</p>
          </div>
          <div className="field col-12 md:col-12">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormFirstNameTitle"
            >
              {t("Accrual Type")}
            </h5>
            <Controller
              defaultValue={data?.category || ""}
              name="category"
              control={control}
              render={({ field }) => (
                <div>
                  <Dropdown
                    value={field.value}
                    className="required"
                    options={workspaceCategory}
                    optionLabel="name"
                    optionValue="code"
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    placeholder={t("Select")}
                    style={{ width: "100%" }}
                    showClear
                    emptyMessage={t("No Data Found")}
                  />
                </div>
              )}
            />
            <p style={{ color: "red" }}>{errors.category?.message}</p>
          </div>

          <div className="field col-6 md:col-6" id="ClientComponentFormInstallationDateBox">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormInstallationDateTitle"
            >
              {t("Start Date")}
            </h5>
            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <Calendar
                  dateFormat="dd/mm/yy"
                  inputClassName="integrated-input required"
                  value={field.value}
                  showIcon
                  style={{ width: "100%" }}
                  // minDate={today}
                  showTime={false}
                  showButtonBar
                  locale={language}
                  hideOnDateTimeSelect={true}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                />
              )}
            />
            <p style={{ color: "red" }} id="ClientComponentFormInstallationDateErrorMsg">
              {errors.startDate?.message}
            </p>
          </div>
          <div className="field col-6 md:col-6" id="ClientComponentFormInstallationDateBox">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormInstallationDateTitle"
            >
              {t("End Date")}
            </h5>
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <Calendar
                  dateFormat="dd/mm/yy"
                  inputClassName="integrated-input required"
                  value={field.value}
                  showIcon
                  style={{ width: "100%" }}
                  // minDate={today}
                  showTime={false}
                  showButtonBar
                  locale={language}
                  hideOnDateTimeSelect={true}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                />
              )}
            />
            <p style={{ color: "red" }} id="ClientComponentFormInstallationDateErrorMsg">
              {errors.endDate?.message}
            </p>
          </div>

          <div className="field col-12 md:col-12 text-center">
            {loading ? (
              <ProgressSpinner />
            ) : (
              <CommonFileUpload
                files={files}
                setFiles={setFiles}
                // title={`${config.title} Documents`}
                // maxFileSize={config.maxFileSize || 10000000}
                // acceptedTypes={config.acceptedFileTypes || "/*"}
                // type={config.documentType}
                // description={config.description || "Document"}
                // uploadEndpoint={config.uploadEndpoint}
                // disabled={isUploading}
                // editMode={isEditMode}
                // existingDocuments={editingData?.Document || []}
              />
            )}
          </div>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default OtherBudgetForm;
