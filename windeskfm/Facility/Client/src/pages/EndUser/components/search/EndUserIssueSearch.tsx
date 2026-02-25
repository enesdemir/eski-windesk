import { InputText } from "primereact/inputtext";
import { confirmDialog } from "primereact/confirmdialog";
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import FacilityStructureService from "@/services/facilitystructure";
import useToast from "@/hooks/useToast";
import { v4 as uuidv4 } from "uuid";
import CustomTaskLocation from "@/pages/WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import { IFilterIssue } from "@/pages/HelpDesk/interfaces";
import { Calendar } from "primereact/calendar";
import { useAppSelector } from "@/app/hook";
import "./EndUserIssueSearch.css";

const getExistingSearches = () => {
  const existingSearchesStr = localStorage.getItem("woSearches");
  const existingSearches = existingSearchesStr ? JSON.parse(existingSearchesStr) : [];
  return existingSearches;
};

interface Params {
  filter: IFilterIssue;
  setFilter: React.Dispatch<React.SetStateAction<IFilterIssue>>;
  handleFormClose?: () => void;
  show: boolean;
  tabName: string;
  issueTab?: boolean;
}

export const EndUserIssueSearch = React.memo(
  ({ filter, setFilter, handleFormClose, show, tabName, issueTab = false }: Params) => {
    const { toast } = useToast();
    const [data, setData] = useState<any>();
    const [selectedSpace, setSelectedSpace] = useState<{ id: string | undefined | null; labels: string[] }>({
      id: undefined,
      labels: [],
    });
    const [selectedSearch, setSelectedSearch] = useState<IFilterIssue>();
    const { t } = useTranslation(["common"]);
    const language = useAppSelector((state) => state.language.language);
    const [createdAtDates, setCreatedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);
    const [closedAtDates, setClosedAtDates] = useState<(string | Date | Date[] | null | undefined)[]>([]);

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

      setValue("taskCode", filter.taskCode);
      setValue("summary", filter.summary);
      setValue("requestedBy", filter.requestedBy);
      setValue("priority", filter.priority);
      setValue("workspace", filter.workspace);
      setValue("requestedSpaces", filter.requestedSpaces);
      setValue("assignedUser", filter.assignedUser);
      setValue("taskType", filter.taskType);
      setValue("searchName", filter.searchName);
    }, [filter, selectedSearch]);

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

      setFilter({
        taskCode: "",
        summary: "",
        requestedSpaces: null,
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
        tabType: "",
        searchName: "",
      });
      setValue("savedSearches", null);
      setSelectedSearch(undefined);
      reset();
    };

    const onSubmit = async (data: any) => {
      let filterParams: IFilterIssue = {
        taskCode: data.taskCode,
        summary: data.summary,
        requestedSpaces: selectedSpace.id,
        requestedBy: data.requestedBy,
        issueRequestType: [],
        issueRequestTypeKeys: {},
        priority: data.priority,
        workspace: data.workspace,
        assignedUser: data.assignedUser,
        taskType: data.taskType,
        createdAt: data.createdAt,
        closedAt: data.closedAt,
        status: data.status,
        tabType: tabName,
        searchName: data.searchName,
        key: uuidv4(),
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

    return (
      <>
        <SignumGeneralDialog
          show={show}
          setShow={() => {
            handleFormClose && handleFormClose();
          }}
          modal={false}
          title={t("Search")}
          dialogStyle={{ width: "20vw", minWidth: "30vw", minHeight: "15vw" }}
          handleSearch={handleSubmit(onSubmit)}
          handleResetFilter={handleSearchReset}
        >
          <div className="formgrid grid">
            <div className="field col-12 md:col-12" id="taskCode">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Issue No")}
              </h5>
              <InputText
                autoComplete="off"
                {...register("taskCode")}
                style={{ width: "100%" }}
                defaultValue={data?.taskCode || ""}
              />
              <p style={{ color: "red" }}>{errors.taskCode?.message}</p>
            </div>
            <div className="field col-12 md:col-12" id="summaryID">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Subject")}
              </h5>
              <InputText
                autoComplete="off"
                {...register("summary")}
                style={{ width: "100%" }}
                defaultValue={data?.summary || ""}
              />
              <p style={{ color: "red" }}>{errors.summary?.message}</p>
            </div>

            <div className="field col-12 md:col-12">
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

            <div className="field col-12 md:col-6">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Created On")}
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

            <div className="field col-12 md:col-6">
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
            </div>
          </div>
        </SignumGeneralDialog>
      </>
    );
  },
);
