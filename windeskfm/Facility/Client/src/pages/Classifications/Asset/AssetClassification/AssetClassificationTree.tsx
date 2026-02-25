import React, { useEffect, useState, useRef } from "react";
import { Dialog } from "primereact/dialog";
import { useNavigate } from "react-router-dom";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import ClassificationsService from "../../../../services/assetclassifications";
import LazyLoadingService from "../../../../services/assetLazyLoading";
import { useAppSelector } from "../../../../app/hook";
import ClassificationForm from "./Forms/ClassificationForm";
import useToast from "../../../../hooks/useToast";
import { SignumToolbar } from "../../../../components/SignumComponents";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";
import { LoadingIndicatorComponent } from "survey-react-ui";
import { ClassificationsOrderDialog } from "../../ClassificationsOrderDialog";

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  code: string;
  realm: string;
  tag: string[];
  _id: {
    low: string;
    high: string;
  };
  formTypeId?: string;
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
}

const SetAssetClassificationAdmin = () => {
  const [selectedNodeKey, setSelectedNodeKey] = useState("");
  const [expandedKeys, setExpandedKeys] = useState({});

  const [loadedNode, setLoadedNode] = useState<any>({});

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Node[]>([]);
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const { toast } = useToast()
  const navigate = useNavigate();
  const [labels, setLabels] = useState<string[]>([]);
  const menuImport = useRef({ current: { toggle: () => { } } } as any);
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const [submitted, setSubmitted] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [orderedCheckItems, setOrderedCheckItems] = useState<any>([]);
  const [classificationType, setClassificationType] = useState("Asset");

  useEffect(() => {
    getClassificationRootAndChildren();
  }, [language]);

  const getClassificationRootAndChildren = () => {
    setLoadedNode({});
    LazyLoadingService.getClassificationRootAndChildrenByLanguageAndRealm()
      .then((res) => {
        res.data.children.sort((a: any, b: any) => a.sortID - b.sortID);
        setData([res.data]);
        setExpandedKeys({ [res.data.key]: true });
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };
  const loadOnExpand = (event: any) => {
    if (!event.node.children) {
      setLoading(true);
      let nodeParams = {
        key: event.node.key,
        labels: event.node.label,
      }

      LazyLoadingService.loadClassification(nodeParams)
        .then((res) => {
          setLoadedNode((prev: any) => {
            const sortedChildren = sortChildrenRecursively(res.data.children);

            for (const item of sortedChildren) {
              prev[item.properties.key] = prev[event.node.key]
                ? [...prev[event.node.key], { key: event.node.key, label: event.node.label }]
                : [{ key: event.node.key, label: event.node.label }];  // [{key:event.node.key, label:event.node.label}]
            }
            return prev;
          });

          event.node.children = res.data.children.map((child: any) => ({
            ...child.properties,
            id: child.identity.low,
            leaf: child.leaf,
          }));
          setData([...data]);
          setExpandedKeys((prev) => ({ ...prev, [event.node.key]: true }));
          setLoading(false);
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


  const sortChildrenRecursively = (children: any[]) => {
    return children
      .sort((a: any, b: any) => a.properties.sortID - b.properties.sortID)
      .map((child: any) => {
        if (child.children && Array.isArray(child.children)) {
          child.children = sortChildrenRecursively(child.children);
        }
        return child;
      });
  };


  const RollBack = async (key?: any, dragingNode?: any) => {
    setLoading(true);
    const temp = key
      ? loadedNode[key.key]
        ? [...loadedNode[key.key], key]
        : [key]
      : loadedNode[selectedNodeKey];

    let temp2: any;

    temp2 = temp.map((node: any) => {
      return ({
        identifier: node.key,
        // label: node.labels,
      })
    });

    LazyLoadingService.loadClassificationWithPath(temp2)
      .then((res) => {

        setData([res.data]);
        if (key && dragingNode) {
          setLoadedNode((prev: any) => ({ ...prev, [dragingNode.key]: temp }));
        }
        setExpandedKeys((prev: any) => {
          prev = {
            [res.data.key]: true,
          };
          for (let item of temp2) {
            prev[item.identifier] = true;
          }

          return prev;
        });
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const deleteItem = (key: string) => {
    ClassificationsService.nodeInfo(key, labels)
      .then((res) => {
        let removeParams = {
          identifier: res.data.id.toString(),
          label: labels[0],
        };
        ClassificationsService.remove(removeParams)
          .then(() => {
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("Classification Deleted"),
              life: 3000,
            });
            if (res.data.properties.isRoot === true) {
              getClassificationRootAndChildren();
            } else {
              RollBack();
            }
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
            if (res.data.properties.isRoot === true) {
              getClassificationRootAndChildren();
            } else {
              RollBack();
            }
          });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        // getClassification();
        RollBack();
      });
  };


  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => setSubmitted(true)}
          autoFocus
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
        />
      </div>
    );
  };
  const loadOrderedCheckItems = (labels: any, selectedNodeKey: any) => {
    setLoading(true);
    let nodeParams = {
      key: selectedNodeKey,
      labels: labels,
    }

    LazyLoadingService.loadClassification(nodeParams)
      .then((res) => {
        const childrenData = res.data.children.map((child: any) => ({
          ...child.properties,
          id: child.identity.low,
          leaf: child.leaf,
        })).sort((a: any, b: any) => a.sortID - b.sortID).filter((child: any) => child.language == language);
        setOrderedCheckItems(childrenData);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };
  const setActionData = (rowData: Node) => {
    setSelectedNodeKey(rowData.key);
    if (rowData.labels != undefined) {
      const labels = (rowData.labels as any).labels;

      if (labels?.[0] === "Classification") {
        setLabels(["Classification"]);
      } else {
        setLabels([labels?.[0]]);
      }
    }
    else {
      setLabels(["Classification"]);
    }
  }

  useEffect(() => {
    if (showOrderDialog && labels.length > 0 && selectedNodeKey !== null) {
      loadOrderedCheckItems(labels, selectedNodeKey);
    }
  }, [showOrderDialog, labels, selectedNodeKey]);

  const items = [
    {
      label: t("Upload File With Code"),
      icon: "pi pi-upload",
      command: () => {
        navigate("/asset-classifications/fileimportwithcode");
      },
    },
    {
      label: t("Upload File With Code One Level"),
      icon: "pi pi-upload",
      command: () => {
        navigate("/asset-classifications/fileimportwithcodeonelevel");
      },
    },
    {
      label: t("Upload File Without Code"),
      icon: "pi pi-upload",
      command: () => {
        navigate("/asset-classifications/fileimportwithoutcode");
      },
    },
    {
      label: t("Check File"),
      icon: "pi pi-upload",
      command: () => {
        navigate("/asset-classifications/fileimportcheck");
      },
    },
  ];

  const actionTemplate = (rowData: any) => {
    return (
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          icon="pi pi-plus"
          rounded
          onClick={() => {
            setActionData(rowData);
            setAddDia(true);
          }}
        />
        <Button
          type="button"
          icon="pi pi-pencil"
          severity="success"
          rounded
          onClick={() => {
            setActionData(rowData);
            setIsUpdate(true);
            setEditDia(true);
          }} ></Button>

        {rowData.canDelete == true ? (<Button
          type="button"
          icon="pi pi-trash"
          severity="danger"
          rounded
          onClick={() => {
            setActionData(rowData);
            setDelDia(true);
          }}
        />) : ("")}

        <Button
          type="button"
          icon="pi pi-refresh"
          severity="warning"
          rounded
          onClick={() => {
            setShowOrderDialog(true);
          }} ></Button>
      </div>
    );
  };
  const treeTableTagBody = (rowData: Node) => {
    return (
      rowData.tag?.length ? (
        rowData.tag.map((tag: any, index: any) => (
          <span
            key={index}
            style={{
              display: 'inline-block',
              margin: '2px',
              padding: '5px 10px',
              backgroundColor: '#f1f1f1',
              borderRadius: '5px',
              border: '1px solid #ddd',
              fontSize: '14px',
            }} >
            {tag}
          </span>
        ))
      ) : (
        "-"
      ));
  }
  return (
    <div className="container">
      <SignumToolbar
        handleMultipleImport={(event) => menuImport.current.toggle(event)}
        menuImport={menuImport}
        importItems={items}
      />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <TreeTable
              value={data}
              loading={loading}
              header={t("User Classifications")}
              tableStyle={{ minWidth: "30rem" }}
              scrollable
              scrollHeight="calc(91vh - 200px)"
              onExpand={loadOnExpand}
              expandedKeys={expandedKeys}
              onToggle={(e) => {
                setExpandedKeys(e.value);
              }}
              onRowClick={(e) => {
                setSelectedNodeKey(String(e.node.key ?? ""));
                const labels = (e.node as any).labels;
                if (labels?.[0] === "Classification") {
                  setLabels(["Classification"]);
                } else {
                  setLabels([labels?.[0]]);
                }
              }}>

              <Column field="name"
                header={t("Name")}
                expander
                body={(rowData) => rowData.name}
              ></Column>
              <Column
                field="code"
                header={t("Code")}
                body={(rowData) => rowData.code}  ></Column>
              <Column
                field="tag"
                header={t("Tag")}
                body={treeTableTagBody} ></Column>
              <Column field="description" header={t("Description")}
                body={(rowData) => rowData.description}
              ></Column>
              <Column
                field="isActive"
                header={t("Status")}
                body={(rowData) => (
                  <span
                    style={{
                      backgroundColor: rowData.isActive ? 'green' : 'red',
                      color: 'white',
                      padding: '5px 10px',
                      borderRadius: '4px'
                    }} >
                    {rowData.isActive ? t("Active") : t("Inactive")}
                  </span>
                )}
              />
              <Column body={actionTemplate} />
            </TreeTable>
          </div>
        </div>
      </div>

      <ConfirmDialog
        visible={delDia}
        onHide={() => setDelDia(false)}
        message={t("Do you want to delete?")}
        header={t("Delete Confirmation")}
        icon="pi pi-exclamation-triangle"
        acceptLabel={t("Yes")}
        rejectLabel={t("No")}
        accept={() => deleteItem(selectedNodeKey)}
      />
      <Dialog
        header={t("Add New Item")}
        visible={addDia}
        style={{ width: "25vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          setAddDia(false);
        }}
      >
        <ClassificationForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          editDia={editDia}
          getClassification={getClassificationRootAndChildren}
          RollBack={(nodeKey: string) =>
            RollBack({ key: selectedNodeKey }, nodeKey)
          }
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          contactData={data}
          labels={labels}
        />
      </Dialog>
      <Dialog
        header={t("Edit Item")}
        visible={editDia}
        style={{ width: "25vw" }}
        footer={renderFooterEdit}
        onHide={() => {
          setEditDia(false);
        }}
      >
        <ClassificationForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          editDia={editDia}
          getClassification={getClassificationRootAndChildren}
          RollBack={RollBack}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          contactData={data}
          labels={labels}
        />
      </Dialog>

      {loading ? (
        <LoadingIndicatorComponent />
      ) : (
        <ClassificationsOrderDialog
          showOrderDialog={showOrderDialog}
          setShowOrderDialog={setShowOrderDialog}
          checkItemsData={orderedCheckItems}
          setCheckItemsData={setOrderedCheckItems}
          classificationType={classificationType}
          setClassificationType={setClassificationType}
          getClassification={getClassificationRootAndChildren}

        />
      )}
    </div>
  );
};

export default SetAssetClassificationAdmin;