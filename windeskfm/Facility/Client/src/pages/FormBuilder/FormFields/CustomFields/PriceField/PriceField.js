import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Sidebar } from "primereact/sidebar";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const currencyCategory = [
  { name: "TRY", code: "TRY" },
  { name: "USD", code: "USD" },
  { name: "EUR", code: "EUR" },
];

function CurrencyField(props) {
  const [visibleRight, setVisibleRight] = useState(false);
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
    if (props.item.label === "") {
      props.item.label = "Amount";
    }
  }, [props.item.label]);

  useEffect(() => {
    if (props.item.otherDataSource === "") {
      props.item.otherDataSource = "TRY";
    }
  }, [props.item.otherDataSource]);

  useEffect(() => {
    if (props.item.label === "") {
      props.item.defaultValue = 0;
    }
  }, [props.item.defaultValue]);

  return (
    <div key={props.index} className="field">
      <Sidebar visible={visibleRight} position="right" style={{ width: "25%" }} onHide={() => setVisibleRight(false)}>
        <h3>Property Settings</h3>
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

          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Default Value")}</h5>
            <InputNumber
              value={props.item.defaultValue}
              onChange={(e) => {
                console.log(e);
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].defaultValue = e.value;
                  return temp;
                });
              }}
              mode="currency"
              currency={props.item.otherDataSource || "TRY"}
              style={{ width: "100%" }}
            />
          </div>

          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Minimum Value")}</h5>
            <InputNumber
              value={props.item.rules.min}
              onChange={(e) => {
                console.log(e);
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].rules.min = e.value;
                  return temp;
                });
              }}
              mode="currency"
              currency={props.item.otherDataSource || "TRY"}
              style={{ width: "100%" }}
            />
          </div>

          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Maximum Value")}</h5>
            <InputNumber
              value={props.item.rules.max}
              onChange={(e) => {
                console.log(e);
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].rules.max = e.value;
                  return temp;
                });
              }}
              mode="currency"
              currency={props.item.otherDataSource || "TRY"}
              style={{ width: "100%" }}
            />
          </div>

          <div className="field col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Currency")}</h5>
            <Dropdown
              value={props.item.otherDataSource}
              options={currencyCategory}
              optionLabel="name"
              optionValue="code"
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].otherDataSource = e.target.value;
                  return temp;
                });
              }}
              placeholder={t("Select Category")}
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

        <div className="mt-4 flex justify-content-end">
          <Button
            label="Clear Fields"
            className="p-button-secondary"
            icon="pi pi-delete-left"
            onClick={() => {
              props.setItems((prevValue) => {
                const temp = [...prevValue];
                temp[props.index].label = "";
                temp[props.index].placeholder = "";
                temp[props.index].defaultValue = "";
                temp[props.index].rules.min = "";
                temp[props.index].rules.max = "";
                temp[props.index].rules.required = false;
                return temp;
              });
            }}
            autoFocus
          />
        </div>
      </Sidebar>

      {/* <InputText disabled placeholder={props.item.label ? props.item.label :"Text"} style={{ width: 250 }} /> */}
      <div className="formgrid">
        <div className="field">
          <div className="flex justify-content-between">
            <div>
              <h5 className={props.item.rules.required === true ? "required" : ""}>
                {props.item.label ? props.item.label : "Label-Price"}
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
                      inputId="cb11"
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

          <InputNumber
            disabled
            placeholder={props.item.placeholder}
            value={props.item.defaultValue || 0}
            mode="currency"
            currency={props.item.otherDataSource || "TRY"}
            style={{ width: "40%" }}
          />
        </div>
      </div>
    </div>
  );
}

export default CurrencyField;
