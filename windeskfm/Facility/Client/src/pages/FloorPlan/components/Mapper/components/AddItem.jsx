import React, { useState,useEffect } from "react";
import { TreeSelect } from "primereact/treeselect";
import { Button } from "primereact/button";
import FacilityStructureLazyService from "@services/facilitystructurelazy";

const AddItem = ({ onAdd }) => {
  const [spaces, setSpaces] = useState([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState(null);
  const [selectedSpace, setSelectedSpace] = useState("");
  const [expandedKeys, setExpandedKeys] = useState({});

  const getSpaces = () => {
    FacilityStructureLazyService.findAll().then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.children || []));
      fixNodesSpaces(temp);
      setSpaces(temp);
    });
  };

  const fixNodesSpaces = (nodes) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodesSpaces(i.children);
      i.label = i.name;
      if (i.nodeType === "Space") {
        i.selectable = true;
      } else {
        i.selectable = false;
      }
    }
  };
  const loadOnExpand = (event) => {
    if (!event.node.children) {
      let nodeParameters = {};
      nodeParameters = {
        key: event.node.key,
        leafType: "Space",
        rootLabels: [event.node.nodeType],
        childrenLabels: [],
      };

      // setLoading(true);
      event.node.icon = "pi pi-spin pi-spinner";
      setSpaces([...spaces]);

      FacilityStructureLazyService.lazyLoadByKey(nodeParameters)
        .then((res) => {
          event.node.children = res.data.children.map((child) => ({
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

  useEffect(() => {
    getSpaces();
  }, []);

  const handleAdd = () => {
    if (!selectedSpaceId) {
      return;
    }
    onAdd(selectedSpaceId);
  }

  return (
    <div style={styles.addItem}>
      <TreeSelect
        value={selectedSpace}
        className="required"
        options={spaces}
        onNodeExpand={loadOnExpand}
        expandedKeys={expandedKeys}
        onToggle={(e) => {
          setExpandedKeys(e.value);
        }}
        onNodeSelect={(e) => {
          setSelectedSpaceId(e.node.id.toString());
        }}
        onChange={(e) => {
          setSelectedSpace(e.value);
        }}
        filter
        placeholder=""
        style={{ width: "100%" }}
      />
      <div className="flex justify-content-end pt-3">
        <Button style={styles.addButton} onClick={handleAdd}>Map</Button>
      </div>
    </div>
  );
};

const styles = {
  addItem: {
    margin: "0 10px 10px 10px",
    border: "1px solid #ccc",
    padding: "10px",
    borderRadius: "5px",
  },
  treeSelect: {
    flex: 1,
    marginRight: "10px",
    width: "100%",
  },
};

export default AddItem;
