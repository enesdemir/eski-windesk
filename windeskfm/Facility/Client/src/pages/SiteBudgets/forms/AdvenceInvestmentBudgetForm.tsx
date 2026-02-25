import { InputText } from "primereact/inputtext";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { Calendar } from "primereact/calendar";
import { useAppSelector } from "@/app/hook";
import CommonFileUpload from "@/components/FileUpload/CommonFileUpload/CommonFileUpload";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useBudgetActions } from "../hooks/useBudgetActions";
import useToast from "@/hooks/useToast";
import { useWorkSpacesNewQuery } from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import { ProgressSpinner } from "primereact/progressspinner";

type AdvenceInvestmentBudgetFormProps = {
  activeBudgetType?: any;
  dialogVisible?: boolean;
  closeDialog?: () => void;
  selectedWorkspace?: any;
  siteUid?: string;
  refetch?: () => void;
  editDia?: boolean;
  selectedItem?: any;
};

const AdvenceInvestmentBudgetForm = ({
  activeBudgetType,
  dialogVisible,
  closeDialog,
  selectedWorkspace,
  siteUid,
  refetch,
  editDia,
  selectedItem,
}: AdvenceInvestmentBudgetFormProps) => {
  const [data, setData] = useState<any>();
  const [files, setFiles] = useState<any[]>([]);
  const { toast } = useToast();

  const { t } = useTranslation(["common"]);
  const today = new Date();
  const language = useAppSelector((state) => state.language.language);
  const { submitBudget, updateBudget } = useBudgetActions();
  const [loading, setLoading] = useState<boolean>(false);
  const [buildings, setBuildings] = useState<any[]>([]);

  const schema = yup.object({
    budgetName: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    startDate: yup.string().required(t("This field is required")),
    endDate: yup.string().required(t("This field is required")),
    building: yup.string().required(t("This field is required")),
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

  useEffect(() => {
    setBuildings(
      BuildingData?.workSpaces[0]?.workSpaceEnvironments?.FacilityStructure.filter(
        (facility) => facility.type === "Building",
      ) || [],
    );
  }, [BuildingData]);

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
        revolvingBudget: selectedItem.revolvingBudget || false,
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
          name: formValues.budgetName,
          uid: selectedItem.uid,
          startDate: formValues.startDate,
          endDate: formValues.endDate,
          buildingUid: formValues.building,
          revolvingBudget: formValues.revolvingBudget,
          files,
        });
      } else {
        res = await submitBudget({
          name: formValues.budgetName,
          type: activeBudgetType.code,
          startDate: formValues.startDate,
          endDate: formValues.endDate,
          siteUid: siteUid,
          buildingUid: formValues.building,
          revolvingBudget: formValues.revolvingBudget,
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
        title={t(activeBudgetType.title)}
        show={dialogVisible}
        onHide={closeDialog}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        dialogStyle={{ width: "30vw" }}
      >
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-6 md:col-12">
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
            <p style={{ color: "red" }}>{errors.building?.message}</p>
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
          <div className="field col-12 md:col-12">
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
          <div className="field col-12 md:col-12" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <h5
              className="text-sm font-medium line-height-1"
              id="ClientComponentFormInstallationDateTitle"
              style={{ marginBottom: "0" }}
            >
              {t("Devreden Bütçe")}
            </h5>
            <Controller
              name="revolvingBudget"
              control={control}
              defaultValue={false}
              render={({ field }) => (
                <Checkbox
                  inputId="revolvingBudgetId"
                  checked={!!field.value}
                  onChange={(e) => field.onChange(!!e.checked)}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.isRevoling?.message}</p>
          </div>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default AdvenceInvestmentBudgetForm;
