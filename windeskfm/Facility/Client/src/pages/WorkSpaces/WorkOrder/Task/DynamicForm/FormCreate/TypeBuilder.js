import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Dialog } from "primereact/dialog";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { DragDropContext } from "react-beautiful-dnd";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { v4 as uuid } from "uuid";

// import Toolbox from "./ToolBox";
// import Toolbox2 from "./ToolBox2";
// import DropZone from "./DropZone";
// import ITEMS from "./Items";
// import ITEMS2 from "./Items2";
// import FormPreview from "../FormPreview/FormPreview";
import useToast from "../../../../../../hooks/useToast";
import FormTreeService from "../../../../../../services/formTree";
import FormPreview from "../../../../../FormBuilder/FormPreview/FormPreview";
import TypeDropZone from "./TypeDropZone";

// let tempData = [
//   {
//     canDelete: true,
//     canDisplay: true,
//     createdAt: "2023-03-06 15:57:41",
//     defaultValue: "",
//     description: "",
//     id: 43,
//     index: 0,
//     inputType: "text",
//     isActive: true,
//     isDeleted: false,
//     key: "826f9697-23ed-4f0c-9caf-5f0a6b31b0cd",
//     label: "Name",
//     label2: "",
//     labels: [
//       "TypeProperty"
//     ],
//     language: "en",
//     options: "[{\"optionsName\":\"\",\"optionsCode\":\"\"}]",
//     options2: [],
//     otherDataSource: "",
//     owner: "atamer",
//     parentParameters: "\"\"",
//     placeholder: "",
//     rules: "{\"required\":false,\"maxLength\":\"\",\"minLength\":\"\",\"min\":null,\"max\":null}",
//     structureParameters: "[]",
//     tag: [
//       "deneme"
//     ],
//     variableDataType: "string",
//     variableName: "Name"
//   },
//   {
//     canDelete: true,
//     canDisplay: true,
//     createdAt: "2023-03-06 15:57:41",
//     defaultValue: "",
//     description: "",
//     id: 66,
//     index: 1,
//     inputType: "spaceList",
//     isActive: true,
//     isDeleted: false,
//     key: "22a2c1e6-5cf1-48ac-b94f-bb55ae4f0865",
//     label: "Space",
//     label2: "",
//     labels: ["TypeProperty"],
//     language: "en",
//     options: '[{"optionsName":"","optionsCode":""}]',
//     options2: [],
//     otherDataSource: "",
//     owner: "atamer",
//     parentParameters: '""',
//     placeholder: "",
//     rules:
//       '{"required":false,"maxLength":"","minLength":"","min":null,"max":null}',
//     structureParameters: "[]",
//     tag: ["deneme"],
//     variableDataType: "string",
//     variableName: "Space",
//   },
//   {
//     canDelete: true,
//     canDisplay: true,
//     createdAt: "2023-03-06 15:57:41",
//     defaultValue: "",
//     description: "",
//     id: 65,
//     index: 2,
//     inputType: "date",
//     isActive: true,
//     isDeleted: false,
//     key: "91bfbcb1-5e18-4063-87c3-055023283270",
//     label: "Start Date",
//     label2: "",
//     labels: [
//       "TypeProperty"
//     ],
//     language: "en",
//     options: "[{\"optionsName\":\"\",\"optionsCode\":\"\"}]",
//     options2: [],
//     otherDataSource: "",
//     owner: "atamer",
//     parentParameters: "\"\"",
//     placeholder: "",
//     rules: "{\"required\":false,\"maxLength\":\"\",\"minLength\":\"\",\"min\":null,\"max\":null}",
//     structureParameters: "[]",
//     tag: [
//       "deneme"
//     ],
//     variableDataType: "string",
//     variableName: "StartDate"
//   }
// ];

function TypeBuilder({
  setShowTypeBuilder,
  showTypeBuilder,
  typeCode,
  typeFormCode,
  typeName,
  typeProperties,
  typeFormName,
}) {
  const [items, setItems] = useState([]);
  const [formName, setFormName] = useState("");
  const [formId, setFormId] = useState("");
  const [label, setLabel] = useState("");
  const [code, setCode] = useState("");
  const [hasProperty, setHasProperty] = useState(false);
  const [visibleFormPreview, setVisibleFormPreview] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation(["common"]);

  console.log("typeProperties", typeProperties);

  useLayoutEffect(() => {
    setFormName(searchParams.get("name"));
    setFormId(searchParams.get("id"));
    setLabel(searchParams.get("label"));
    setCode(searchParams.get("code"));
  }, []);

  useEffect(() => {
    // if (code !== "") {
    //   let params = {};

    //   params = {
    //     label: ["Tasks"],
    //     code: code,
    //   };
    //   FormTreeService.findProperties(params)
    //     .then((res) => {
    //       console.log(res.data);
    //       if (res.data.type.children && res.data.type.children.length > 0) {
    //         setHasProperty(true);
    //       } else {
    //         setHasProperty(false);
    //       }
    //       const convertedData = res.data.type.children.map(function (item) {
    //         return {
    //           ...item,
    //           type: item.inputType,
    //           rules: JSON.parse(item.rules),
    //           // options: item.options.map(function (option) {
    //           //   return { optionsName: option };
    //           // }),
    //           options: JSON.parse(item.options),
    //         };
    //       });

    //       console.log(convertedData);
    //       setItems(convertedData);
    //     })
    //     .catch((err) => {
    //       toast?.current?.show({
    //         severity: "error",
    //         summary: t("Error"),
    //         detail: err.response ? err.response.data.message : err.message,
    //         life: 3000,
    //       });
    //     });
    // }

    // TaskService.findTaskTypeProperties(typeCode)
    //     .then((res) => {
    //       console.log(res.data);
    //       if (res.data.children && res.data.children.length > 0) {
    //         setHasProperty(true);
    //       } else {
    //         setHasProperty(false);
    //       }
    //       const convertedData = res.data.children.map(function (item) {
    //         return {
    //           ...item,
    //           type: item.inputType,
    //           rules: {
    //             required: false,
    //             maxLength: "",
    //             minLength: "",
    //             min: null,
    //             max: null,
    //           },
    //           structureParameters: [],
    //           // rules: JSON.parse(item.rules),
    //           // options: JSON.parse(item.options),
    //         };
    //       });

    //       console.log(convertedData);
    //       setItems(convertedData);
    //     })
    //     .catch((err) => {
    //       toast?.current?.show({
    //         severity: "error",
    //         summary: t("Error"),
    //         detail: err.response ? err.response.data.message : err.message,
    //         life: 3000,
    //       });
    //     });

    const convertedData = typeProperties.map(function (item) {
      return {
        ...item,
        type: item.inputType,
        // rules: {
        //   required: false,
        //   maxLength: "",
        //   minLength: "",
        //   min: null,
        //   max: null,
        // },
        // structureParameters: [],
        // rules: JSON.parse(item.rules),
        // options: JSON.parse(item.options),
      };
    });

    setItems(convertedData);

    // Test için mock data
    // const convertedData = tempData.map(function (item) {
    //   return {
    //     ...item,
    //     type: item.inputType,
    //     rules: JSON.parse(item.rules),
    //     options: JSON.parse(item.options),
    //   };
    // });

    // console.log(convertedData);
    // setItems(convertedData);
  }, [code]);

  const reorder = (list, startIndex, endIndex) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);

    return result;
  };

  // const copy = (
  //   source,
  //   destination,
  //   droppableSource,
  //   droppableDestination,
  //   isBase,
  // ) => {
  //   const sourceClone = Array.from(source);
  //   const destClone = Array.from(destination);
  //   const item = sourceClone[droppableSource.index];

  //   if (isBase) {
  //     destClone.splice(droppableDestination.index, 0, {
  //       type: item.type,
  //       label: "",
  //       defaultValue: "",
  //       rules: {
  //         required: false,
  //         maxLength: "",
  //         minLength: "",
  //         min: null,
  //         max: null,
  //       },
  //       // rules: [false],
  //       tag: ["deneme"],
  //       typeId: uuid(),
  //       key: uuid(),
  //       labelclass: "TypeProperty",
  //       options: [{ optionsName: "", optionsCode: "" }],
  //       options2: [],
  //       isActive: true,
  //       placeholder: "",
  //       label2: "",
  //       index: "",
  //       description: "",
  //       otherDataSource: "",
  //       structureParameters: [],
  //       parentParameters: "",
  //     });
  //   } else {
  //     console.log("Droppable dest ", droppableDestination);
  //   }
  //   return destClone;
  // };

  const onDragEnd = (result) => {
    const { source, destination } = result;

    // dropped outside the list
    if (!destination) {
      return;
    }
    switch (source.droppableId) {
      case destination.droppableId:
        setItems((prevValue) => reorder(prevValue, source.index, destination.index));
        break;
      // case "Toolbox":
      //   setItems(copy(ITEMS, items, source, destination, true));
      //   break;
      // case "Toolbox2":
      //   setItems(copy(ITEMS2, items, source, destination, true));
      //   break;
      default:
        break;
    }
  };

  const createProperty = () => {
    const data = items;
    // console.log(dataNeo4j);
    const dataNeo4j = data.map((item) => {
      return {
        identifierLabelDto: {
          identifier: typeFormCode,
          label: [typeFormName],
          identifier_target: typeCode,
          label_target: ["Tasks"],
          // label: [label],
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
    function hasDuplicates(array) {
      return new Set(array).size !== array.length;
    }
    //property label girili değilse uyarı ver
    if (dataNeo4j.map((item) => item.label).includes("")) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Please fill all the property labels"),
        life: 3000,
      });
    } else {
      //aynı isimde property label varsa uyarı ver
      if (hasDuplicates(dataNeo4j.map((item) => item.label)) === true) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Please fill different property labels"),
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
              setShowTypeBuilder(false);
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
              navigate("/formtree");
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

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Dialog
        header={t("Add Item")}
        visible={showTypeBuilder}
        style={{ width: "35vw", minWidth: "450px" }}
        // footer={renderFooterAdd}
        onHide={() => {
          setShowTypeBuilder(false);
        }}
      >
        <div className="grid">
          {/* <div className="col-2">
          <Toolbox/>
        </div>
        <div className="col-2">
          <Toolbox2 />
        </div> */}
          <div className="col-12">
            <div className="field">
              <h5 className="block">Type Name : {typeName} </h5>
              <div className="flex justify-content-between">
                <div>
                  {/* <Button
                    className="p-button-warning"
                    label="Form Preview"
                    icon="pi pi-book"
                    onClick={() => setVisibleFormPreview(true)}
                  /> */}
                </div>
                <div>
                  <Button
                    label={t("Cancel")}
                    icon="pi pi-times"
                    onClick={() => {
                      setShowTypeBuilder(false);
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
              <TypeDropZone droppableId="form" items={items} setItems={setItems} />
            </Card>
          </div>

          <Dialog
            header={formName}
            visible={visibleFormPreview}
            onHide={() => setVisibleFormPreview(false)}
            breakpoints={{ "960px": "75vw" }}
            style={{ width: "40vw" }}
          >
            <FormPreview items={items} />
          </Dialog>
        </div>
      </Dialog>
    </DragDropContext>
  );
}

export default TypeBuilder;
