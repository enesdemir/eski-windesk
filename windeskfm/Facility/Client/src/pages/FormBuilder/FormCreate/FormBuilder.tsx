import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Dialog } from "primereact/dialog";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { DragDropContext } from "react-beautiful-dnd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { v4 as uuid } from "uuid";

import useToast from "../../../hooks/useToast";
import FormTreeService from "../../../services/formTree";
import EditFormActions from "../FormActions/EditFormActions";
import FormActions from "../FormActions/FormActions";
import FormPreview from "../FormPreview/FormPreview";
import DropZone from "./DropZone";
import ITEMS from "./Items";
import ITEMS2 from "./Items2";
import Toolbox from "./ToolBox";
import Toolbox2 from "./ToolBox2";

interface Params {
  selectedNodeData: any;
  setShowFormFields: React.Dispatch<React.SetStateAction<boolean>>;
}

function FormBuilder({ selectedNodeData, setShowFormFields }: Params) {
  const [items, setItems] = useState<any>([]);
  const [hasProperty, setHasProperty] = useState(false);
  const [visibleFormPreview, setVisibleFormPreview] = useState(false);
  const [showFormActions, setShowFormActions] = useState(false);
  const [hasFormAction, setHasFormAction] = useState(false);
  const [formActionData, setFormActionData] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    if (selectedNodeData.code !== "") {
      let params: any = {};
      let formId = selectedNodeData._id.low;
      let formMainLabel;

      (async () => {
        await FormTreeService.findFormMainLabel(formId)
          .then((res) => {
            formMainLabel = res.data;
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });

        params = {
          label: formMainLabel,
          code: selectedNodeData.code,
        };
        await FormTreeService.findProperties(params)
          .then((res) => {
            // Form Fields Check
            if (res.data.type.children && res.data.type.children.length > 0) {
              setHasProperty(true);
            } else {
              setHasProperty(false);
            }
            // Form Actions Check
            // if (res.data.type.action) {
            //   setHasFormAction(true);
            //   setFormActionData(res.data.type.action.properties);
            // } else {
            //   setHasFormAction(false);
            // }
            console.log("res.data.type", res.data.type);

            const convertedData = res.data.type.children.map(function (item: any) {
              return {
                ...item,
                type: item.inputType,
                rules: JSON.parse(item.rules),
                // options: item.options.map(function (option) {
                //   return { optionsName: option };
                // }),
                options: JSON.parse(item.options),
              };
            });
            setItems(convertedData);
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });
      })();
    }
  }, [selectedNodeData.code]);

  const reorder = (list: any, startIndex: any, endIndex: any) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);

    return result;
  };

  const copy = (source: any, destination: any, droppableSource: any, droppableDestination: any, isBase: any) => {
    const sourceClone = Array.from(source);
    const destClone = Array.from(destination);
    const item: any = sourceClone[droppableSource.index];

    if (isBase) {
      destClone.splice(droppableDestination.index, 0, {
        type: item.type,
        label: "",
        defaultValue: "",
        rules: {
          required: false,
          maxLength: "",
          minLength: "",
          min: null,
          max: null,
        },
        // rules: [false],
        tag: ["deneme"],
        typeId: uuid(),
        key: uuid(),
        labelclass: "TypeProperty",
        options: [{ optionsName: "", optionsCode: "" }],
        options2: [],
        isActive: true,
        placeholder: "",
        label2: "",
        index: "",
        description: "",
        otherDataSource: "",
        structureParameters: [],
        parentParameters: "",
      });
    } else {
      console.log("Droppable dest ", droppableDestination);
    }
    return destClone;
  };

  const onDragEnd = (result: any) => {
    const { source, destination } = result;

    // dropped outside the list
    if (!destination) {
      return;
    }
    switch (source.droppableId) {
      case destination.droppableId:
        setItems((prevValue: any) => reorder(prevValue, source.index, destination.index));
        break;
      case "Toolbox":
        setItems(copy(ITEMS, items, source, destination, true));
        break;
      case "Toolbox2":
        setItems(copy(ITEMS2, items, source, destination, true));
        break;
      default:
        break;
    }
  };

  const createProperty = () => {
    const data = items;
    const dataNeo4j: any = data.map((item: any) => {
      return {
        identifierLabelDto: {
          identifier: selectedNodeData._id.low,
          label: [selectedNodeData._type],
        },
        label: item.label,
        variableDataType: "string",
        inputType: item.type,
        otherDataSource: item.otherDataSource,
        tag: item.tag,
        defaultValue: item.defaultValue,
        rules: JSON.stringify(item.rules),
        options: JSON.stringify(item.options),
        options2: item.options2,
        isActive: item.isActive,
        placeholder: item.placeholder,
        label2: item.label2,
        index: item.index,
        description: item.description,
        variableName: item.variableName,
        structureParameters: JSON.stringify(item.structureParameters),
        parentParameters: JSON.stringify(item.parentParameters),
      };
    });

    //array'de tekrar eden elaman varsa true dönüyor
    function hasDuplicates(array: any) {
      return new Set(array).size !== array.length;
    }
    //property label girili değilse uyarı ver
    if (dataNeo4j.map((item: any) => item.variableName).includes("")) {
      toast?.current?.show({
        severity: "info",
        summary: "Info Message",
        detail: t("Please fill all the variable names"),
        life: 3000,
      });
    } else {
      //aynı isimde property label varsa uyarı ver
      if (hasDuplicates(dataNeo4j.map((item: any) => item.variableName)) === true) {
        toast?.current?.show({
          severity: "info",
          summary: "Info Message",
          detail: t("Please fill different variable names"),
          life: 3000,
        });
      } else {
        if (dataNeo4j.length > 0 && hasProperty === false) {
          FormTreeService.createProperty(dataNeo4j)
            .then((res) => {
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("Form Properties Created"),
                life: 3000,
              });
              setShowFormFields(false);
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
            });
        } else if (dataNeo4j.length > 0 && hasProperty === true) {
          FormTreeService.updateProperty(dataNeo4j)
            .then((res) => {
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("Form Properties Updated"),
                life: 3000,
              });
              setShowFormFields(false);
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
      }
    }
  };

  const getFormActions = async () => {
    let params: any = {};
    let formId = selectedNodeData._id.low;
    let formMainLabel;
    await FormTreeService.findFormMainLabel(formId)
      .then((res) => {
        formMainLabel = res.data;
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });

    params = {
      label: formMainLabel,
      code: selectedNodeData.code,
    };
    await FormTreeService.findProperties(params).then((res) => {
      // Form Actions Check
      if (res.data.type.action) {
        setHasFormAction(true);
        setFormActionData(res.data.type.action.properties);
      } else {
        setHasFormAction(false);
      }
      setShowFormActions(true);
      console.log("res.data.type", res.data.type);
    });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      {/* <Dialog
        header={t("Form Actions")}
        visible={showFormActions}
        position={"right"}
        modal={false}
        style={{ width: "25%", height: "100vh" }}
        // footer={renderFooter('displayPosition')}
        onHide={() => setShowFormActions(false)}
        draggable={false}
        resizable={false}
        blockScroll={true}
      >
        <FormActions
        showFormActions={showFormActions}
        setShowFormActions={setShowFormActions}
        />
      </Dialog>       */}

      {showFormActions === true && (
        <FormActions
          showFormActions={showFormActions}
          setShowFormActions={setShowFormActions}
          typeCode={selectedNodeData.code}
          formActionData={formActionData}
        />
      )}

      {showFormActions === true && hasFormAction === true && (
        <EditFormActions
          showFormActions={showFormActions}
          setShowFormActions={setShowFormActions}
          typeCode={selectedNodeData.code}
          formActionData={formActionData}
        />
      )}

      <div className="grid">
        <div className="col-3">
          <TabView renderActiveOnly={false}>
            <TabPanel header={t("Basic Elements")}>
              <Toolbox />
            </TabPanel>
            <TabPanel header={t("Advanced Elements")}>
              <Toolbox2 />
            </TabPanel>
          </TabView>
        </div>
        {/* <div className="col-2">
          <Toolbox2 />
        </div> */}
        <div className="col-7">
          <div className="field">
            <h5 className="block">Form Name : {selectedNodeData.name} </h5>
            <div className="flex justify-content-between">
              <div>
                <Button
                  className="p-button-warning"
                  label="Form Preview"
                  icon="pi pi-book"
                  onClick={() => setVisibleFormPreview(true)}
                />
                <Button
                  className="p-button-info ml-2"
                  label={t("Form Actions")}
                  icon="pi pi-arrow-right-arrow-left"
                  onClick={() => {
                    getFormActions();
                  }}
                />
              </div>
              <div>
                <Button
                  label={t("Cancel")}
                  icon="pi pi-times"
                  onClick={() => {
                    // navigate("/formtree");
                    setShowFormFields(false);
                  }}
                  className="p-button-text mr-2"
                />
                <Button
                  label={t("Save")}
                  icon="pi pi-check"
                  onClick={() => {
                    createProperty();
                  }}
                  autoFocus
                />
              </div>
            </div>
          </div>
          <Card style={{ overflow: "auto", height: "70vh" }}>
            <DropZone droppableId="form" items={items} setItems={setItems} />
          </Card>
        </div>

        <Dialog
          header={selectedNodeData.name}
          visible={visibleFormPreview}
          onHide={() => setVisibleFormPreview(false)}
          breakpoints={{ "960px": "75vw" }}
          style={{ width: "40vw" }}
        >
          <FormPreview items={items} />
        </Dialog>
      </div>
    </DragDropContext>
  );
}

export default FormBuilder;
