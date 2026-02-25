import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "../../interfaces/node";
import UserClassificationService from "@/services/userclassifications";
interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  setCode?: any;
  control: any;
  errors: any;
  data: any;
  classificationLabel: string;
  className?: string;
  required?: string;
  setRequestTypeName?: any;
  disabled?: boolean;
}

const CustomUserTreeClassification = ({
  fieldLabel,
  name,
  placeholder,
  setCode,
  control,
  errors,
  data,
  classificationLabel,
  className,
  required,
  setRequestTypeName,
  disabled,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [classifationData, setClassificationData] = useState<Node[]>([]);

  useEffect(() => {
    getClassification();
  }, [classificationLabel]);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.code + " / " + i.name;
    }
  };
  const sortChildrenRecursively = (children: any[]) => {
    return children
      .sort((a: any, b: any) => a.sortID - b.sortID)
      .map((child: any) => {
        if (child.children && Array.isArray(child.children)) {
          child.children = sortChildrenRecursively(child.children);
        }
        return child;
      });
  };

  const getClassification = async () => {
    await UserClassificationService.findSelectedClassification({
      label: [classificationLabel],
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.root.children[0].children || []));
      temp = sortChildrenRecursively(temp);
      fixNodes(temp);
      setClassificationData(temp);
    });
  };
  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <TreeSelect
            value={field.value}
            options={classifationData}
            onNodeSelect={(e: any) => {
              setCode(e.node.code);
            }}
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            className={required}
            disabled={disabled}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};
export default CustomUserTreeClassification;
