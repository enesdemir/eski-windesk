import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import moment from "moment-timezone";

import { useAppSelector } from "../../../app/hook";
import useToast from "../../../hooks/useToast";
import AdminService from "../../../services/admin";
import WorkSpaceService from "../../../services/workspace";
import CustomGeneralWorkflow from "./CustomGeneralWorkflow/CustomGeneralWorkflow";

interface Params {
  setWorkSpaceAddFormDia: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  workspacesRefetch: any;
}

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  realm: string;
  tag: string[];
  formTypeId?: string;
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
  email?: string;
}

const WorkSpaceAddForm = ({ setWorkSpaceAddFormDia, loading, setLoading, workspacesRefetch }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [visibleDia, setVisibleDia] = useState(true);
  const [data, setData] = useState<any>();
  const [selectedWorkflows, setSelectedWorkflows] = useState<Node[]>([]);
  const auth = useAppSelector((state) => state.auth);
  const [userId, setUserId] = useState(auth.auth.id);

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    category: yup.string().required(t("This field is required")),
    timezone: yup.string().required(t("This field is required")),
  });

  const workspaceCategory = [
    { name: t("Help Desk"), code: "HELP_DESK" },
    { name: t("Maintenance"), code: "MAINTENANCE" },
    { name: t("Support"), code: "SUPPORT" },
    { name: t("End User"), code: "END_USER" },
  ];

  const {
    register,
    handleSubmit,
    // watch,
    // reset,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const timeZoneDatas = moment.tz.names();

  const onSubmit = async (data: any) => {
    let newNode: any = {};

    newNode = {
      name: data?.name,
      nodeType: "ProjectType0",
      category: data?.category,
      workflows: selectedWorkflows,
      tag: data?.tag,
      timezone: data?.timezone,
    };

    // console.log(newNode, "new node");

    setLoading(true);
    await WorkSpaceService.createWorkSpace(newNode)
      .then(async (res) => {
        let params = {
          userIdArray: [
            {
              id: userId,
            },
          ],
        };
        await WorkSpaceService.addUserToWorkSpace(res.data.id, params as any)
          .then((res) => {
            workspacesRefetch();
            setLoading(false);
          })
          .catch((err) => {
            toast.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });

        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Work Space Created"),
          life: 3000,
        });

        setLoading(false);
      })
      .catch((err) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
      });
    setWorkSpaceAddFormDia(false);
  };

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setWorkSpaceAddFormDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={handleSubmit(onSubmit)}
          autoFocus
          type="submit"
          loading={loading}
        />
      </div>
    );
  };

  return (
    <form>
      <Dialog
        header={t("Add Item")}
        visible={visibleDia}
        style={{ width: "30vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          setWorkSpaceAddFormDia(false);
        }}
      >
        <TabView>
          <TabPanel header={t("General")}>
            <div className="field">
              <div className="field">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>
                  {t("Category")}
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
                        placeholder={t("Select Category")}
                        style={{ width: "100%" }}
                        showClear
                        emptyMessage={t("No Data Found")}
                      />
                    </div>
                  )}
                />
                <p style={{ color: "red" }}>{errors.category?.message}</p>
              </div>

              <div className="field">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>
                  {t("Name")}
                </h5>
                <InputText
                  className="required"
                  autoComplete="off"
                  {...register("name")}
                  style={{ width: "100%" }}
                  defaultValue={data?.name || ""}
                />
                <p style={{ color: "red" }}>{errors.name?.message}</p>
              </div>

              <div className="field">
                <CustomGeneralWorkflow
                  fieldLabel={t("Workflows")}
                  name="workflows"
                  placeholder={t("Select Workflow")}
                  control={control}
                  errors={errors}
                  data={data?.workflows}
                  isDisabled={false}
                  selectedWorkflows={selectedWorkflows}
                  setSelectedWorkflows={setSelectedWorkflows}
                />
              </div>

              <div className="field structureChips">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Tag")}</h5>
                <Controller
                  defaultValue={data?.tag || []}
                  name="tag"
                  control={control}
                  render={({ field }) => (
                    <Chips
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      style={{ width: "100%" }}
                      placeholder={t("Press Enter to add tag")}
                    />
                  )}
                />
                {/* <p style={{ color: "red" }}>{errors.tag?.message}</p> */}
              </div>
            </div>

            <div className="field">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Time Zone")}
              </h5>
              <Controller
                defaultValue={data?.timezone || ""}
                name="timezone"
                control={control}
                render={({ field }) => (
                  <div>
                    <Dropdown
                      value={field.value}
                      className="required"
                      options={timeZoneDatas}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      placeholder={t("Select Timezone")}
                      style={{ width: "100%" }}
                      showClear
                      emptyMessage={t("No Data Found")}
                    />
                  </div>
                )}
              />
              <p style={{ color: "red" }}>{errors.timezone?.message}</p>
            </div>
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default WorkSpaceAddForm;
