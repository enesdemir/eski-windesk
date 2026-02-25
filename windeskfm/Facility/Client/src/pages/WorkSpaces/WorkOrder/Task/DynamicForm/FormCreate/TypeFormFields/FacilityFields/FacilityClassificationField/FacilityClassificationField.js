import { yupResolver } from "@hookform/resolvers/yup";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Sidebar } from "primereact/sidebar";
import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../../../../../../../hooks/useToast";
import ClassificationService from "../../../../../../../../../services/classificationListWinform";

function FacilityClassificationField(props) {
  const [visibleRight, setVisibleRight] = useState(false);
  const [classificationRootData, setClassificationRootData] = useState([]);
  const [classificationData, setClassificationData] = useState([]);
  const [data, setData] = useState();
  const [selectedClassification, setSelectedClassification] = useState(null);
  const [expandedKeys, setExpandedKeys] = useState({});
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [selectedClassificationRoot, setSelectedClassificationRoot] = useState();
  const [selectedClassificationRootLabel, setSelectedClassificationRootLabel] = useState();

  const schema = yup.object({
    // spaceKey: yup.string().required(t("This field is required.")),
  });

  const {
    // register,
    // handleSubmit,
    // watch,
    // setValue,
    // formState: { errors, isDirty },
    // control,
    // reset,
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

  const getClassificationRoots = async () => {
    ClassificationService.findClassification().then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.children || []));
      fixNodes(temp);
      setClassificationRootData(temp);
    });
  };

  const getClassifications = async () => {
    ClassificationService.findClassificationByLabel(selectedClassificationRootLabel).then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.children || []));
      fixNodes(temp);
      setClassificationData(temp);
    });
  };

  const loadOnExpand = (event) => {
    if (!event.node.children) {
      let nodeParameters = {};
      console.log("event.node", event.node);
      nodeParameters = {
        id: event.node.id.toString(),
        rootLabels: event.node.labels,
      };

      event.node.icon = "pi pi-spin pi-spinner";
      setClassificationData([...classificationData]);

      ClassificationService.lazyLoadById(nodeParameters)
        .then((res) => {
          event.node.children = res.data.children.map((child) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
            label: child.name,
          }));

          delete event.node.icon;
          setClassificationData([...classificationData]);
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
    getClassificationRoots();
  }, []);

  useEffect(() => {
    console.log("selectedClassificationRootLabel", selectedClassificationRootLabel);
    if (selectedClassificationRootLabel) {
      getClassifications();
    }
  }, [selectedClassificationRootLabel]);

  useEffect(() => {
    if (props.item.parentParameters.length > 0) {
      if (typeof props.item.parentParameters === "string") {
        props.item.parentParameters = JSON.parse(props.item.parentParameters);
      }
      setSelectedClassificationRoot(props.item.parentParameters[0]);
    }

    if (props.item.structureParameters.length > 0) {
      if (typeof props.item.structureParameters === "string") {
        props.item.structureParameters = JSON.parse(props.item.structureParameters);
      }

      console.log("props.item.structureParameters", props.item.structureParameters);

      let idsLabels = props.item.structureParameters;
      idsLabels = idsLabels.map((item) => {
        console.log("item", item);
        // return {
        //   identifier: item.identifier.toString(),
        //   label: item.label[0],
        // };
        return {
          identifier: item.identifier_target.toString(),
          label: item.label_target[0],
        };
      });

      let nodeParameters = {
        idsLabels,
      };

      ClassificationService.lazyLoadByPathMaster(nodeParameters)
        .then((res) => {
          console.log(res.data);
          let temp = JSON.parse(JSON.stringify(res.data.children || []));
          fixNodes(temp);
          setClassificationData(temp);
          setExpandedKeys(res.data.selectedPath);
          setSelectedClassification(res.data.selectedNode);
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

  //Form property sıralama indeksi
  useEffect(() => {
    props.setItems((prevValue) => {
      const temp = [...prevValue];
      temp[props.index].index = props.index;
      return temp;
    });
  }, [props.index]);

  return (
    <div key={props.index} className="field">
      <div className="formgrid">
        <div className="field">
          {/* <div className="flex justify-content-between">
            <div>
              <h5
                className={props.item.rules.required === true ? "required" : ""}
              >
                {props.item.label
                  ? props.item.label
                  : `Label-${props.item.type.toUpperCase()}`}
              </h5>
            </div>
            <div>
              {!props.item.id ? (
                <div>
                  <Button
                    className="p-button-rounded p-button-sm p-button-success ml-3"
                    icon="pi pi-pencil"
                    onClick={() => setVisibleRight(true)}
                  />
                  <Button
                    icon="pi pi-trash"
                    className="p-button-rounded p-button-danger ml-2"
                    onClick={() => {
                      const list = [...props.items];
                      list.splice(props.index, 1);
                      props.setItems(list);
                    }}
                  />
                </div>
              ) : (
                <div className="flex">
                  <div className="mt-2">
                    <Checkbox
                      className="mr-2"
                      inputId="cbIsActive"
                      onChange={(e) => {
                        props.setItems((prevValue) => {
                          const temp = [...prevValue];
                          temp[props.index].isActive =
                            !temp[props.index].isActive;
                          return temp;
                        });
                      }}
                      checked={props.item.isActive}
                    ></Checkbox>
                    {props.item.isActive === true ? (
                      <span className="mr-2 font-bold text-lg">
                        {t("Active")}
                      </span>
                    ) : (
                      <span className="mr-2 font-bold text-lg">
                        {t("Passive")}
                      </span>
                    )}
                  </div>
                  <div>
                    <Button
                      className="p-button-rounded p-button-sm p-button-success ml-3"
                      icon="pi pi-pencil"
                      onClick={() => setVisibleRight(true)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div> */}

          <h5 className={props.item.rules.required === true ? "required" : ""}>
            {props.item.label ? props.item.label : `Label-${props.item.type.toUpperCase()}`}
          </h5>

          <Dropdown disabled placeholder={props.item.placeholder} style={{ width: "75%" }} />
        </div>
      </div>

      <Sidebar visible={visibleRight} position="right" style={{ width: "25%" }} onHide={() => setVisibleRight(false)}>
        <div className="formgrid grid mt-6">
          <div className="field col-12">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Label")}
            </h5>
            <InputText
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].label = e.target.value;
                  return temp;
                });
              }}
              value={props.item.label}
              style={{ width: "100%" }}
            />
          </div>

          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Placeholder")}</h5>
            <InputText
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].placeholder = e.target.value;
                  return temp;
                });
              }}
              value={props.item.placeholder}
              style={{ width: "100%" }}
            />
          </div>

          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Classification Root")}</h5>
            <Dropdown
              value={selectedClassificationRoot}
              options={classificationRootData}
              optionLabel="name"
              onChange={(e) => {
                console.log(e);
                setSelectedClassificationRoot(e.value);
                setSelectedClassificationRootLabel(e.value.label);
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].parentParameters = [...temp[props.index].parentParameters, e.value];
                  console.log(temp);
                  return temp;
                });
              }}
              style={{ width: "100%" }}
            />
          </div>

          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Classification")}</h5>
            <TreeSelect
              className="mt-1"
              options={classificationData || []}
              selectionMode="multiple"
              onNodeExpand={loadOnExpand}
              expandedKeys={expandedKeys}
              onToggle={(e) => {
                setExpandedKeys(e.value);
              }}
              onNodeSelect={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].structureParameters = [
                    ...temp[props.index].structureParameters,
                    {
                      // label: e.node.labels,
                      // identifier: e.node.id,
                      label: [selectedClassificationRoot.label],
                      identifier: selectedClassificationRoot.id,
                      label_target: e.node.labels,
                      identifier_target: e.node.id,
                    },
                  ];
                  console.log(temp);
                  return temp;
                });
              }}
              onNodeUnselect={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].structureParameters = [
                    ...temp[props.index].structureParameters.filter((item) => item.identifier_target !== e.node.id),
                  ];
                  console.log(temp);
                  return temp;
                });
              }}
              value={selectedClassification}
              onChange={(e) => {
                setSelectedClassification(e.value);
              }}
              metaKeySelection={false}
              placeholder={t("Select")}
              style={{ width: "100%" }}
            />
          </div>

          <div className="field col-12">
            <Checkbox
              inputId="cb1"
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].rules.required = !temp[props.index].rules.required;
                  return temp;
                });
              }}
              checked={props.item.rules.required}
            ></Checkbox>
            <span className="ml-3 font-semibold text-xl">Required</span>
          </div>
        </div>
      </Sidebar>
    </div>
  );
}

export default FacilityClassificationField;
