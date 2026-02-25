import { TreeSelect } from "primereact/treeselect";
import React, { useCallback, useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "../../interfaces/node";
import WorkOrderClassificationService from "@/services/workorderclassifications";
import { SourceModule } from "@/Enums/Common/common.enum";
import useGetUserRequestTypes from "@/hooks/useGetUserRequestTypes";

interface Params {
  fieldLabel?: string;
  name: string;
  placeholder: string;
  code?: any;
  setCode?: any;
  control?: any;
  errors?: any;
  data?: any;
  classificationLabel: string;
  className?: string;
  required?: string;
  disabled?: boolean;
  setSelectedIssueRequestTypeKeys?: any;
  sourceModule?: SourceModule;
  moduleType?: string;
}

const CustomWorkOrderTreeClassificationCheckbox = ({
  fieldLabel,
  name,
  placeholder,
  code,
  setCode,
  control,
  errors,
  data,
  classificationLabel,
  className,
  required,
  disabled,
  setSelectedIssueRequestTypeKeys,
  sourceModule,
  moduleType,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [classifationData, setClassificationData] = useState<Node[]>([]);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);

  const isIssueRequestType = classificationLabel === "IssueRequestType" && moduleType !== "dmn";
  const userRequestTypeHook = isIssueRequestType ? useGetUserRequestTypes() : undefined;
  const userRequestTypeData = userRequestTypeHook?.data ?? undefined;
  const userRequestTypeLoading = userRequestTypeHook?.loading ?? false;

  useEffect(() => {
    if (classificationLabel === "IssueRequestType" && moduleType !== "dmn") {
      if (userRequestTypeData?.userRequestTypes && userRequestTypeData?.userRequestTypes?.length > 0) {
        getClassification();
      }
    } else {
      getClassification();
    }
  }, [classificationLabel, userRequestTypeData]);

  useEffect(() => {
    if (code.length > 0) {
      setSelectedCodes(code);
    }
  }, [code]);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      if (i.children && i.children.length > 0) {
        fixNodes(i.children);
      }
      i.label = i.name;
    }
  };

  const normalizeText = (text: string) => {
    // for Turkish characters, please don't change this function :)
    return text
      .toLowerCase()
      .replace(/i̇/g, "i")
      .replace(/İ/g, "i")
      .replace(/ı/g, "i")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c");
  };

  function filterTreeByCode(nodes: Node[], codesToFind: Set<string>): Node[] {
    const result: Node[] = [];
    for (const node of nodes) {
      if (node.code && codesToFind.has(node.code)) {
        result.push(node);
        continue;
      }

      if (node.children && node.children.length > 0) {
        const filteredChildren = filterTreeByCode(node.children, codesToFind);
        if (filteredChildren.length > 0) {
          const parentNode = { ...node, children: filteredChildren };
          result.push(parentNode);
        }
      }
    }
    return result;
  }

  const getClassification = async () => {
    await WorkOrderClassificationService.findSelectedClassification({
      label: [classificationLabel],
    }).then((res) => {
      let temp;
      temp = JSON.parse(JSON.stringify(res?.data?.root?.children?.[0]?.children || []));
      fixNodes(temp);

      // IssueRequestType

      if (classificationLabel === "IssueRequestType") {
        if (userRequestTypeData?.userRequestTypes && userRequestTypeData?.userRequestTypes?.length > 0) {
          const targetCodes = new Set<string>(
            userRequestTypeData?.userRequestTypes?.map((item: any) => item.code).filter((code: any): code is string => !!code),
          );

          if (targetCodes.size > 0) {
            temp = filterTreeByCode(temp, targetCodes);
          }
        }
      }

      if (
        sourceModule &&
        sourceModule === SourceModule.TechnicalHelpDesk &&
        classificationLabel === "IssueRequestType"
      ) {
        temp = temp.filter((item: any) => {
          const code = normalizeText(item.code || "");
          return code.includes("teknik") || code.includes("technic") || code.includes("technical");
        });
        console.log("temp technical help desk", temp);
      } else if (
        sourceModule &&
        sourceModule === SourceModule.SupportHelpDesk &&
        classificationLabel === "IssueRequestType"
      ) {
        temp = temp.filter((item: any) => {
          const code = normalizeText(item.code || "");
          return code.includes("support") || code.includes("destek");
        });
        console.log("temp support help desk", temp);
      }

      setClassificationData(temp);
    });
  };

  const extractCodes = useCallback(
    (selectedValues: { [key: string]: { checked: boolean; partialChecked: boolean } }) => {
      const checkedCodes: string[] = [];
      for (const key in selectedValues) {
        if (selectedValues.hasOwnProperty(key) && selectedValues[key].checked) {
          // Find the node with the matching key in the classification data
          const node = findNodeByKey(key, classifationData);
          if (node && node.code !== undefined) {
            checkedCodes.push(node.code);
          }
        }
      }
      return checkedCodes;
    },
    [classifationData],
  );

  const findNodeByKey = (key: string, nodes: Node[]): Node | undefined => {
    for (const node of nodes) {
      if (node.key === key) {
        return node;
      }
      if (node.children) {
        const found = findNodeByKey(key, node.children);
        if (found) {
          return found;
        }
      }
    }
    return undefined;
  };

  return (
    <>
      {fieldLabel && (
        <h5 className={className} style={{ marginBottom: "0.5em" }}>
          {t(fieldLabel)}
        </h5>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <TreeSelect
            value={field.value}
            options={classifationData}
            onChange={(e: any) => {
              field.onChange(e.value);
              setSelectedIssueRequestTypeKeys && setSelectedIssueRequestTypeKeys(e.value);

              const checkedCodes = extractCodes(e.value);
              setCode && setCode(checkedCodes);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            className={required}
            disabled={disabled}
            selectionMode="checkbox"
          />
        )}
      />
      <p style={{ color: "red" }}>{errors?.[name]?.message}</p>
    </>
  );
};

export default CustomWorkOrderTreeClassificationCheckbox;
