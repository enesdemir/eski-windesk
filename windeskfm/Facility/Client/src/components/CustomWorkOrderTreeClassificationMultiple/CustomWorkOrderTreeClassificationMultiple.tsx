import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Control, Controller, FieldErrors, FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "@/interfaces/node";
import WorkOrderClassificationService from "@/services/workorderclassifications";
interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  setCode?: any;
  control?: Control<FieldValues>;
  errors?: FieldErrors<FieldValues>;
  data?: any;
  classificationLabel: string;
  className?: string;
  required?: string;
  setRequestTypeName?: any;
  disabled?: boolean;
  taskType?: string;
}

const CustomWorkOrderTreeClassificationMultiple = ({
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
  taskType
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [classifationData, setClassificationData] = useState<Node[]>([]);
  const [expandedKeys, setExpandedKeys] = useState({});

  useEffect(() => {
    getClassification();
  }, [classificationLabel, data]);
  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name;
    }
  };
  const getClassification = async () => {
    await WorkOrderClassificationService.findSelectedClassification({
      label: [classificationLabel], taskType: taskType,
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.root.children[0].children || []));
      fixNodes(temp);
      setClassificationData(temp);

      let parentKeys: { [key: string]: boolean } = {};

      function search(temp: any, codes: any) {
        temp.forEach((item: any) => {
          // Check if the item has children
          if (item.children) {
            item.children.forEach((child: any) => {
              // Check if the child code is in the list of codes
              if (codes.includes(child.code)) {
                parentKeys[item.key] = true;
              }
            });
            // Recurse into children
            search(item.children, codes);
          }
        });
      }
      if (data?.length > 0) {
        search(temp, data);
      }
      setExpandedKeys(parentKeys);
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
              setCode((prev: any) => [...prev, e?.node?.code]);
              setRequestTypeName && setRequestTypeName(e.node.name);
            }}
            onNodeUnselect={(e: any) => {
              setCode((prev: any) => prev.filter((item: any) => item !== e?.node?.code));
            }}
            onChange={(e) => {
              field.onChange(e.value);
            }}
            expandedKeys={expandedKeys}
            onToggle={(e) => {
              setExpandedKeys(e.value);
            }}
            selectionMode="multiple"
            metaKeySelection={false}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            className={required}
            disabled={disabled}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors && errors[name] && errors[name]?.message}</p>
    </>
  );
};
export default CustomWorkOrderTreeClassificationMultiple;
