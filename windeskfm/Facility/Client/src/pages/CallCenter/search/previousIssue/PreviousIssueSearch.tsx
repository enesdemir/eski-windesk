import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import CustomWorkOrderTreeClassificationCheckbox from "@/components/CustomWorkOrderTreeClassificationCheckbox/CustomWorkOrderTreeClassificationCheckbox";
import { useAppSelector } from "@/app/hook";
import { SourceModule } from "@/Enums/Common/common.enum";
import "./PreviousIssueSearch.css";
import { IFilterIssue } from "@/pages/HelpDesk/interfaces";

interface Params {
  filter: IFilterIssue;
  setFilter: React.Dispatch<React.SetStateAction<IFilterIssue>>;
  handleFormClose?: () => void;
  show: boolean;
  issueTab?: boolean;
  tabLabel: string;
  sourceModule?: SourceModule;
}

export const PreviousIssueSearch = React.memo(
  ({ filter, setFilter, handleFormClose, show, issueTab = false, tabLabel, sourceModule }: Params) => {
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
    const [codeIssueRequestType, setCodeIssueRequestType] = useState<string[]>([]);
    const [selectedIssueRequestTypeKeys, setSelectedIssueRequestTypeKeys] = useState<Record<
      string,
      { checked: boolean; partialChecked: boolean }
    > | null>(null);
    const [createdAtDates, setCreatedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
    const [closedAtDates, setClosedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
    const language = useAppSelector((state) => state.language.language);
    const auth = useAppSelector((state) => state.auth);
    const sessionUser = auth.auth.id;
    const { t } = useTranslation(["common"]);
    const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
    const savedSearchKey = sourceModule + "-" + tabLabel + "-" + sessionUser;

    const mainStatusOptions = [
      { name: t("Open"), value: false },
      { name: t("Closed"), value: true },
    ];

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

      setValue("taskCode", filter.taskCode);
      setValue("status", filter.status);
      setValue("mainStatus", filter.mainStatus);
    }, [filter]);

    const handleSearchReset = async () => {
      setSelectedSpace({ id: undefined, labels: [] });
      setCodeIssueRequestType([]);
      setSelectedIssueRequestTypeKeys(null);
      setCreatedAtDates([]);
      setClosedAtDates([]);
      setSelectedSpaces([]);
      setSelectedSpaceKeys(null);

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
        closedAt: null,
        status: null,
        mainStatus: null,
        assignedGroup: null,
        searchName: "",
      });
    };

    const onSubmit = async (data: any) => {
      let filterParams: IFilterIssue = {
        taskCode: data.taskCode,
        summary: "",
        requestedSpaces: null,
        requestedSpacesMultiple: null,
        selectedSpacesKeys: null,
        requestedBy: null,
        issueRequestType: codeIssueRequestType,
        issueRequestTypeKeys: selectedIssueRequestTypeKeys,
        priority: null,
        workspace: null,
        assignedUser: null,
        taskType: null,
        createdAt: null,
        closedAt: null,
        status: data.status,
        mainStatus: data.mainStatus,
        assignedGroup: null,
        searchName: "",
      };
      setFilter(filterParams);
    };

    return (
      <>
        <SignumGeneralDialog
          show={show}
          setShow={() => {
            handleFormClose && handleFormClose();
          }}
          modal={false}
          title={t("Search") + (tabLabel ? ` (${t(tabLabel)})` : "")}
          dialogStyle={{ width: "50vw", minWidth: "30vw", minHeight: "15vw" }}
        >
          <div className="formgrid grid">
            <div className="field col-12 md:col-6" id="taskCode">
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

            {/* <div className="field col-12 md:col-6">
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
            </div> */}

            <div className="field col-12 md:col-6">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Main Status")}
              </h5>
              <Controller
                defaultValue={data?.mainStatus || ""}
                name="mainStatus"
                control={control}
                render={({ field }) => (
                  <div>
                    <Dropdown
                      value={field.value}
                      options={mainStatusOptions}
                      optionLabel="name"
                      optionValue="value"
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      style={{ width: "100%" }}
                      showClear
                      emptyMessage={t("No Data Found")}
                    />
                  </div>
                )}
              />
              <p style={{ color: "red" }}>{errors.category?.message}</p>
            </div>

            <div className="field col-12 md:col-6">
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

            {/* <div className="field col-12 md:col-6">
              <CustomTaskLocationTree
                fieldLabel={t("Location")}
                name="requestedSpacesMultiple"
                control={control}
                errors={errors}
                data={selectedSpaces}
                setSelectedSpace={setSelectedSpaces}
                className="text-sm font-medium line-height-1"
                selectedSpaceKeys={selectedSpaceKeys}
                setSelectedSpaceKeys={setSelectedSpaceKeys}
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
                type="button"
                icon="pi pi-search"
                label={t("Search2")}
                className="p-button w-10rem font-semibold"
                onClick={handleSubmit(onSubmit)}
              />
            </div>
          </div>
        </SignumGeneralDialog>
      </>
    );
  },
);
