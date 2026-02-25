import { t } from "i18next";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import React, { useEffect } from "react";
import { Key } from "react";

interface Param {
  rows: any;
  data: any;
  register: any;
  handleInputChange1: any;
  handleInputChange2: any;
  deleteRow: any;
  addRow: any;
}
const CustomAttributesTab = ({
  data,
  register,
  rows,
  handleInputChange1,
  handleInputChange2,
  deleteRow,
  addRow,
}: Param) => {
  useEffect(() => {
    if (!rows?.length) addRow();
  }, []);
  return (
    <>
      <div className="grid">
        <div className="col flex align-items-center">{t("Key")}</div>

        <div className="col flex align-items-center">{t("Value")}</div>
        <div className="col-1"></div>
      </div>

      <div>
        {rows.map((row: { key: string | undefined; value: string | undefined }, index: Key | null | undefined) => (
          <div className="grid" key={index}>
            <div className="col flex justify-content-center">
              <InputText
                className="w-full"
                value={row.key}
                defaultValue={data?.custom_attributes}
                onChange={(e) => handleInputChange1(index, e.target.value)}
              />
            </div>
            <div className="col flex justify-content-center">
              <InputText
                className="w-full"
                value={row.value}
                onChange={(e) => handleInputChange2(index, e.target.value)}
              />
            </div>
            <div className="col-1 flex justify-content-center mt-2  ">
              <Button
                style={{
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  backgroundColor: "red",
                  borderColor: "red",
                }}
                className=""
                icon="pi pi-minus"
                onClick={() => deleteRow(index)}
              ></Button>
            </div>
          </div>
        ))}
        <Button
          style={{ backgroundColor: "white", color: "#2196F3", borderColor: "white" }}
          label={t("Add an attribute")}
          icon="pi pi-plus"
          onClick={addRow}
        ></Button>
      </div>
    </>
  );
};
export default React.memo(CustomAttributesTab);
