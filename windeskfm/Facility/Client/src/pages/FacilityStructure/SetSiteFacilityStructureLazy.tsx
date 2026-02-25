import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { useAppSelector } from "../../app/hook";
import useToast from "../../hooks/useToast";
import FacilityStructureLazyService from "../../services/facilitystructurelazy";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";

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
  leaf: boolean;
  architecturalCode?: string;
}

const SetSiteFacilityStructure = ({ resourceOwnerId }: any) => {
  const [expandedKeys, setExpandedKeys] = useState({});
  const [loadedNode, setLoadedNode] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Node[]>([]);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state?.language.language);

  // Natural sort comparison function for strings with numbers
  const naturalSort = (a: string, b: string): number => {
    return a.localeCompare(b, language || "tr", { numeric: true, sensitivity: "base" });
  };

  const lazyLoadChildrens = async (node: any) => {
    const nodeParameters: any = {
      key: node.data.key,
    };

    try {
      const res = await FacilityStructureLazyService.lazyLoadByKey(nodeParameters);
      let children = res.data?.children || [];

      // Sort raw children data by name before transformation (natural sort)
      children.sort((a: any, b: any) => {
        const nameA = a.name || "";
        const nameB = b.name || "";
        return naturalSort(nameA, nameB);
      });

      // console.log(
      //   "Lazy loaded children (sorted):",
      //   children.map((c: any) => c.name),
      // );

      const transformedChildren = children.map((child: any) => transformToTreeNodes(child));

      const updateNode = (nodes: any[]): any[] => {
        return nodes.map((n) => {
          if (n.key === node.key) {
            return {
              ...n,
              children: transformedChildren,
            };
          } else if (n.children && n.children.length > 0) {
            return {
              ...n,
              children: updateNode(n.children),
            };
          }
          return n;
        });
      };

      setData((prevData) => updateNode(prevData));
      setExpandedKeys((prev) => ({ ...prev, [node.key]: true }));
    } catch (err: any) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err.response ? err.response.data.message : err.message,
        life: 3000,
      });
    }
  };

  const transformToTreeNodes = (node: any): any => {
    let children = (node.children || []).map((child: any) => {
      if (typeof child.leaf === "undefined") {
        child.leaf = false;
      }
      return transformToTreeNodes(child);
    });

    // Sort children by name (including leaf nodes/spaces) - natural sort
    if (children.length > 0) {
      children.sort((a: any, b: any) => {
        const nameA = a.data?.name || a.name || "";
        const nameB = b.data?.name || b.name || "";
        return naturalSort(nameA, nameB);
      });
    }

    const isLeaf = typeof node.leaf === "undefined" ? false : node.leaf;
    return {
      key: node.key,
      data: node,
      leaf: isLeaf,
      children,
    };
  };

  const getFacilityStructure = async () => {
    setLoadedNode({});
    setLoading(true);

    try {
      const buildings = await FacilityStructureLazyService.workSpaceWithStructuresById(resourceOwnerId);
      const childrens: any[] = [];

      const facilityStructures = buildings.data[0].workSpaceEnvironments.FacilityStructure;
      const buildingNames = facilityStructures.map((building: any) => building.name);
      const children = await FacilityStructureLazyService.getKey(buildingNames);
      childrens.push(...children.data);
      const transformed = childrens.map(transformToTreeNodes);

      // Sort root level nodes by name (natural sort)
      transformed.sort((a: any, b: any) => {
        const nameA = a.data?.name || "";
        const nameB = b.data?.name || "";
        return naturalSort(nameA, nameB);
      });

      setData(transformed);
    } catch (err: any) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err.response ? err.response.data.message : err.message,
        life: 3000,
      });
    }

    setLoading(false);
  };

  const loadOnExpand = async (event: any) => {
    setLoading(true);
    await lazyLoadChildrens(event.node);
    setLoading(false);
  };

  useEffect(() => {
    getFacilityStructure();
  }, []);

  return (
    <div className="container" id="ContextMenuBox">
      <div className="field" id="FacilityStructureManagementTreeBox">
        <TreeTable
          value={data}
          lazy
          expandedKeys={expandedKeys}
          onToggle={(e) => {
            setExpandedKeys(e.value);
          }}
          onExpand={loadOnExpand}
          loading={loading}
          tableStyle={{ minWidth: "50rem" }}
          emptyMessage={t("No results found")}
        >
          <Column field="name" header={t("Name")} expander></Column>
        </TreeTable>
      </div>
    </div>
  );
};

export default SetSiteFacilityStructure;
