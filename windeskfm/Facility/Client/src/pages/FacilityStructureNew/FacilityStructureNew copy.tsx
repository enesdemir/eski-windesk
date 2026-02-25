import React, { useEffect, useState } from 'react';
import { TreeTable, TreeTableFilterMeta } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { useGetBuildingsLazyQuery, useGetBuildingLazyQuery, useGetBlockLazyQuery, useGetFloorLazyQuery } from '@/graphql/queries/facility/facilityStructure.queries.general.hooks';
import { useTranslation } from 'react-i18next';
import { InputText } from 'primereact/inputtext';
import moment from 'moment';
import { Dialog } from 'primereact/dialog';
import { MultiSelect } from 'primereact/multiselect';
import { Button } from 'primereact/button';

enum StructureType {
  BUILDING = 'building',
  BLOCK = 'block',
  FLOOR = 'floor',
  SPACE = 'space'
}

interface IColumn {
  field: string;
  header: string;
  expander?: boolean;
  body?: (rowData: any) => any;
}

interface IColumnOption {
  field: string;
  header: string;
}

const FacilityStructureNew = () => {
  const { t, i18n } = useTranslation(["common"]);
  const [nodes, setNodes] = useState<any[]>();
  const [loading, setLoading] = useState(false);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  
  // Name column definition
  const nameColumn: IColumn = { 
    field: 'name', 
    header: t('Name'), 
    expander: true, 
    body: (rowData: any) => rowData.name 
  };
  
  // Other columns without name
  const columns: IColumn[] = [
    { field: 'type', header: t('Type'), expander: false, body: (rowData: any) => rowData.type },
    {
      field: 'canRent',
      header: t("Kiralanabilir mi?"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return rowData.canRent ? t("Evet") : t("Hayır")
        }
        return ""
      }
    },
    {
      field: 'mergedSpace',
      header: t("Birleştirilmiş Alan Mı?"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return rowData.mergedSpace.length > 0 ? t("Evet") : t("Hayır")
        }
        return ""
      }
    },
    {
      field: 'dividedSpace',
      header: t("Bölünmüş Alan Mı?"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return rowData.dividedSpaceInto.length > 0 ? t("Evet") : t("Hayır")
        }
        return ""
      }
    },
    {
      field: "blocked",
      header: t("Blocked"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return rowData.blocked ? t("Evet") : t("Hayır")
        }
        return ""
      }
    },
    {
      field: "status",
      header: t("Durum"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return rowData.statusByFacilityStatuses.find((status: any) => status.language === i18n.language)?.name
        }
        return ""
      }
    },
    {
      field: "grossArea",
      header: t("Brüt Alan(m^2)"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return rowData.grossArea
        }
        return ""
      }
    },
    {
      field: "netArea",
      header: t("Net Alan(m^2)"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return rowData.netArea
        }
        return ""
      }
    },
    {
      field: "createdAt",
      header: t("Oluşturma Tarihi"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return moment(rowData.createdAt).format('DD.MM.YYYY HH:mm');
        }
        return ""
      }
    },
    {
      field: "updatedOn",
      header: t("Güncelleme Tarihi"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          if (rowData.updatedOn) {
            return moment(rowData.updatedOn).format('DD.MM.YYYY HH:mm');
          }
          return "-"
        }
        return ""
      }
    },
    {
      field: "category",
      header: t("Kullanım Türü"), 
      body: (rowData: any) => {
        if (rowData.type === StructureType.SPACE) {
          return rowData.category.find((category: any) => category.language === i18n.language)?.name
        }
        return ""
      }
    }
  ];

  const columnOptions: IColumnOption[] = columns.map(col => ({
    field: col.field,
    header: col.header
  }));

  const defaultVisibleFields = ['type', 'blocked', 'createdAt', 'updatedOn'];
  const [selectedFields, setSelectedFields] = useState<string[]>(defaultVisibleFields);

  const visibleColumns = [
    nameColumn,
    ...columns.filter(col => selectedFields.includes(col.field))
  ];

  const onColumnToggle = (event: any) => {
    setSelectedFields(event.value);
  };

  const [getBuildings] = useGetBuildingsLazyQuery()
  const [getBuilding] = useGetBuildingLazyQuery()
  const [getBlock] = useGetBlockLazyQuery()
  const [getFloor] = useGetFloorLazyQuery()

  const [globalFilter, setGlobalFilter] = useState('');

  useEffect(() => {
    setLoading(true)
    getBuildings({
      variables: {
        "where": {
          "isDeleted": false,
        },
        "blocksOfBuildingConnectionWhere2": {
          "node": {
            "isDeleted": false
          }
        },
        "floorsOfBuildingConnectionWhere2": {
          "node": {
            "isDeleted": false
          }
        }
      }
    }).then((res: any) => {
      const mappedBuildings = res?.data?.buildings.map((building: any) => ({
        ...building,
        leaf: building.blocksOfBuildingConnection.totalCount + building.floorsOfBuildingConnection.totalCount === 0,
        type: StructureType.BUILDING
      }))
      setNodes(mappedBuildings)
      setLoading(false)
    })
  }, []);


  const expandNode = (data: any) => {
    console.log(data)
    setLoading(true)
    if (data.node.type === StructureType.BUILDING) {
      getBuilding({
        variables: {
          "where": {
            "isDeleted": false,
            "id": data.node.id
          },
          "blocksOfBuildingWhere2": {
            "isDeleted": false
          },
          "floorsOfBuildingWhere2": {
            "isDeleted": false
          },
        }
      }).then((res: any) => {
        if (res.data.buildings.length > 0) {
          const children = [...res.data.buildings[0].blocksOfBuilding.map((block: any) => ({ ...block, type: StructureType.BLOCK, leaf: block.floorsOfBlocksConnection.totalCount === 0 })), ...res.data.buildings[0].floorsOfBuilding.map((floor: any) => ({ ...floor, type: StructureType.FLOOR, leaf: floor.spacesOfFloorsConnection.totalCount === 0 }))]
          data.node.children = children
          setNodes(nodes)
        }
        setLoading(false)
      })
      // getBlocks(data.id)
    }
    else if (data.node.type === StructureType.BLOCK) {
      getBlock({
        variables: {
          "where": {
            "id": data.node.id,
            "isDeleted": false
          },
          "floorsOfBlocksWhere2": {
            "isDeleted": false
          },
          "spacesOfFloorsConnectionWhere2": {
            "node": {
              "isDeleted": false
            }
          }
        }
      }).then((res: any) => {
        if (res.data.blocks.length > 0) {
          const children = res.data.blocks[0].floorsOfBlocks.map((floor: any) => ({ ...floor, type: StructureType.FLOOR, leaf: floor.spacesOfFloorsConnection.totalCount === 0 }))
          data.node.children = children
          setNodes(nodes)
        }
        setLoading(false)
      })
    }
    else if (data.node.type === StructureType.FLOOR) {
      getFloor({
        variables: {
          "where": {
            "id": data.node.id,
            "isDeleted": false
          },
          "spacesOfFloorsWhere2": {
            "isDeleted": false
          }
        }
      }).then((res: any) => {
        if (res.data.floors.length > 0) {
          const children = res.data.floors[0].spacesOfFloors.map((space: any) => ({ ...space, type: StructureType.SPACE, leaf: true }))
          data.node.children = children
          setNodes(nodes)
        }
        setLoading(false)
      })
    }
  }

  console.log(globalFilter)

  const header = (
    <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
      <h4 className="m-0">Structure</h4>
      <div className="flex align-items-center gap-2">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText type="search" onInput={(e: any) => setGlobalFilter(e.target.value)} placeholder={t("Search...")} />
        </span>
        <MultiSelect
          value={selectedFields}
          options={columnOptions}
          optionLabel="header"
          optionValue="field"
          onChange={onColumnToggle}
          placeholder={t("Select Columns")}
          className="w-full sm:w-20rem"
          display="chip"
        />
      </div>
    </div>
  );

  return <div>
    <TreeTable value={nodes} tableStyle={{ minWidth: '50rem' }} loading={loading} onExpand={expandNode} showGridlines header={header} globalFilter={globalFilter} filterMode="lenient">
      {visibleColumns.map((col) => (
        <Column 
          key={col.field} 
          field={col.field} 
          header={col.header} 
          expander={col.expander} 
          body={col.body} 
          style={{ width: '12rem' }} 
        />
      ))}
    </TreeTable>
  </div>;
};

export default FacilityStructureNew;



