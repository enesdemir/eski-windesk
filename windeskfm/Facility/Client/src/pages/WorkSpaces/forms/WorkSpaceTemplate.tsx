import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Dialog } from "primereact/dialog";
import { ScrollPanel } from "primereact/scrollpanel";
import { Toolbar } from "primereact/toolbar";
import { Tree } from "primereact/tree";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

let tempCategoryData = [
  {
    key: "0",
    label: "All",
    children: [
      {
        key: "0-0",
        label: "Facility",
        children: [
          { key: "0-0-0", label: "Work Order", icon: "pi pi-fw pi-file" },
          { key: "0-0-1", label: "Service Management", icon: "pi pi-fw pi-file" },
          { key: "0-0-2", label: "Work Request", icon: "pi pi-fw pi-file" },
        ],
      },
      {
        key: "0-1",
        label: "IT",
        children: [
          { key: "0-1-0", label: "Scrum", icon: "pi pi-fw pi-file" },
          { key: "0-1-1", label: "Kanban", icon: "pi pi-fw pi-file" },
        ],
      },
    ],
  },
];

interface Params {
  setAddTemplateDia: React.Dispatch<React.SetStateAction<boolean>>;
  setWorkSpaceAddFormDia: React.Dispatch<React.SetStateAction<boolean>>;
}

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
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
  email?: string;
}

const WorkSpaceTemplate = ({ setAddTemplateDia, setWorkSpaceAddFormDia }: Params) => {
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [visibleDia, setVisibleDia] = useState(true);
  const [expandedKeys, setExpandedKeys] = useState({ "0": true });
  const { t } = useTranslation(["common"]);

  const leftToolbarContents = (
    <>
      <Button
        className="p-button-success"
        label={t("Create Blank")}
        onClick={() => {
          setAddTemplateDia(false);
          setWorkSpaceAddFormDia(true);
        }}
        autoFocus
      />
    </>
  );

  const rightToolbarContents = (
    <>
      <Button className="p-button-success" label={t("Select")} autoFocus />
    </>
  );
  return (
    <>
      <div>
        <Dialog
          header="Work Space Template"
          visible={visibleDia}
          style={{ width: "80vw" }}
          // footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
          onHide={() => {
            setAddTemplateDia(false);
          }}
        >
          <div className="formgrid grid">
            <div className="col-12 md:col-4">
              <div className="scrollpanel-demo">
                <ScrollPanel style={{ width: "100%", height: "600px" }} className="custombar1">
                  <div style={{ padding: "1em", lineHeight: "1.5" }}>
                    <Tree
                      // selectionMode="single"

                      onSelectionChange={(e) => {
                        setSelectedNodeKey(e.value);
                      }}
                      value={tempCategoryData}
                      expandedKeys={expandedKeys}
                      // onToggle={(e) => {
                      //   setExpandedKeys(e.value);
                      // }}
                      dragdropScope="-"
                      contextMenuSelectionKey={selectedNodeKey ? selectedNodeKey : ""}
                      onContextMenuSelectionChange={(event: any) => {
                        setSelectedNodeKey(event.value);
                      }}
                      onContextMenu={(event: any) => {}}
                      filter
                      filterBy="label,name,description,tag,key"
                      filterPlaceholder={t("Search")}
                      filterMode="strict"
                      nodeTemplate={(data: Node, options) => (
                        <span className="flex align-items-center font-bold">
                          {data.label}
                          {data.name}{" "}
                          {
                            <>
                              <span className="ml-4 ">
                                {/* {
                                data.nodeType === "Space" && (
                                  <>
                                    <Button
                                      icon="pi pi-window-maximize"
                                      className="p-button-rounded p-button-secondary p-button-text"
                                      aria-label="Show Components"
                                      onClick={() => {
                                        setSelectedNodeKey(data.key);
                                        let dataKey: any = data.key;
                                        navigate(`/structure-asset/${dataKey}`);
                                      }}
                                      title={t("Show Components")}
                                    />

                                  </>
                                )
                              } */}
                              </span>
                            </>
                          }
                        </span>
                      )}
                    />
                  </div>
                </ScrollPanel>
              </div>
            </div>

            <div className="col-12 md:col-8 mt-4">
              <Card title="Work Space" style={{ marginBottom: "2em", height: "600px" }}>
                <p className="m-0" style={{ lineHeight: "1.5" }}>
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit. Inventore sed consequuntur error repudiandae
                  numquam deserunt quisquam repellat libero asperiores earum nam nobis, culpa ratione quam perferendis
                  esse, cupiditate neque quas!
                </p>
              </Card>
              <Toolbar left={leftToolbarContents} right={rightToolbarContents} />
            </div>
          </div>
        </Dialog>
      </div>
    </>
  );
};

export default WorkSpaceTemplate;
