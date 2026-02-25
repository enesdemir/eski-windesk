import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { TreeSelect } from "primereact/treeselect";
import { useGetBuildingsLazyQuery, useGetBuildingLazyQuery, useGetBlockLazyQuery } from "@/graphql/queries/facility/facilityStructure.queries.general.hooks";

export enum StructureType {
  BUILDING = 'building',
  BLOCK = 'block',
  FLOOR = 'floor'
}

interface StructureTreeSelectProps {
  onNodeSelect: (node: any) => void;
  selectedNode: any;
}

export const StructureTreeSelect: React.FC<StructureTreeSelectProps> = ({ onNodeSelect, selectedNode }) => {
  const { t } = useTranslation(["common"]);
  const [nodes, setNodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingNode, setLoadingNode] = useState(false);

  const [getBuildings] = useGetBuildingsLazyQuery();
  const [getBuilding] = useGetBuildingLazyQuery();
  const [getBlock] = useGetBlockLazyQuery();

  useEffect(() => {
    setLoading(true);
    getBuildings({
      variables: {
        where: {
          isDeleted: false,
        },
        blocksOfBuildingConnectionWhere2: {
          node: {
            isDeleted: false
          }
        },
        floorsOfBuildingConnectionWhere2: {
          node: {
            isDeleted: false
          }
        }
      }
    }).then((res: any) => {
      const mappedBuildings = res?.data?.buildings.map((building: any) => ({
        key: building.key,
        label: building.name,
        data: building,
        type: StructureType.BUILDING,
        leaf: building.blocksOfBuildingConnection.totalCount + building.floorsOfBuildingConnection.totalCount === 0,
        children: []
      }));
      setNodes(mappedBuildings);
      setLoading(false);
    });
  }, []);

  const loadNode = async (event: any) => {
    const node = event.node;
    setLoadingNode(true);
    try {
      if (node.type === StructureType.BUILDING) {
        const res = await getBuilding({
          variables: {
            where: {
              isDeleted: false,
              key: node.data.key
            },
            blocksOfBuildingWhere2: {
              isDeleted: false
            },
            floorsOfBuildingWhere2: {
              isDeleted: false
            },
          }
        });

        if (res.data?.buildings?.length > 0) {
          const children = [
            ...res.data.buildings[0].blocksOfBuilding.map((block: any) => ({
              key: block.key,
              label: block.name,
              data: block,
              type: StructureType.BLOCK,
              leaf: block.floorsOfBlocksConnection.totalCount === 0,
              children: []
            })),
            ...res.data.buildings[0].floorsOfBuilding.map((floor: any) => ({
              key: floor.key,
              label: floor.name,
              data: floor,
              type: StructureType.FLOOR,
              leaf: true
            }))
          ];
          node.children = children;
        }
      }
      else if (node.type === StructureType.BLOCK) {
        const res = await getBlock({
          variables: {
            where: {
              key: node.data.key,
              isDeleted: false
            },
            floorsOfBlocksWhere2: {
              isDeleted: false
            },
            spacesOfFloorsConnectionWhere2: {
              node: {
                isDeleted: false
              }
            }
          }
        });

        if (res.data?.blocks?.length > 0) {
          const children = res.data.blocks[0].floorsOfBlocks.map((floor: any) => ({
            key: floor.key,
            label: floor.name,
            data: floor,
            type: StructureType.FLOOR,
            leaf: true
          }));
          node.children = children;
        }
      }
    } finally {
      setLoadingNode(false);
    }
  };

  const handleNodeSelect = (e: any) => {
    onNodeSelect(e.node);
  };

  const handleClear = () => {
    onNodeSelect(null);
  };

  return (
    <div className="flex align-items-center gap-2">
      <TreeSelect
        value={selectedNode?.key}
        options={nodes}
        placeholder={t("Select Structure")}
        className="w-full md:w-20rem"
        onNodeExpand={loadNode}
        filter
        onNodeSelect={handleNodeSelect}
      />
      {selectedNode && (
        <button
          className="p-button p-button-icon p-button-rounded p-button-text"
          onClick={handleClear}
          title={t("Clear Selection")}
        >
          <i className="pi pi-times"></i>
        </button>
      )}
    </div>
  );
}; 