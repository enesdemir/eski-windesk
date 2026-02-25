import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Toolbar } from "primereact/toolbar";
import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";

import useToast from "../../../../../hooks/useToast";
import FormTreeService from "../../../../../services/formTree";
import TaskService from "../../../../../services/tasks";

interface Params {
  selectedNodeId: string;
  selectedNodeKey: string;
  showAddForm: boolean;
  setShowAddForm: React.Dispatch<React.SetStateAction<boolean>>;
  getTaskTree: () => void;
  rollBack: any;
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
  hasPlan?: boolean;
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
  code?: string;
  nodeType?: string;
  _type?: string;
  selectable?: boolean;
}

const AddForm = ({ selectedNodeId, selectedNodeKey, showAddForm, setShowAddForm, getTaskTree, rollBack }: Params) => {
  const [formList, setFormList] = useState<Node[]>([]);
  const [formCode, setFormCode] = useState<string>("");
  const [data, setData] = useState<any>();
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const schema = yup.object({
    form: yup.string().required(t("This field is required")),
  });

  const {
    // register,
    handleSubmit,
    // watch,
    // setValue,
    formState: { errors, isDirty },
    control,
    // reset
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name;
      if (i._type === "Type") {
        i.icon = "pi pi-fw pi-book";
        // i.className = "formTreeType";
        i.selectable = true;
      } else {
        i.selectable = false;
      }
    }
  };

  const getForms = () => {
    let label = ["Tasks"];

    FormTreeService.findFormsByLabel(label)
      .then((response) => {
        let nodes = response.data.root.children;
        fixNodes(nodes);
        setFormList(nodes);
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

  useEffect(() => {
    getForms();
  }, []);

  const onSubmit = (data: any) => {
    let newNode: any = {};

    newNode = {
      label: ["Task"],
      identifier: selectedNodeId.toString(),
      labelCodeDto: {
        label: ["Tasks"],
        code: formCode,
      },
    };

    console.log(newNode);

    TaskService.addFormToTask(newNode)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Form added"),
          life: 3000,
        });
        rollBack(selectedNodeId, selectedNodeKey);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        rollBack(selectedNodeId, selectedNodeKey);
      });

    setShowAddForm(false);
  };

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setShowAddForm(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Add")} icon="pi pi-check" onClick={() => handleSubmit(onSubmit)()} autoFocus />
      </div>
    );
  };

  const createNewForm = (
    <React.Fragment>
      <Button
        label={t("Create New Form Template")}
        icon="pi pi-plus"
        onClick={() => {
          // navigate({
          //   pathname: `/formtree`,
          // });
          window.open("/formtree", "_blank");
          setShowAddForm(false);
        }}
        className="p-button-text"
      />
    </React.Fragment>
  );

  return (
    <div className="container">
      <Dialog
        header={t("Add Form")}
        visible={showAddForm}
        position="top"
        modal={false}
        style={{ width: "30vw" }}
        onHide={() => {
          setShowAddForm(false);
        }}
        resizable
        footer={renderFooterAdd()}
        blockScroll={true}
      >
        <Toolbar right={createNewForm} />
        <form>
          <div className="field col-12">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Form")}
            </h5>
            <Controller
              defaultValue={data?.form || ""}
              name="form"
              control={control}
              render={({ field }) => (
                <TreeSelect
                  value={field.value}
                  options={formList}
                  onNodeSelect={(e: any) => {
                    setFormCode(e.node.code);
                  }}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  filter
                  placeholder=""
                  style={{ width: "100%" }}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.form?.message}</p>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default AddForm;
