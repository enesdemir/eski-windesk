import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { Sidebar } from "primereact/sidebar";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

function DropDownMultipleField(props) {
  const [visibleRight, setVisibleRight] = useState(false);
  const [visibleOptions, setVisibleOptions] = useState(false);
  const { t } = useTranslation(["common"]);

  //Form property sıralama indeksi
  useEffect(() => {
    props.setItems((prevValue) => {
      const temp = [...prevValue];
      temp[props.index].index = props.index;
      return temp;
    });
  }, [props.index]);

  const renderFooter2 = (name) => {
    return (
      <div>
        <Button label="Cancel" icon="pi pi-times" onClick={() => setVisibleOptions(false)} className="p-button-text" />
        <Button
          label="Save"
          icon="pi pi-check"
          onClick={async () => {
            await props.setItems((prevValue) => {
              const temp = [...prevValue];
              temp[props.index].options = inputList;
              return temp;
            });
            await setVisibleOptions(false);
          }}
          autoFocus
        />
      </div>
    );
  };
  const [inputList, setInputList] = useState([]);
  console.log(props.item.options);
  useEffect(() => {
    setInputList(props.item.options);
  }, [props.item.options]);

  // handle input change
  const handleInputChange = (e, index) => {
    const { name, value } = e.target;
    const list = [...inputList];
    list[index][name] = value;
    setInputList(list);
  };

  // handle click event of the Remove button
  const handleRemoveClick = (index) => {
    const list = [...inputList];
    list.splice(index, 1);
    setInputList(list);
  };

  // handle click event of the Add button
  const handleAddClick = () => {
    setInputList([...inputList, { optionsName: "", optionsCode: "" }]);
  };
  return (
    <div key={props.index} className="field">
      <div className="formgrid">
        <div className="field">
          <div className="flex justify-content-between">
            <div>
              <h5 className={props.item.rules.required === true ? "required" : ""}>
                {props.item.label ? props.item.label : "Label-DropDown Multiselect"}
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
          <Dropdown disabled placeholder={props.item.placeholder} style={{ width: "40%" }} />
        </div>
      </div>

      <Sidebar
        visible={visibleRight}
        position="right"
        style={{ width: "25%" }}
        onHide={() => setVisibleRight(false)}
        blockScroll={true}
      >
        <h3>Property Settings</h3>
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
            <h5 style={{ marginBottom: "0.5em" }}>{t("Default Value")}</h5>
            {/* <InputText
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].defaultValue = e.target.value;
                  return temp;
                });
              }}
              value={props.item.defaultValue}
              style={{ width: "100%" }}
            /> */}
            <MultiSelect
              options={inputList}
              optionLabel="optionsName"
              optionValue="optionsCode"
              onChange={(e) => {
                props.setItems((prevValue) => {
                  const temp = [...prevValue];
                  temp[props.index].defaultValue = e.value;
                  return temp;
                });
              }}
              value={props.item.defaultValue}
              style={{ width: "100%" }}
            />
          </div>

          <div className="field col-12">
            <Checkbox
              inputId="cb3"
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

        <div className="mt-4 flex justify-content-between">
          <Button
            className="p-button-secondary"
            label="Options"
            // icon="pi pi-external-link"
            onClick={() => setVisibleOptions(true)}
          />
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
                temp[props.index].rules.required = false;
                return temp;
              });
            }}
            autoFocus
          />
        </div>
      </Sidebar>

      <Dialog
        header="Options"
        visible={visibleOptions}
        onHide={() => setVisibleOptions(false)}
        style={{ width: "40vw" }}
        footer={renderFooter2("displayResponsive2")}
      >
        {console.log(inputList)}
        {inputList?.map((x, i) => {
          return (
            <div key={i} className="formgrid grid">
              <div className="field col-12 md:col-4">
                <InputText
                  name="optionsName"
                  placeholder="Enter Option Name"
                  value={x.optionsName}
                  onChange={(e) => handleInputChange(e, i)}
                  style={{ width: "100%" }}
                />
              </div>
              <div className="col-12 md:col-4">
                <InputText
                  name="optionsCode"
                  className="ml-3"
                  placeholder="Enter Option Code"
                  value={x.optionsCode}
                  onChange={(e) => handleInputChange(e, i)}
                  style={{ width: "100%" }}
                />
              </div>

              <div className="col-12 md:col-4">
                {inputList.length !== 1 && (
                  <Button
                    className="p-button-rounded p-button-danger ml-3"
                    icon="pi pi-trash"
                    onClick={() => handleRemoveClick(i)}
                  ></Button>
                )}
                {inputList.length - 1 === i && (
                  <Button
                    className="p-button-rounded p-button-success ml-2"
                    icon="pi pi-plus"
                    onClick={handleAddClick}
                  ></Button>
                )}
              </div>
            </div>
          );
        })}
        {/* <div style={{ marginTop: 20 }}>{JSON.stringify(inputList)}</div> */}
      </Dialog>
    </div>
  );
}

export default DropDownMultipleField;
