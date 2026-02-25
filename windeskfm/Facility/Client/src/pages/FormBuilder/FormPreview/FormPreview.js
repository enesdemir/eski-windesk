import { Calendar } from "primereact/calendar";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { MultiSelect } from "primereact/multiselect";
import { RadioButton } from "primereact/radiobutton";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import Price from "../FormComponents/CustomComponents/Price/Price";
import Time from "../FormComponents/CustomComponents/Time/Time";
import ComponentList from "../FormComponents/FacilityComponents/ComponentList/ComponentList";
import ContactComponent from "../FormComponents/FacilityComponents/ContactList/ContactList";
import FacilityClassificationList from "../FormComponents/FacilityComponents/FacilityClassificationList/FacilityClassificationList";
import ResourceList from "../FormComponents/FacilityComponents/ResourceList/ResourceList";
import SpaceComponent from "../FormComponents/FacilityComponents/SpaceList/SpaceList";
import SpareList from "../FormComponents/FacilityComponents/SpareList/SpareList";
import UserList from "../FormComponents/FacilityComponents/UserList/UserList";
import CheckBoxMultiple from "../FormComponents/MasterComponents/CheckBoxMultiple/CheckBoxMultiple";
import "./FormPreview.css";

const Error = ({ children }) => <p style={{ color: "red" }}>{children}</p>;
const Input = ({ value, onChange, type, ...rest }) => {
  // const optionsList = rest?.options?.map((item) => {
  //   return item?.optionsName;
  // });
  // var merged = [].concat.apply([], optionsList);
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
      return rest?.options?.map((e, index) => {
        return (
          <span key={e} className={index === 0 ? "mt-3" : "mt-3 ml-3"}>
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
            type="checkbox"
            label={rest?.label2}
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
      return (
        <div>
          <Calendar
            className="mt-1"
            label={rest?.checkboxLabel}
            onChange={onChange}
            value={value}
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
          <SpaceComponent
            selectedStructureId={value}
            setSelectedStructureId={onChange}
            placeholder={rest?.placeholder}
            structureParameters={rest?.structureParameters}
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
          <ContactComponent selectedNode={value} setSelectedNode={onChange} placeholder={rest?.placeholder} />
        </div>
      );

    case "componentList":
      return (
        <div>
          <ComponentList
            selectedNode={value}
            setSelectedNode={onChange}
            placeholder={rest?.placeholder}
            url={rest?.otherDataSource}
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
          <ResourceList
            selectedNode={value}
            setSelectedNode={onChange}
            placeholder={rest?.placeholder}
            typeData={rest?.options2}
          />
        </div>
      );

    case "userList":
      return (
        <div>
          <UserList
            selectedNode={value}
            setSelectedNode={onChange}
            placeholder={rest?.placeholder}
            typeData={rest?.options2}
          />
        </div>
      );

    default:
      return null;
  }
};

const FormPreview = (props) => {
  const [items, setItems] = useState([]);


  useEffect(() => {
    const activeItems = props.items.filter((item) => {
      return item.isActive === true;
    });
    setItems(activeItems);
  }, []);

  const {
    handleSubmit,
    control,
    // watch,
    // unregister,
    // reset,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => {};

  return (
    <div>
      {items && (
        <form onSubmit={handleSubmit(onSubmit)} className="wrapper">
          {items &&
            Object.keys(items).map((e) => {
              const { rules, defaultValue, label } = items[e];
              return (
                <section key={e}>
                  <h5 className={rules.required === true ? "required" : ""}>{label}</h5>
                  <Controller
                    name={label.replaceAll(" ", "")}
                    control={control}
                    rules={rules}
                    defaultValue={defaultValue}
                    render={({ field }) => (
                      <div>
                        <Input value={field.value || ""} onChange={field.onChange} {...items[e]} />
                      </div>
                    )}
                  />
                  {errors[label] && <Error>This field is required</Error>}
                </section>
              );
            })}
        </form>
      )}
    </div>
  );
};

export default FormPreview;
