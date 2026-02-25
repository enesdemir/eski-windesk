import { InputText } from "primereact/inputtext";
import { TreeSelect } from "primereact/treeselect";
import { useCallback, useEffect, useRef, useState } from "react";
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
  data?: any;
  className?: string;
  setSelectedSpace?: any;
  disabled?: boolean;
  required?: string;
  onlySpace?: boolean;
  setSelectedLocationLabel?: any;
  placeholder?: string;
  isEdit?: boolean;
  warehouseOperationLabel?: boolean;
  selectedSpaceMultipleKeys?: Record<string, boolean> | undefined | null;
  setSelectedSpaceMultipleKeys?: React.Dispatch<React.SetStateAction<Record<string, boolean> | null | undefined>>;
}

const CustomTaskLocationTreeMultiple = ({
  fieldLabel,
  name,
  control,
  errors,
  data,
  className,
  setSelectedSpace,
  disabled,
  required,
  onlySpace,
  setSelectedLocationLabel,
  placeholder,
  isEdit,
  warehouseOperationLabel,
  selectedSpaceMultipleKeys,
  setSelectedSpaceMultipleKeys,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [spaces, setSpaces] = useState<Node[]>([]);
  const [expandedKeys, setExpandedKeys] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedPath, setSelectedPath] = useState("");

  const { data: locationData, loading: locationLoading } = useGetSpacesById(data?.id);

  useEffect(() => {
    if (data !== undefined) {
      if (data.length > 0) {
        setLoading(true);
        FacilityStructureLazyService.loadStructurePathWithJointSpacesById(data[0].id, "JointSpace", data[0].label).then(
          (res) => {
            let temp = JSON.parse(JSON.stringify([res.data]));
            fixNodesSpaces(temp);
            setSpaces(temp);
            setExpandedKeys(res.data.selectedPath);
            setLoading(false);
          },
        );
      } else if (data.id) {
        setLoading(true);
        FacilityStructureLazyService.loadStructurePathWithJointSpacesById(data.id, "JointSpace", data.label).then(
          (res) => {
            if (res.data !== null && res.data !== undefined && res.data !== "") {
              let temp = JSON.parse(JSON.stringify([res.data]));
              fixNodesSpaces(temp);
              setSpaces(temp);
              setExpandedKeys(res.data.selectedPath);
            }
            setLoading(false);
          },
        );
      }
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
      if (onlySpace === true) {
        if (i.nodeType === "Space") {
          i.selectable = true;
        } else {
          i.selectable = false;
        }
      }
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
      if (onlySpace === true) {
        if (i.nodeType === "Space") {
          i.selectable = true;
        } else {
          i.selectable = false;
        }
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
            selectable: onlySpace === true ? (child.nodeType === "Space" ? true : false) : null,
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

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const DEBOUNCE_DELAY = 500; // 500ms debounce delay

  const performSearch = useCallback((searchKey: string) => {
    JointSpaceService.lazyLoadSearch(searchKey)
      .then((response) => {
        fixNodesSearch(response.data.children);
        setSpaces(response.data.children);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  }, []);

  // Debounced search function - triggers search as user types
  const debouncedSearch = useCallback((searchValue: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      performSearch(searchValue);
    }, DEBOUNCE_DELAY);
  }, [performSearch]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleKeyDownSearch = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // Clear debounce timer and execute immediately
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      let _searchKey = await e.target.value;
      performSearch(_searchKey);
    }
  };

  const handleChangeSearch = (e: any) => {
    const value = e.target.value;
    if (value === "") {
      // Clear debounce timer when input is emptied
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      getSpaces();
      setExpandedKeys({});
    } else {
      debouncedSearch(value);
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
      {warehouseOperationLabel ? (
        <span className="font-bold">{t("Location")}</span>
      ) : (
        <h5 className={className} style={{ marginBottom: "0.5em" }}>
          {fieldLabel ? t(fieldLabel) : null}
        </h5>
      )}

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <>
            <TreeSelect
              className={`tree-select-multiline .p-treeselect-label' ${required || ""}`}
              disabled={disabled}
              value={selectedSpaceMultipleKeys}
              options={spaces}
              onNodeExpand={loadOnExpand}
              expandedKeys={expandedKeys}
              onToggle={(e) => {
                setExpandedKeys(e.value);
              }}
              onNodeSelect={(e: any) => {
                setSelectedSpace((prev: any) => [...prev, e?.node?.id?.toString()]);
              }}
              onNodeUnselect={(e: any) => {
                setSelectedSpace((prev: any) => prev.filter((item: any) => item !== e?.node?.id?.toString()));
              }}
              onChange={(e) => {
                field.onChange(e.value);
                setSelectedSpaceMultipleKeys && setSelectedSpaceMultipleKeys(e.value as Record<string, boolean> | null | undefined);
              }}
              filter
              filterTemplate={filterTemplate}
              metaKeySelection={false}
              selectionMode="multiple"
              placeholder={loading ? t("Loading...") : placeholder ? t(placeholder) : ""}
              style={{ width: "100%" }}
            />
          </>
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomTaskLocationTreeMultiple;
