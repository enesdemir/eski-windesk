import React, { useState, useEffect } from "react";
import { TreeSelect } from "primereact/treeselect";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import SructureService from "../../../../../services/structureListWinform";
import useToast from "../../../../../hooks/useToast";

const SpaceList = ({
  selectedStructureId,
  setSelectedStructureId,
  placeholder,
  structureParameters,
  selectedNodeFormCode,
  variableName
}) => {
  const [structureData, setStructureData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState({});
  const { toast } = useToast();
  const [data, setData] = useState();
  const [selectedStructure, setSelectedStucture] = useState(null);
  const [selectedNodeId, setSelectedNodeId] = useState([]);
  const { t } = useTranslation(["common"]);

  const schema = yup.object({
    // spaceKey: yup.string().required(t("This field is required.")),
  });

  const {
    setValue,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const fixNodes = (nodes) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name;
    }
  };

  const getSpaces = () => {
    // FacilityStructureLazyService.findAll().then((res) => {
    //   let temp = JSON.parse(JSON.stringify(res.data.children || []));
    //   fixNodesSpaces(temp);
    //   setSpaces(temp);
    // });

    if (
      typeof selectedStructureId === "string" &&
      selectedStructureId.length > 0
    ) {
      selectedStructureId = JSON.parse(selectedStructureId);
    }
    if (selectedStructureId.length === 0) {
      SructureService.findStructureBySelectedStrucure(structureParameters).then(
        (res) => {
          console.log(res.data);
          let temp = JSON.parse(JSON.stringify(res.data.children || []));
          fixNodes(temp);
          setStructureData(temp);
        }
      );
    }
  };

  const loadOnExpand = (event) => {
    if (!event.node.children) {
      console.log(event.node);
      let nodeParameters = {};
      nodeParameters = {
        id: event.node.id.toString(),
        leafType: "Space",
        rootLabels: event.node.labels,
        childrenLabels: [],
      };

      setLoading(true);
      event.node.icon = "pi pi-spin pi-spinner";
      setStructureData([...structureData]);

      SructureService.lazyLoadById(nodeParameters)
        .then((res) => {
          event.node.children = res.data.children.map((child) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
            label: child.name,
          }));

          delete event.node.icon;
          setStructureData([...structureData]);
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
    getSpaces();
  }, []);

  useEffect(() => {
    let temp = JSON.stringify(selectedNodeId);
    setSelectedStructureId(temp);
  }, [selectedNodeId]);

  useEffect(() => {

    if (
      typeof selectedStructureId === "string" &&
      selectedStructureId.length > 0
    ) {
      selectedStructureId = JSON.parse(selectedStructureId);
    }
    if (selectedStructureId.length > 0) {
      setSelectedNodeId(selectedStructureId);
      console.log(selectedStructureId);

      let idsLabels = selectedStructureId;
      idsLabels = idsLabels.map((item) => {
        return {
          identifier: item.identifier.toString(),
          label: item.label[0],
        };
      });

      let nodeParameters = {
        idsLabels,
        formCode: selectedNodeFormCode,
        variableName,
      };

      SructureService.lazyLoadByPath(nodeParameters)
        .then((res) => {
          console.log(res.data);
          let temp = JSON.parse(JSON.stringify(res.data.children || []));
          fixNodes(temp);
          setStructureData(temp);
          setExpandedKeys(res.data.selectedPath);
          setSelectedStucture(res.data.selectedNode);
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
  }, []);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
  }, [data]);

  // useEffect(() => {
  //   if (selectedSpaceId) {
  //     FacilityStructureLazyService.loadStructureWithPathById(
  //       selectedSpaceId,
  //       "Space"
  //     ).then((res) => {
  //       let temp = JSON.parse(JSON.stringify(res.data.children || []));
  //       fixNodesSpaces(temp);
  //       setSpaces(temp);
  //       setExpandedKeys(res.data.selectedPath);
  //     });

  //     let nodeParameters = {};
  //     nodeParameters = {
  //       label: ["Space"],
  //       identifier: selectedSpaceId.toString(),
  //     };

  //     FacilityStructureService.nodeInfoById(nodeParameters).then((res) => {
  //       let temp = res.data.properties.key;
  //       setData({
  //         spaceKey: temp,
  //       });
  //     });
  //   }
  // }, [selectedSpaceId]);

  return (
    <div>
      {/* <Controller
        defaultValue={data?.spaceKey || ""}
        name="spaceKey"
        control={control}
        render={({ field }) => ( */}
      <TreeSelect
        className="mt-1"
        options={structureData || []}
        selectionMode="multiple"
        onNodeExpand={loadOnExpand}
        expandedKeys={expandedKeys}
        onToggle={(e) => {
          setExpandedKeys(e.value);
        }}
        onNodeSelect={(e) => {
          setSelectedNodeId((prev) => {
            let temp = [...prev];
            let index = temp.findIndex((item) => item.identifier === e.node.id);
            if (index === -1) {
              temp.push({
                label: e.node.labels,
                identifier: e.node.id,
              });
            }
            console.log(temp);
            return temp;
          });
        }}
        onNodeUnselect={(e) => {
          setSelectedNodeId((prev) => {
            let temp = [...prev];
            let index = temp.findIndex((item) => item.identifier === e.node.id);
            temp.splice(index, 1);
            return temp;
          });
        }}
        value={selectedStructure}
        onChange={(e) => {
          console.log(e);
          setSelectedStucture(e.value);
        }}
        metaKeySelection={false}
        placeholder={placeholder}
        style={{ width: "100%" }}
      />
      {/* )}
      /> */}
    </div>
  );
};

export default SpaceList;
