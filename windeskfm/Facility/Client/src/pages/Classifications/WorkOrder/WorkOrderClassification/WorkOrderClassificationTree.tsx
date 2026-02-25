import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../../../../app/hook";
import { SignumToolbar } from "../../../../components/SignumComponents";
import useToast from "../../../../hooks/useToast";
import ClassificationsService from "../../../../services/workorderclassifications";
import LazyLoadingService from "../../../../services/lazyLoadingWorkorder";
import ClassificationForm from "./Forms/ClassificationForm";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";
import { ClassificationsOrderDialog } from "../../ClassificationsOrderDialog";
import { LoadingIndicatorComponent } from "survey-react-ui";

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
  category?: string;
  labelName?: string;

}

const FacilityClassificationTree = () => {
  const [selectedNodeKey, setSelectedNodeKey] = useState("");
  const [expandedKeys, setExpandedKeys] = useState({});
  const [loadedNode, setLoadedNode] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Node[]>([]);
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState<string[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();
  const [labels, setLabels] = useState<string[]>([]);
  const menuImport = useRef({ current: { toggle: () => { } } } as any);
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const [submitted, setSubmitted] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [orderedCheckItems, setOrderedCheckItems] = useState<any>([]);
  const [classificationType, setClassificationType] = useState("WorkOrder");
  const [labelName, setLabelName] = useState("");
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

      LazyLoadingService.loadClassification(event.node.key, event.node.labels[0])
        .then((res) => {
          setLoadedNode((prev: any) => {
            const sortedChildren = sortChildrenRecursively(res.data.children);
            for (const item of sortedChildren) {
              prev[item.properties.key] = prev[event.node.key]
                ? [...prev[event.node.key], event.node.key]
                : [event.node.key];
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
    const temp = key ? (loadedNode[key] ? [...loadedNode[key], key] : [key]) : loadedNode[selectedNodeKey];

    LazyLoadingService.loadClassificationWithPath(temp)
      .then((res) => {
        setData([res.data]);
        if (key && dragingNode) {
          setLoadedNode((prev: any) => ({ ...prev, [dragingNode]: temp }));
        }
        setExpandedKeys((prev: any) => {
          prev = {
            [res.data.key]: true,
          };
          for (let item of temp) {
            prev[item] = true;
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
        ClassificationsService.remove(res.data.id, labels)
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
            // getClassification();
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


  const loadOrderedCheckItems = (labels: any, selectedNodeKey: any) => {
    setLoading(true);
    LazyLoadingService.loadClassification(selectedNodeKey, labels)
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
        setLabels([labels?.[0] != "Penalty" ? labels?.[0] :labels?.[1]]);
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

  const renderFooterAdd = () => {
    return (
      <div id="AddBox">
        <Button
          id="AddCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
            setName("");
            setCode("");
            setCategory("");
            setTag([]);
            setLabelName("");
          }}
          className="p-button-text"
        />
        <Button id="AddBtn" label={t("Add")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div id="EditBox">
        <Button
          id="EditCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
            setName("");
            setCategory("");
            setCode("");
            setTag([]);
            setLabelName("");
          }}
          className="p-button-text"
        />
        <Button
          id="EditSaveBtn"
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
  const items = [
    {
      label: t("Upload File With Code"),
      icon: "pi pi-upload",
      command: () => {
        navigate("/work-order-classifications/fileimportwithcode");
      },
    },
    {
      label: t("Upload File Without Code"),
      icon: "pi pi-upload",
      command: () => {
        navigate("/work-order-classifications/fileimportwithoutcode");
      },
    },
    {
      label: t("Check File"),
      icon: "pi pi-upload",
      command: () => {
        navigate("/work-order-classifications/fileimportcheck");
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
          }}
        ></Button>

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
    <div className="container" id="ConfirmDeleteBox">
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
              header={t("Work Order Classifications")}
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
              }}
            >
              <Column field="name"
                header={t("Name")}
                expander
                body={(rowData) => rowData.name}
              ></Column>
              <Column field="category"
                header={t("Category")}
               
                body={(rowData) => rowData.category}
              ></Column>
              <Column
                field="code"
                header={t("Code")}
                body={(rowData) => rowData.code}  ></Column>
              <Column
                field="tag"
                header={t("Tag")}
                body={treeTableTagBody}
              ></Column>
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
                    }}
                  >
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
        id="ConfirmDeleteContextMenuConfirmDialog"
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
        id="AddNewItemDialog"
        header={t("Add New Item")}
        visible={addDia}
        style={{ width: "25vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          setName("");
          setCode("");
          setCategory("");
          setTag([]);
          setAddDia(false);
        }}
      >
        <ClassificationForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          editDia={editDia}
          getClassification={getClassificationRootAndChildren}
          RollBack={(nodeKey: string) => RollBack(selectedNodeKey, nodeKey)}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          contactData={data}
          labels={labels}
        />
      </Dialog>
      <Dialog
        id="EditItemDialog"
        header={t("Edit Item")}
        visible={editDia}
        style={{ width: "25vw" }}
        footer={renderFooterEdit}
        onHide={() => {
          setName("");
          setCode("");
          setCategory("");
          setTag([]);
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

export default FacilityClassificationTree;
