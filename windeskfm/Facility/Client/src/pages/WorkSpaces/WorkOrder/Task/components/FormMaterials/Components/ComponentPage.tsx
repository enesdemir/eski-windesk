import React from "react";
import { Dialog } from "primereact/dialog";

import { ComponentTable } from "./ComponentTable";

interface Params {
  showComponents: boolean;
  setShowComponents: React.Dispatch<React.SetStateAction<boolean>>;
  selectedComponent: any;
  setSelectedComponent: React.Dispatch<React.SetStateAction<any>>;
}

const ComponentPage = ({
  showComponents,
  setShowComponents,
  selectedComponent,
  setSelectedComponent,
}: Params) => {

  return (
    <div className="container">
      <Dialog
        visible={showComponents}
        position={"center"}
        modal
        style={{ minWidth: "80%", minHeight: "85vh" }}
        onHide={() => setShowComponents(false)}
        draggable={false}
        resizable={false}
      >
        <ComponentTable
          setShowComponents={setShowComponents}
          selectedComponent={selectedComponent}
          setSelectedComponent={setSelectedComponent}
        />
      </Dialog>
    </div>
  );
};

export default React.memo(ComponentPage);
