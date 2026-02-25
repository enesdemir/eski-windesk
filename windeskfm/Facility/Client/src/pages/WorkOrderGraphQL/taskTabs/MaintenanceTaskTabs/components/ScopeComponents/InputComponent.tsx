import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { RadioButton } from "primereact/radiobutton";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import "./TextAreaCustomStyle.css";

interface InputComponentProps {
  onChange?: any;
  type: string;
  value: any;
  saveItem: () => void;
  disabled?: boolean;
}

export const InputComponent = ({ onChange, type, value, saveItem, disabled }: InputComponentProps) => {
  const { t } = useTranslation(["common"]);

  const saveValue = () => {
    if (value !== undefined && value !== null && value !== "") {
      saveItem();
    }
  };


  switch (type) { 
    case "TEXT":
      return (
        <InputTextarea
          autoResize
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
          }}
          rows={1}
          cols={10}
          className="textarea-custom-style"
          style={{
            width: '100%',
            maxHeight: '3rem',
          }}
          onBlur={saveValue}
          disabled={disabled}
          draggable={false}
        />
      );
    case "NUMBER":
      return (
        <InputText
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type="number"
          style={{ width: "100%" }}
          onBlur={saveValue}
          disabled={disabled}
        />
      );
    case "DATE":
      return (
        <Calendar
          value={value}
          onChange={(e: any) => onChange(e.value)}
          showTime
          hourFormat="24"
          style={{ width: "100%" }}
          onHide={saveValue}
          disabled={disabled}
          dateFormat="dd/mm/yy"
        />
      );
    case "BOOLYES":
      return (
        <div className="flex flex-wrap gap-3">
          <div className="flex align-items-center">
            <RadioButton
              inputId="yes/no1"
              name="yes/no"
              value={"Yes"}
              onChange={(e) => {
                onChange(e.value);
              }}
              checked={value === "Yes"}
              onBlur={saveValue}
              disabled={disabled}
            />
            <label htmlFor="choice1" className="ml-2">
              {t("Yes")}
            </label>
          </div>
          <div className="flex align-items-center">
            <RadioButton
              inputId="yes/no2"
              name="yes/no"
              value={"No"}
              onChange={(e) => {
                onChange(e.value);
              }}
              checked={value === "No"}
              onBlur={saveValue}
              disabled={disabled}
            />
            <label htmlFor="choice2" className="ml-2">
              {t("No")}
            </label>
          </div>
        </div>
      );
    default:
      return <></>;
  }
};
