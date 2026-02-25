import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Sidebar } from "primereact/sidebar";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

function ResourceField(props) {
  const [visibleRight, setVisibleRight] = useState(false);
  const [inputList, setInputList] = useState([]);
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

  return (
    <div key={props.index} className="field">
      <div className="formgrid">
        <div className="field">
          <div className="flex justify-content-between">
            <div>
              <h5 className={props.item.rules.required === true ? "required" : ""}>
                {props.item.label ? props.item.label : "Label-Resources"}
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
            <h5 style={{ marginBottom: "0.5em" }}>{t("Label")}</h5>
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

export default ResourceField;
