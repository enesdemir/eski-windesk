import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { Sidebar } from "primereact/sidebar";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import TypesService from "../../../../../services/types";

function ComponentField(props) {
  const [visibleRight, setVisibleRight] = useState(false);
  const [inputList, setInputList] = useState([]);
  const [typeData, setTypeData] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState(props.item.options2);
  const { t } = useTranslation(["common"]);

  //Form property sıralama indeksi
  useEffect(() => {
    props.setItems((prevValue) => {
      const temp = [...prevValue];
      temp[props.index].index = props.index;
      return temp;
    });
  }, [props.index]);

  useEffect(() => {
    props.setItems((prevValue) => {
      const temp = [...prevValue];
      temp[props.index].options = inputList;
      return temp;
    });
  }, [props.item.options]);

  const getTypes = async () => {
    TypesService.findAll({
      page: 1,
      limit: 1000,
      orderBy: "ASC",
    }).then((res) => {
      let temp = res.data.children?.map((child) => ({
        name: child.name,
        id: child.id,
      }));
      console.log("tempTypes", temp);
      setTypeData(temp);
    });
  };

  useEffect(() => {
    getTypes();
  }, []);

  return (
    <div key={props.index} className="field">
      <div className="formgrid">
        <div className="field">
          <div className="flex justify-content-between">
            <div>
              <h5 className={props.item.rules.required === true ? "required" : ""}>
                {props.item.label ? props.item.label : "Label-Components"}
              </h5>
            </div>
            <div>
              {!props.item.id && props.item.id !== 0 ? (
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
                          temp[props.index].isActive = !temp[props.index].isActive;
                          return temp;
                        });
                      }}
                      checked={props.item.isActive}
                    ></Checkbox>
                    {props.item.isActive === true ? (
                      <span className="mr-2 font-bold text-lg">{t("Active")}</span>
                    ) : (
                      <span className="mr-2 font-bold text-lg">{t("Passive")}</span>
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
          </div>
          <Dropdown disabled placeholder={props.item.placeholder} style={{ width: "40%" }} />
        </div>
      </div>

      <Sidebar visible={visibleRight} position="right" style={{ width: "25%" }} onHide={() => setVisibleRight(false)}>
        <div className="formgrid grid mt-6">
          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>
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
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Variable Name")}
            </h5>
            <InputText
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].variableName = e.target.value;
                  return temp;
                });
              }}
              value={props.item.variableName}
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

          {/* <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Endpoint URL")}</h5>
            <InputText
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].otherDataSource = e.target.value;
                  return temp;
                });
              }}
              value={props.item.otherDataSource}
              style={{ width: "100%" }}
            />
          </div> */}

          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Types")}</h5>
            <MultiSelect
              value={selectedTypes}
              options={typeData}
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].options2 = e.value;
                  return temp;
                });
                setSelectedTypes(e.value);
              }}
              optionLabel="name"
              optionValue="id"
              placeholder={t("Select Type")}
              display="chip"
              filter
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

export default ComponentField;
