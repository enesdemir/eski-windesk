import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../../../app/hook";
import useToast from "../../../../../hooks/useToast";
import { Node } from "../../../../../interfaces/node";
import WorkSpaceService from "../../../../../services/workspace";

interface Params {
  control: any;
  register: any;
  setValue?: any;
  errors: any;
  data: any;
  setSelectedNodeParams: any;
}

const ActionCreateTaskForm = ({ control, register, setValue, errors, data, setSelectedNodeParams }: Params) => {
  const [workSpaces, setWorkSpaces] = useState<Node[]>([]);
  const [expandedKeys, setExpandedKeys] = useState({});
  const [selectedTaskLocationKey, setSelectedTaskLocationKey] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name;
      if (i.labels.includes("Folder")) {
        i.icon = "pi pi-fw pi-folder";
      }
      if (i.labels.includes("Project")) {
        i.icon = "pi pi-fw pi-file";
      }
      if (i.labels.includes("Task")) {
        i.icon = "pi pi-fw pi-cog";
      }
      // Daha önce action girilmişse seçim yapamayacak
      if (data !== undefined) {
        i.selectable = false;
      }
    }
  };

  const getWorkSpaces = () => {
    let params = {};
    WorkSpaceService.findAllWorkSpacesByLazy(params).then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.children || []));
      fixNodes(temp);
      setWorkSpaces(temp);
    });
  };

  const loadOnExpand = (event: any) => {
    if (!event.node.children) {
      let nodeParameters: any = {};
      nodeParameters = {
        id: event.node.id,
        labels: event.node.labels,
      };

      setLoading(true);
      let iconName = event.node.icon;
      event.node.icon = "pi pi-spin pi-spinner";
      setWorkSpaces([...workSpaces]);

      WorkSpaceService.findAllWorkSpacesByLazy(nodeParameters)
        .then((res) => {
          event.node.children = res.data.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
            label: child.name,
            selectable: data !== undefined ? false : true,
            icon:
              (child.labels.includes("Folder") && "pi pi-fw pi-folder") ||
              (child.labels.includes("Project") && "pi pi-fw pi-file") ||
              (child.labels.includes("Task") && "pi pi-fw pi-cog"),
          }));
          delete event.node.icon;
          setLoading(false);
          event.node.icon = iconName;
          setWorkSpaces([...workSpaces]);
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

  useEffect(() => {
    getWorkSpaces();
  }, []);

  useEffect(() => {
    if (data !== undefined) {
      let params: any = {};
      params = {
        id: data.taskLocation.identifier,
        nodeLabels: data.taskLocation.label,
      };
      WorkSpaceService.findAllWorkSpacesByLazyPathById(params).then((res) => {
        let temp = JSON.parse(JSON.stringify(res.data.children || []));
        fixNodes(temp);
        setWorkSpaces(temp);
        setExpandedKeys(res.data.selectedPath);
        setSelectedTaskLocationKey(res.data.selectedKey);
      });
    }
  }, [data]);

  useEffect(() => {
    console.log(selectedTaskLocationKey);

    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "taskLocation") {
          setValue(key, selectedTaskLocationKey);
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data, selectedTaskLocationKey]);

  return (
    <>
      <div className="field col-12">
        <h5 className="required" style={{ marginBottom: "0.5em" }}>
          {t("Task Location")}
        </h5>
        <Controller
          defaultValue={data?.taskParams || ""}
          name="taskLocation"
          control={control}
          render={({ field }) => (
            <TreeSelect
              value={field.value}
              options={workSpaces}
              onNodeExpand={loadOnExpand}
              expandedKeys={expandedKeys}
              onToggle={(e) => {
                setExpandedKeys(e.value);
              }}
              onNodeSelect={(e: any) => {
                setSelectedNodeParams({
                  identifier: e.node.id.toString(),
                  label: e.node.labels,
                });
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
        <p style={{ color: "red" }}>{errors.taskLocation?.message}</p>
      </div>
    </>
  );
};

export default ActionCreateTaskForm;
