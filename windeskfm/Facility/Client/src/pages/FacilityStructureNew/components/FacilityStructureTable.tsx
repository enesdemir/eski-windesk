import React, { useState } from "react";
import { StructureTreeSelect, StructureType } from "./StructureTreeSelect";
import { SpaceTable } from "./SpaceTable";

export const FacilityStructureTable = () => {
  const [selectedNode, setSelectedNode] = useState<any>(null);

  const handleNodeSelect = (e: any) => {
    setSelectedNode(e);
  };

  return (
    <>
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <div className="p-3">
              <StructureTreeSelect
                selectedNode={selectedNode}
                onNodeSelect={handleNodeSelect}
              />
            </div>
            <SpaceTable selectedNode={selectedNode} />
          </div>
        </div>
      </div>
    </>
  );
};
