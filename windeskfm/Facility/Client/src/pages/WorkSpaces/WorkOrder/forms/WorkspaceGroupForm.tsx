import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { SignumGeneralDialog } from "../../../../components/SignumComponents";

import useToast from "../../../../hooks/useToast";
import WorkspaceGroupsService from "../../../../services/workspaceGroups";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeId: string;
  editDia: boolean;
  getGroups: () => void;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  selectedGroup: any;
}

// interface Node {
//   cantDeleted: boolean;
//   children: Node[];
//   description: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   name: string;
// }

export const WorkspaceGroupForm = ({
  submitted,
  setSubmitted,
  selectedNodeId,
  editDia,
  getGroups,
  setEditDia,
  isUpdate,
  setIsUpdate,
  selectedGroup,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [loading, setLoading] = useState(false);

  const schema = yup.object({});

  const {
    register,
    handleSubmit,
    // reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  useEffect(() => {
    if (isUpdate) {
      setValue("name", selectedGroup?.name);
    }
    setIsUpdate(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUpdate, selectedGroup]);

  const onSubmit = async (data: any) => {
    if (editDia) {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
      };
      setLoading(true);
      await WorkspaceGroupsService.groupUpdate(selectedNodeId, updateNode)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Group Updated"),
            life: 3000,
          });
          setLoading(false);
          getGroups();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });

      setEditDia(false);
    }
  };

  return (
    <form>
      <SignumGeneralDialog
        title={t("Edit Group")}
        show={editDia}
        setShow={setEditDia}
        dialogStyle={{ width: "40vw" }}
        handleSubmit={() => setSubmitted(true)}
        onHide={() => {
          setEditDia(false);
        }}
        submitButtonLoading={loading}
      >
        <TabView>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid">
              <div className="field col-12 md:col-10">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Name")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("name")}
                  style={{ width: "100%" }}
                  defaultValue={data?.name || ""}
                />
                <p style={{ color: "red" }}>{errors.name?.message}</p>
              </div>
            </div>
          </TabPanel>
        </TabView>
        {/* } */}
      </SignumGeneralDialog>
    </form>
  );
};
