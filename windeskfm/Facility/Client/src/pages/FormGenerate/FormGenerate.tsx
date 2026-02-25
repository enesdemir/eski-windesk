import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { MultiSelect } from "primereact/multiselect";
import { ProgressSpinner } from "primereact/progressspinner";
import { RadioButton } from "primereact/radiobutton";
import { TabPanel, TabView } from "primereact/tabview";
import React, { InputHTMLAttributes, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "../../hooks/useToast";
import FormTreeService from "../../services/formTree";
import WorkSpaceFormDataService from "../../services/workSpaceFormData";
import Price from "../FormBuilder/FormComponents/CustomComponents/Price/Price";
import Time from "../FormBuilder/FormComponents/CustomComponents/Time/Time";
import ComponentList from "../FormBuilder/FormComponents/FacilityComponents/ComponentList/ComponentList";
import ContactList from "../FormBuilder/FormComponents/FacilityComponents/ContactList/ContactList";
import FacilityClassificationList from "../FormBuilder/FormComponents/FacilityComponents/FacilityClassificationList/FacilityClassificationList";
import ResourceList from "../FormBuilder/FormComponents/FacilityComponents/ResourceList/ResourceList";
import SpaceList from "../FormBuilder/FormComponents/FacilityComponents/SpaceList/SpaceList";
import SpareList from "../FormBuilder/FormComponents/FacilityComponents/SpareList/SpareList";
import UserList from "../FormBuilder/FormComponents/FacilityComponents/UserList/UserList";
import CheckBoxMultiple from "../FormBuilder/FormComponents/MasterComponents/CheckBoxMultiple/CheckBoxMultiple";
import "./FormGenerate.css";
let language = localStorage.getItem("i18nextLng")?.toString();

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  value: any;
  onChange: any;
  type: any;
  options?: any;
  label2: string;
  label: any;
  otherDataSource: string;
  options2: string[];
  structureParameters: any;
  selectedNodeFormCode: string;
  taskId: string;
  variableName: string;
}

interface Params {
  setShowOpenForm: React.Dispatch<React.SetStateAction<boolean>>;
  taskId: string;
  selectedNodeParentLabel?: string[];
  selectedFormData?: any;
}

const Input = ({ value, onChange, type, ...rest }: InputProps) => {
  switch (type) {
    case "text":
      return (
        <InputText
          className="mt-1"
          placeholder={rest?.placeholder}
          onChange={onChange}
          value={value}
          style={{ width: "100%" }}
        />
      );
    case "numberFloat":
      return (
        <InputText
          className="mt-1"
          type="number"
          placeholder={rest?.placeholder}
          onChange={onChange}
          value={value}
          style={{ width: "100%" }}
        />
      );
    case "numberInteger":
      return (
        <InputNumber
          className="mt-1"
          placeholder={rest?.placeholder}
          onValueChange={onChange}
          value={value}
          mode="decimal"
          useGrouping={false}
          style={{ width: "100%" }}
        />
      );
    case "textarea":
      return (
        <InputTextarea
          className="mt-1"
          placeholder={rest?.placeholder}
          onChange={onChange}
          value={value}
          style={{ width: "100%" }}
        />
      );
    case "radiobutton":
      return rest?.options?.map((e: any, index: any) => {
        return (
          <span key={e.optionsCode} className={index === 0 ? "mt-3" : "mt-3 ml-3"}>
            <RadioButton
              className="mt-2"
              key={e.optionsCode}
              value={e.optionsCode}
              onChange={onChange}
              checked={value === e.optionsCode}
            />
            <label className="ml-2">{e.optionsName}</label>
          </span>
        );
      });
    case "dropdown":
      return (
        <div>
          <Dropdown
            className="mt-1"
            options={rest?.options}
            optionLabel="optionsName"
            optionValue="optionsCode"
            onChange={onChange}
            value={value}
            placeholder={rest?.placeholder}
            style={{ width: "100%" }}
          />
        </div>
      );

    case "dropdown-multiselect":
      return (
        <div>
          <MultiSelect
            className="mt-1"
            options={rest?.options}
            optionLabel="optionsName"
            optionValue="optionsCode"
            onChange={onChange}
            value={value}
            placeholder={rest?.placeholder}
            style={{ width: "100%" }}
          />
        </div>
      );

    case "checkbox":
      return (
        <div>
          <label>{rest?.label2}</label>
          <Checkbox
            className="mt-1 ml-2"
            // label={rest?.label2}
            onChange={(e) => onChange(e.target.checked)}
            checked={value}
          />
        </div>
      );

    case "multicheckbox":
      return (
        <div>
          <CheckBoxMultiple
            selectedNode={value}
            setSelectedNode={onChange}
            placeholder={rest?.placeholder}
            options={rest?.options}
          />
        </div>
      );

    case "date":
      const date1 = new Date(value);
      return (
        <div>
          <Calendar
            className="mt-1"
            dateFormat="dd/mm/yy"
            onChange={onChange}
            locale={language}
            value={date1}
            placeholder={rest?.placeholder}
            showIcon
            style={{ width: "100%" }}
          />
        </div>
      );

    case "price":
      return (
        <Price
          selectedNode={value}
          setSelectedNode={onChange}
          placeholder={rest?.placeholder}
          currency={rest?.otherDataSource}
        />
      );

    case "time":
      return (
        <Time
          selectedNode={value}
          setSelectedNode={onChange}
          placeholder={rest?.placeholder}
          timeFormat={rest?.otherDataSource}
        />
      );

    case "spaceList":
      return (
        <div>
          <SpaceList
            selectedStructureId={value}
            setSelectedStructureId={onChange}
            placeholder={rest?.placeholder}
            structureParameters={rest?.structureParameters}
            selectedNodeFormCode={rest?.selectedNodeFormCode}
            variableName={rest?.variableName}
          />
        </div>
      );

    case "facilityClassificationList":
      return (
        <div>
          <FacilityClassificationList
            selectedClassificationId={value}
            setSelectedClassificationId={onChange}
            placeholder={rest?.placeholder}
            structureParameters={rest?.structureParameters}
            selectedNodeFormCode={rest?.selectedNodeFormCode}
            variableName={rest?.variableName}
          />
        </div>
      );

    case "contactList":
      return (
        <div>
          <ContactList selectedNode={value} setSelectedNode={onChange} placeholder={rest?.placeholder} />
        </div>
      );

    case "componentList":
      return (
        <div>
          <ComponentList
            selectedNode={value}
            setSelectedNode={onChange}
            placeholder={rest?.placeholder}
            typeData={rest?.options2}
          />
        </div>
      );

    case "spareList":
      return (
        <div>
          <SpareList
            selectedNode={value}
            setSelectedNode={onChange}
            placeholder={rest?.placeholder}
            typeData={rest?.options2}
          />
        </div>
      );

    case "resourceList":
      return (
        <div>
          <ResourceList selectedNode={value} setSelectedNode={onChange} placeholder={rest?.placeholder} />
        </div>
      );

    case "userList":
      return (
        <div>
          <UserList selectedNode={value} setSelectedNode={onChange} placeholder={rest?.placeholder} />
        </div>
      );

    default:
      return null;
  }
};

const FormGenerate = ({ setShowOpenForm, taskId, selectedNodeParentLabel, selectedFormData }: Params) => {
  const [items, setItems] = useState([]);
  const [passiveItems, setPassiveItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasFormData, setHasFormData] = useState(false);
  const [hasFormAction, setHasFormAction] = useState(false);
  const [formName, setFormName] = useState("");
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  useEffect(() => {
    let propertiesParams: any = {};
    let formMainLabel;

    let formDataParams: any = {};

    formDataParams = {
      label: selectedNodeParentLabel,
      identifier: taskId,
      code: selectedFormData.formCode,
    };

    (async () => {
      setLoading(true);

      await FormTreeService.findFormMainLabel(selectedFormData.formId)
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

      propertiesParams = {
        label: formMainLabel,
        code: selectedFormData.formCode,
      };

      await FormTreeService.findProperties(propertiesParams)
        .then(async (responsegetProperties) => {
          setFormName(responsegetProperties.data.type.name);

          if (responsegetProperties.data.type.action) {
            setHasFormAction(true);
          }

          const responsegetData = await WorkSpaceFormDataService.findFormData(formDataParams);

          if (Object.keys(responsegetData.data).length > 0) {
            setHasFormData(true);

            const convertedData = responsegetProperties.data.type.children.map(function (item: any) {
              return {
                ...item,
                defaultValue:
                  [responsegetData.data.formData.properties].length > 0
                    ? responsegetData.data.formData.properties[item.variableName.replaceAll(" ", "")]
                      ? responsegetData.data.formData.properties[item.variableName.replaceAll(" ", "")]
                      : item.defaultValue
                    : item.defaultValue,
                type: item.inputType,
                rules: JSON.parse(item.rules),
                // options: item.options.map(function (option: any) {
                //   return { optionsName: option };
                // }),
                options: JSON.parse(item.options),
                structureParameters: JSON.parse(item.structureParameters),
              };
            });

            const activeItems = convertedData.filter((item: any) => {
              return item.isActive === true;
            });
            setItems(activeItems);
            let tempPassiveItems = convertedData.filter((item: any) => {
              return item.isActive === false;
            });

            setPassiveItems(tempPassiveItems);
          } else {
            const convertedData = responsegetProperties.data.type.children.map(function (item: any) {
              return {
                ...item,
                type: item.inputType,
                rules: JSON.parse(item.rules),
                // options: JSON.parse(item.options).map(function (option: any) {
                //   return { optionsName: option };
                // }),
                options: JSON.parse(item.options),
                structureParameters: JSON.parse(item.structureParameters),
              };
            });

            const activeItems = convertedData.filter((item: any) => {
              return item.isActive === true;
            });
            setItems(activeItems);
          }

          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
          setTimeout(() => {
            setShowOpenForm(false);
          }, 2000);
        });
    })();
  }, []);

  const {
    handleSubmit,
    control,
    // unregister,
    // reset,
    formState: { errors },
  } = useForm();

  const onSubmit = (data: any) => {
    data = {
      ...data,
      idLabel: {
        identifier: taskId,
        label: selectedNodeParentLabel,
        code: selectedFormData.formCode,
      },
    };

    if (hasFormData === false) {
      WorkSpaceFormDataService.createFormData(data)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Form Data Created"),
            life: 3000,
          });
          setShowOpenForm(false);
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

    if (hasFormData === true) {
      WorkSpaceFormDataService.updateFormData(data)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Form Data Updated"),
            life: 3000,
          });
          setShowOpenForm(false);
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

  const onSubmitAction = (data: any) => {
    let actionData = {
      typeCode: selectedFormData.formCode,
      typeData: data,
    };

    FormTreeService.makeAction(actionData)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Action Executed"),
          life: 3000,
        });
        setShowOpenForm(false);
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

  return (
    <div className="tabview-demo">
      <TabView>
        <TabPanel header="Active Data">
          <div>
            <form
              onSubmit={hasFormAction === true ? handleSubmit(onSubmitAction) : handleSubmit(onSubmit)}
              className="wrapper"
            >
              {loading === false ? (
                <div>
                  <h4 className="flex justify-content-center">{formName}</h4>
                  {items &&
                    Object.keys(items).map((e: any) => {
                      const { rules, defaultValue, label, variableName }: any = items[e];
                      return (
                        <section key={e}>
                          <h5 className={rules.required === true ? "required" : ""}>{label}</h5>
                          <Controller
                            name={variableName.replaceAll(" ", "")}
                            // name={label}
                            control={control}
                            rules={rules}
                            defaultValue={defaultValue}
                            render={({ field }) => (
                              <Input
                                value={field.value || ""}
                                onChange={field.onChange}
                                {...(items[e] as any)}
                                selectedNodeFormCode={selectedFormData.formCode}
                                taskId={taskId}
                              />
                            )}
                          />
                          {/* {errors[variableName.replaceAll(" ", "")] && (
                              <Error>This field is required</Error>
                            )} */}
                          {errors[variableName]?.type === "required" && (
                            <p style={{ color: "red" }}>{t("This field is required")}</p>
                          )}

                          {errors[variableName]?.type === "minLength" && (
                            <p style={{ color: "red" }}>{t(`This field accepts min ${rules.minLength} characters`)}</p>
                          )}

                          {errors[variableName]?.type === "maxLength" && (
                            <p style={{ color: "red" }}>{t(`This field accepts max ${rules.maxLength} characters`)}</p>
                          )}

                          {errors[variableName]?.type === "min" && (
                            <p style={{ color: "red" }}>{t(`This field accepts min value ${rules.min}`)}</p>
                          )}

                          {errors[variableName]?.type === "max" && (
                            <p style={{ color: "red" }}>{t(`This field accepts max value ${rules.max}`)}</p>
                          )}
                        </section>
                      );
                    })}

                  {items.length > 0 ? (
                    <div className="flex justify-content-end mt-4">
                      <Button
                        label={t("Cancel")}
                        icon="pi pi-times"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowOpenForm(false);
                        }}
                        className="p-button-text mr-2"
                      />
                      <Button label={t("Save")} icon="pi pi-check" autoFocus type="submit" />
                    </div>
                  ) : (
                    <div></div>
                  )}
                </div>
              ) : (
                <div className="flex align-items-center justify-content-center">
                  <ProgressSpinner />
                </div>
              )}
            </form>
          </div>
        </TabPanel>

        <TabPanel header="Passive Data">
          {passiveItems.length > 0 ? (
            <form onSubmit={handleSubmit(onSubmit)} className="wrapper">
              <h4 className="flex justify-content-center">{formName}</h4>
              {passiveItems &&
                Object.keys(passiveItems).map((e: any) => {
                  const { rules, defaultValue, label }: any = passiveItems[e];
                  return (
                    <section key={e}>
                      <h5>{label}</h5>
                      <Controller
                        name={label.replaceAll(" ", "")}
                        // name={label}
                        control={control}
                        rules={rules}
                        defaultValue={defaultValue}
                        render={({ field }) => (
                          <Input
                            value={field.value || ""}
                            // onChange={field.onChange}
                            {...(passiveItems[e] as any)}
                          />
                        )}
                      />
                      {/* {errors[label.replaceAll(" ", "")] && (
                        <Error>This field is required</Error>
                      )} */}
                    </section>
                  );
                })}
            </form>
          ) : (
            <div className="mt-4">
              <h4>There is no passive data</h4>
            </div>
          )}
        </TabPanel>
      </TabView>
    </div>
  );
};

export default FormGenerate;
