import { InputText } from "primereact/inputtext";
import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "../../hooks/useToast";
import { Node } from "../../interfaces/node";
import FacilityStructureLazyService from "../../services/facilitystructurelazy";
import JointSpaceService from "../../services/jointSpace";
import JointSpaceLazyService from "../../services/jointSpaces";

interface Params {
  fieldLabel?: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data?: any;
  className?: string;
  setSelectedSpace?: any;
  setSelectedStructureLabel?: any;
  disabled?: boolean;
  toggle?: boolean;
  required?: string;
  source?: string;
  setSelectedLocationLabel?: any;
  onlySpace?: boolean;
}

const CustomLocation = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  setSelectedSpace,
  setSelectedStructureLabel,
  disabled,
  toggle,
  required,
  source,
  setSelectedLocationLabel,
  onlySpace,
}: Params) => {
  const [spaces, setSpaces] = useState<Node[]>([]);
  const [expandedKeys, setExpandedKeys] = useState({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    setExpandedKeys({});
  }, [toggle]);

  const fixNodesSpaces = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodesSpaces(i.children);
      i.label = i.name;
      if (onlySpace === true) {
        i.selectable = i.nodeType === "Space";
      }
    }
  };

  const fixNodesSearch = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      if (i["labels"][0] === "Space") {
        i.label = i["architecturalCode"] + " / " + i["name"];
      } else {
        i.label = i.name;
      }
      fixNodesSearch(i.children);
      if (i.children.length > 0) {
        setExpandedKeys((prev) => ({ ...prev, [i.key]: true }));
      }
      if (onlySpace === true) {
        i.selectable = i.nodeType === "Space";
      }
    }
  };

  useEffect(() => {
    if (data !== undefined) {
      if (data.length > 0) {
        FacilityStructureLazyService.loadStructurePathWithJointSpacesById(data[0].id, "JointSpace", data[0].label).then(
          (res) => {
            let temp = JSON.parse(JSON.stringify([res.data] || []));
            fixNodesSpaces(temp);
            setSpaces(temp);
            setExpandedKeys(res.data.selectedPath);
          },
        );
      } else if (data.id) {
        FacilityStructureLazyService.loadStructurePathWithJointSpacesById(data.id, "JointSpace", data.label).then(
          (res) => {
            let temp = JSON.parse(JSON.stringify([res.data] || []));
            fixNodesSpaces(temp);
            setSpaces(temp);
            setExpandedKeys(res.data.selectedPath);
          },
        );
      }
    }
  }, [data]);

  const getSpaces = () => {
    FacilityStructureLazyService.findAll().then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.children || []));
      fixNodesSpaces(temp);
      setSpaces(temp);
    });
  };

  useEffect(() => {
    getSpaces();
  }, []);
  const loadOnExpand = (event: any) => {
    if (!event.node.children || event?.node?.children?.length === 0) {
      let nodeParameters: any = {};
      nodeParameters = {
        key: event.node.key,
        leafType: "Space",
        rootLabels: [event.node.nodeType],
        childrenLabels: [],
      };

      event.node.icon = "pi pi-spin pi-spinner";
      setSpaces([...spaces]);

      JointSpaceLazyService.findByKeyAndLeaf(nodeParameters)
        .then((res) => {
          event.node.children = res.data.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
            label: child.nodeType === "Space" ? child.architecturalCode + " / " + child.name : child.name,
            selectable: child.nodeType === "Space" ? true : false,
          }));

          delete event.node.icon;
          setSpaces([...spaces]);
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

  const handleKeyDownSearch = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      JointSpaceService.lazyLoadSearch(_searchKey)
        .then((response) => {
          fixNodesSearch(response.data.children);
          setSpaces(response.data.children);

          _searchKey = "";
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

  const handleChangeSearch = (e: any) => {
    if (e.target.value === "") {
      getSpaces();
      setExpandedKeys({});
    }
  };

  const filterTemplate = (event: any, options: any) => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText
          style={{ width: "100%" }}
          onKeyDown={handleKeyDownSearch}
          onChange={handleChangeSearch}
          placeholder={t("Search")}
        />
      </span>
    );
  };

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {fieldLabel ? t(fieldLabel) : null}
      </h5>
      <Controller
        defaultValue={+data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <TreeSelect
            disabled={disabled}
            value={field.value}
            className={required}
            options={spaces}
            onNodeExpand={loadOnExpand}
            expandedKeys={expandedKeys}
            onToggle={(e) => {
              setExpandedKeys(e.value);
            }}
            onNodeSelect={(e: any) => {
              setSelectedSpace(e.node.id.toString());
              setSelectedLocationLabel && setSelectedLocationLabel(e.node.name);
              if (setSelectedStructureLabel !== undefined) {
                setSelectedStructureLabel(e.node.labels);
              }
            }}
            onChange={(e: any) => {
              field.onChange(e.value);
            }}
            filter
            filterTemplate={filterTemplate}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomLocation;
