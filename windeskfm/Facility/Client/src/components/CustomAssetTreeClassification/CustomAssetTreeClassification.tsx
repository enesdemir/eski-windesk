import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Node } from "../../interfaces/node";
import AssetClassificationsService from "../../services/assetclassifications";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  setCode: React.Dispatch<React.SetStateAction<string>>;
  setCategoryNodeId?: React.Dispatch<React.SetStateAction<string>>;
  control: any;
  errors: any;
  data: any;
  classificationLabel: string;
  setClassificationName?: any;
  required?: string;
}

const CustomAssetTreeClassification = ({
  fieldLabel,
  name,
  placeholder,
  setCode,
  setCategoryNodeId,
  control,
  errors,
  data,
  classificationLabel,
  setClassificationName,
  required,
}: Params) => {
  const [classifationData, setClassificationData] = useState<Node[]>([]);
  const { t } = useTranslation(["common"]);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name;
      if (!i.key && (i as any)._id) {
        i.key = (i as any)._id.low?.toString() || (i as any)._id;
      }
      if (!i.key && (i as any).id) {
        i.key = (i as any).id.toString();
      }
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
    await AssetClassificationsService.findAllActiveByLabel({
      label: classificationLabel,
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.root.children[0].children || []));
      temp = sortChildrenRecursively(temp);
      fixNodes(temp);
      setClassificationData(temp);
    });
  };

  useEffect(() => {
    getClassification();
  }, [classificationLabel]);

  return (
    <>
      <h5 style={{ marginBottom: "0.5em" }}>{t(fieldLabel)}</h5>
      <Controller
        defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <TreeSelect
            value={field.value}
            className={required}
            options={classifationData}
            onChange={(e) => {
              if (!e.value) {
                console.warn("Invalid value received from TreeSelect:", e.value);
                return;
              }

              field.onChange(e.value);

              AssetClassificationsService.nodeInfo(e.value as string, [classificationLabel]).then((res) => {
                setCode(res.data.properties.code || "");
                setCategoryNodeId && setCategoryNodeId(res.data.id || ""); //This is use for Contact
                if (setClassificationName) {
                  setClassificationName(res.data.properties.name || "");
                }
              });
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomAssetTreeClassification;
