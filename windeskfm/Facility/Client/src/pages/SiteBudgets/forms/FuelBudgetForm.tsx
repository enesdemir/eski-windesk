import { InputText } from "primereact/inputtext";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { Calendar } from "primereact/calendar";
import { useAppSelector } from "@/app/hook";
import CommonFileUpload from "@/components/FileUpload/CommonFileUpload/CommonFileUpload";
import { Dropdown } from "primereact/dropdown";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useBudgetActions } from "../hooks/useBudgetActions";
import { useWorkSpacesNewQuery } from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import { ProgressSpinner } from "primereact/progressspinner";
import useToast from "@/hooks/useToast";
import { useVirtualSpacesQuery } from "@/graphql/queries/site/spacesByWsId.queries.general.hooks";
import { groupBy } from "lodash";
import { MultiSelect } from "primereact/multiselect";

type FuelBudgetFormProps = {
  activeBudgetType?: any;
  dialogVisible?: boolean;
  closeDialog?: () => void;
  selectedWorkspace?: any;
  siteUid?: string;
  refetch?: () => void;
  editDia?: boolean;
  selectedItem?: any;
};

const FuelBudgetForm = ({
  activeBudgetType,
  dialogVisible,
  closeDialog,
  selectedWorkspace,
  siteUid,
  refetch,
  editDia,
  selectedItem,
}: FuelBudgetFormProps) => {
  const [data, setData] = useState<any>();
  const [files, setFiles] = useState<any[]>([]);
  const { toast } = useToast();
  const { submitBudget, updateBudget } = useBudgetActions();

  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const [buildings, setBuildings] = useState<any[]>([]);
  const [spaceCategories, setSpaceCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const schema = yup.object({
    budgetName: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    startDate: yup.string().required(t("This field is required")),
    endDate: yup.string().required(t("This field is required")),
    building: yup.string().required(t("This field is required")),
    category: yup.array().min(1, t("This field is required")).of(yup.string()),
  });

  const {
    register,
    handleSubmit,
    // watch,
    reset,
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
  const {
    data: spaceData,
    loading: spaceLoading,
    error: spaceError,
    refetch: spaceRefetch,
  } = useVirtualSpacesQuery({
    variables: {
      where: {
        Site: { uid: siteUid },
        NOT: {
          category: null,
        },
      },
    },
  });

  const getSpaceCategories = () => {
    const categories = groupBy(spaceData?.virtualSpaces || [], "category");
    const tempSpaceCategories: any[] = [];
    Object.entries(categories).forEach(([category]) => {
      tempSpaceCategories.push({ name: category, code: category });
    });
    setSpaceCategories(tempSpaceCategories);
  };

  useEffect(() => {
    getSpaceCategories();
  }, [spaceData]);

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
    console.log("selectedItem", selectedItem);
    if (editDia && selectedItem) {
      reset({
        budgetName: selectedItem.name || "",
        startDate: selectedItem.startDate ? new Date(selectedItem.startDate) : null,
        endDate: selectedItem.endDate ? new Date(selectedItem.endDate) : null,
        building: selectedItem.buildingUid || "",
        coalBurningStartDate: selectedItem.coalBurningStartDate ? new Date(selectedItem.coalBurningStartDate) : null,
        coalBurningEndDate: selectedItem.coalBurningEndDate ? new Date(selectedItem.coalBurningEndDate) : null,
        category: (selectedItem.excludedResidentialGroups || []).filter((c: any) =>
          spaceCategories.some((sc) => sc.code === c),
        ),
        totalFailureCost: selectedItem.totalBreakdownRepairCost || 0,
      });
    }
    if (editDia && selectedItem?.Document.length > 0) {
      setFileData();
    }
  }, [editDia, selectedItem, reset, spaceCategories]);

  const onSubmit = async (formValues: any) => {
    setLoading(true);
    try {
      let res;

      if (editDia && selectedItem) {
        res = await updateBudget({
          name: formValues.budgetName,
          uid: selectedItem.uid,
          startDate: formValues.startDate,
          endDate: formValues.endDate,
          buildingUid: formValues.building,
          excludedResidentialGroups: formValues.category ? formValues.category : [],
          coalBurningEndDate: formValues.coalBurningEndDate,
          coalBurningStartDate: formValues.coalBurningStartDate,
          totalBreakdownRepairCost: formValues.totalFailureCost ? Number(formValues.totalFailureCost) : 0,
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
          excludedResidentialGroups: formValues.category ? formValues.category : [],
          coalBurningEndDate: formValues.coalBurningEndDate,
          coalBurningStartDate: formValues.coalBurningStartDate,
          totalBreakdownRepairCost: formValues.totalFailureCost ? Number(formValues.totalFailureCost) : 0,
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
    <div className="pt-3">
      <form id="ClientComponentForm">
        <SignumGeneralDialog
          title={t(activeBudgetType.name)}
          show={dialogVisible}
          onHide={closeDialog}
          handleSubmit={() => {
            handleSubmit(onSubmit)();
          }}
          dialogStyle={{ width: "60vw" }}
        >
          <div className="formgrid grid" id="ClientComponentFormGrid">
            <div className="field col-6 md:col-6">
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
            <div className="field col-6 md:col-6">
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
            <div className="field col-6 md:col-6" id="ClientComponentFormInstallationDateBox">
              <h5
                className="text-sm font-medium line-height-1"
                style={{ marginBottom: "0.5em" }}
                id="ClientComponentFormInstallationDateTitle"
              >
                {t("Kömür Yakma Başlangıç Tarihi")}
              </h5>
              <Controller
                name="coalBurningStartDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    dateFormat="dd/mm/yy"
                    inputClassName="integrated-input required"
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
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
                {t("Kömür Yakma Bitiş Tarihi")}
              </h5>
              <Controller
                name="coalBurningEndDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    dateFormat="dd/mm/yy"
                    inputClassName="integrated-input required"
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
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
            <div className="field col-6 md:col-6">
              <h5
                className="text-sm font-medium line-height-1"
                style={{ marginBottom: "0.5em" }}
                id="ClientComponentFormFirstNameTitle"
              >
                {t("Gidere Katılmayan Mesken Grupları")}
              </h5>

              <Controller
                name="category"
                control={control}
                defaultValue={Array.isArray(data?.category) ? data.category : data?.category ? [data.category] : []}
                render={({ field }) => (
                  <MultiSelect
                    value={field.value}
                    options={spaceCategories || []}
                    optionLabel="name"
                    optionValue="code"
                    onChange={(e) => field.onChange(e.value)}
                    placeholder={t("Select")}
                    className="required"
                    style={{ width: "100%" }}
                    display="chip"
                    filter
                  />
                )}
              />

              <p style={{ color: "red" }}>{errors.category?.message}</p>
            </div>
            <div className="field col-6 md:col-6">
              <h5
                className="text-sm font-medium line-height-1"
                style={{ marginBottom: "0.5em" }}
                id="ClientComponentFormFirstNameTitle"
              >
                {t("Toplam Arıza-Onarım Maliyeti")}
              </h5>
              <InputText
                className="required p-inputtext-sm"
                autoComplete="off"
                {...register("totalFailureCost")}
                style={{ width: "100%" }}
              />
              <p style={{ color: "red" }}>{errors.budgetName?.message}</p>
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
    </div>
  );
};

export default FuelBudgetForm;
