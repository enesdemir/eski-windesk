import { InputText } from "primereact/inputtext";
import { TreeSelect } from "primereact/treeselect";
import { useCallback, useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "@/hooks/useToast";
import { Node } from "@/interfaces/node";
import FacilityStructureLazyService from "@/services/facilitystructurelazy";
import JointSpaceService from "@/services/jointSpace";
import JointSpaceLazyService from "@/services/jointSpaces";
import useGetSpacesById from "@/hooks/useGetSpaces";

interface Params {
  fieldLabel?: string;
  name: string;
  control: any;
  errors: any;
  data: any;
  className?: string;
  setSelectedSpace?: any;
  disabled?: boolean;
  required?: string;
  placeholder?: string;
  isEdit?: boolean;
  selectedSpaceKeys: any;
  setSelectedSpaceKeys: any;
}

const CustomTaskLocationTree = ({
  fieldLabel,
  name,
  control,
  errors,
  data,
  className,
  setSelectedSpace,
  disabled,
  required,
  placeholder,
  isEdit,
  selectedSpaceKeys,
  setSelectedSpaceKeys,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [spaces, setSpaces] = useState<Node[]>([]);
  const [expandedKeys, setExpandedKeys] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedPath, setSelectedPath] = useState("");
  const [searchValue, setSearchValue] = useState("");

  const { data: locationData, loading: locationLoading } = useGetSpacesById(data?.id);

  const mergeTrees = (existingNodes: Node[], newNodes: Node[]): Node[] => {
    const existingNodeMap = new Map<string, Node>();
    existingNodes.forEach((node) => existingNodeMap.set(node.key, node));

    const mergedNodes: Node[] = [...existingNodes];

    newNodes.forEach((newNode) => {
      const existingNode = existingNodeMap.get(newNode.key);

      if (existingNode) {
        const existingNodeIndex = mergedNodes.findIndex((n) => n.key === newNode.key);
        if (existingNodeIndex !== -1) {
          const existingChildren = existingNode.children || [];
          const newChildren = newNode.children || [];

          const mergedChildren = mergeTrees(existingChildren, newChildren);

          mergedNodes[existingNodeIndex] = {
            ...existingNode,
            children: mergedChildren.length > 0 ? mergedChildren : [],
          };

          existingNodeMap.set(existingNode.key, mergedNodes[existingNodeIndex]);
        }
      } else {
        mergedNodes.push(newNode);
        existingNodeMap.set(newNode.key, newNode);
      }
    });

    return mergedNodes;
  };

  const handleNewData = useCallback((newData: Node[]) => {
    setSpaces((prevSpaces) => mergeTrees(prevSpaces, newData.flatMap((node) => node.children || [])));
  }, []);

  useEffect(() => {
    if (data?.length > 0 && data?.length < 5 && searchValue === "") {
      data?.map((item: any) => {
        FacilityStructureLazyService.loadStructurePathWithJointSpacesById(item, "JointSpace", ["Space"]).then((res) => {
          if (res.data !== null && res.data !== undefined && res.data !== "") {
            let temp = JSON.parse(JSON.stringify([res.data]));

            fixNodesSpaces(temp);
            handleNewData(temp);

            setExpandedKeys((prev) => ({
              ...prev,
              ...res.data.selectedPath,
            }));
          }
        });
      });
    } else if (data?.length > 4 && searchValue === "") {
      FacilityStructureLazyService.loadStructurePathWithJointSpacesById(data[0], "JointSpace", ["Space"]).then(
        (res) => {
          if (res.data !== null && res.data !== undefined && res.data !== "") {
            let temp = JSON.parse(JSON.stringify([res.data]));

            fixNodesSpaces(temp);
            setSpaces(temp);
            setExpandedKeys(res.data.selectedPath);
          }
        },
      );
    }
  }, [data]);

  useEffect(() => {
    if (locationData && locationData.length > 0) {
      const { space, floor, block, building } = locationData?.[0] || {};

      const locationName = [
        building?.name,
        block?.name,
        floor?.name,
        space?.architecturalCode ? `${space.architecturalCode} - ${space.name}` : space?.name,
      ]
        .filter(Boolean)
        .join(" >> ");
      setSelectedPath(locationName);
    }
  }, [locationData]);

  useEffect(() => {
    if (!isEdit) {
      getSpaces();
    }
  }, []);

  const fixNodesSpaces = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodesSpaces(i.children);
      i.label = i?.name;
    }
  };

  const fixNodesSearch = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      if (i["labels"][0] === "Space") {
        i.label = i["architecturalCode"] ? i["architecturalCode"] + " / " + i["name"] : i["name"];
      } else {
        i.label = i.name;
      }
      fixNodesSearch(i.children);
      if (i.children.length > 0) {
        setExpandedKeys((prev) => ({ ...prev, [i.key]: true }));
      }
    }
  };

  const getSpaces = () => {
    setLoading(true);
    FacilityStructureLazyService.findAll().then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.children || []));
      fixNodesSpaces(temp);
      setSpaces(temp);
      setLoading(false);
    });
  };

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
            label:
              child.nodeType === "Space"
                ? child.architecturalCode
                  ? `${child.architecturalCode} / ${child.name}`
                  : child.name
                : child.name,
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
      setSearchValue(_searchKey);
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
      setSearchValue("");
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

  const handleOnNodeSelect = async (selectedNode: any) => {
    if (selectedNode.leaf === false) {
      const nodeParameters = {
        key: selectedNode.key,
        leafType: "Space",
        rootLabels: [selectedNode.nodeType],
        childrenLabels: [],
      };

      try {
        const res = await JointSpaceLazyService.findByKeyAndLeaf(nodeParameters);
        const children = res?.data?.children ?? [];

        selectedNode.children = children.map((child: any) => ({
          ...child,
          id: child.id,
          leaf: child.leaf,
          label:
            child.nodeType === "Space"
              ? child.architecturalCode
                ? `${child.architecturalCode} / ${child.name}`
                : child.name
              : child.name,
        }));

        setSelectedSpaceKeys((prev: any) => {
          const newKeys = children.reduce(
            (acc: any, item: any) => {
              acc[item.key] = { checked: true, partialChecked: false };
              return acc;
            },
            {} as Record<string, { checked: boolean; partialChecked: boolean }>,
          );

          return {
            ...prev,
            ...newKeys,
          };
        });

        const leafIds = children
          .filter((child: any) => child.leaf === true && child.nodeType === "Space")
          .map((child: any) => String(child.id));

        setSelectedSpace((prev: any) => {
          const previous = Array.isArray(prev) ? prev.map(String) : [];
          const combined = [...previous, ...leafIds];

          const uniqueIds = Array.from(new Set(combined));
          return uniqueIds;
        });

        for (const child of children) {
          if (child.leaf === false) {
            await handleOnNodeSelect(child);
          }
        }
      } catch (err: any) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      }
    }

    if (selectedNode.leaf === true && selectedNode.nodeType === "Space") {
      const leafIds = [String(selectedNode.id)];
      setSelectedSpace((prev: any) => {
        const previous = Array.isArray(prev) ? prev.map(String) : [];
        const combined = [...previous, ...leafIds];

        const uniqueIds = Array.from(new Set(combined));
        return uniqueIds;
      });
    }
  };

  const handleOnNodeUnSelect = async (selectedNode: any) => {
    if (selectedNode.leaf === false) {
      const nodeParameters = {
        key: selectedNode.key,
        leafType: "Space",
        rootLabels: [selectedNode.nodeType],
        childrenLabels: [],
      };

      try {
        const res = await JointSpaceLazyService.findByKeyAndLeaf(nodeParameters);
        const children = res?.data?.children ?? [];

        setSelectedSpaceKeys((prev: any) => {
          const childrenKeys = children.map((item: any) => item.key);

          const updatedKeys = Object.fromEntries(Object.entries(prev).filter(([key]) => !childrenKeys.includes(key)));

          return updatedKeys;
        });

        const leafIds = children
          .filter((child: any) => child.leaf === true && child.nodeType === "Space")
          .map((child: any) => String(child.id));

        setSelectedSpace((prev: any) => {
          const previous = Array.isArray(prev) ? prev.map(String) : [];
          const combined = previous.filter((id: any) => !leafIds.includes(id));
          return combined;
        });

        for (const child of children) {
          if (child.leaf === false) {
            await handleOnNodeUnSelect(child);
          }
        }
      } catch (err: any) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      }
    }

    if (selectedNode.leaf === true && selectedNode.nodeType === "Space") {
      const leafIds = [String(selectedNode.id)];

      setSelectedSpace((prev: any) => {
        const previous = Array.isArray(prev) ? prev.map(String) : [];
        const combined = previous.filter((id: any) => !leafIds.includes(id));
        return combined;
      });
    }
  };

  const isEmptySelection =
    selectedSpaceKeys === null ||
    selectedSpaceKeys === undefined ||
    (typeof selectedSpaceKeys === "object" && Object.keys(selectedSpaceKeys).length === 0);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {fieldLabel ? t(fieldLabel) : null}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <>
            <TreeSelect
              value={selectedSpaceKeys}
              options={spaces}
              className={required}
              disabled={disabled}
              expandedKeys={expandedKeys}
              onToggle={(e) => {
                setExpandedKeys(e.value);
              }}
              onChange={(e) => {
                setSelectedSpaceKeys(e.value);
              }}
              placeholder={loading ? t("Loading...") : placeholder ? t(placeholder) : ""}
              style={{ width: "100%" }}
              onNodeExpand={loadOnExpand}
              onNodeSelect={(e) => {
                handleOnNodeSelect(e.node);
              }}
              onNodeUnselect={(e) => {
                handleOnNodeUnSelect(e.node);
              }}
              selectionMode="checkbox"
              filter
              filterTemplate={filterTemplate}
              onShow={() => {
                if (isEmptySelection) {
                  getSpaces();
                  setExpandedKeys({});
                }
              }}
              //   valueTemplate={data?.id && !locationLoading ? () => selectedPath : undefined}
            />
          </>
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomTaskLocationTree;
