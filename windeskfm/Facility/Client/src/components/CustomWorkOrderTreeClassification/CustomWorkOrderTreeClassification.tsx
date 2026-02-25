import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "../../interfaces/node";
import WorkOrderClassificationService from "@/services/workorderclassifications";
import env from "@env";
import { Customers } from "@/Enums/Common/common.enum";
import { SourceModule } from "@/Enums/Common/common.enum";
import useGetUserRequestTypes from "@/hooks/useGetUserRequestTypes";
import { IssueRequestType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { useWorkOrderClassificationQueriesQuery } from "@/graphql/queries/workorder/workSpaces.classification.queries.general.hooks";
import { useGetRootCausesOfIssueRequestTypeQuery } from "@/graphql/queries/workorder/workorderClassification.queries.general.hooks";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  fieldLabel?: string;
  name: string;
  placeholder: string;
  setCode?: any;
  control?: any;
  errors?: any;
  data?: any;
  classificationLabel: string;
  className?: string;
  required?: string;
  setRequestTypeName?: any;
  setDescription?: (description: string) => void;
  onlyLeafSelect?: boolean;
  disabled?: boolean;
  moduleType?: string;
  sourceModule?: string;
  selectedTaskType?: string;
  rootCauses?: string[];
  defaultRootCauseChecked?: boolean;
  isIdCardPrinting?: boolean;
}

const CustomWorkOrderTreeClassification = ({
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
  setDescription,
  onlyLeafSelect,
  disabled,
  moduleType,
  sourceModule,
  selectedTaskType,
  rootCauses,
  defaultRootCauseChecked,
  isIdCardPrinting
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [classifationData, setClassificationData] = useState<Node[]>([]);
  const [selectedKey, setSelectedKey] = useState(null);
  const [selectedPath, setSelectedPath] = useState("");
  const [loading, setLoading] = useState(false);

  const onlyLeafIssueRequestType = useFeatureFlag("only_leaf_issue_request_type_selection");
  const onlyLeafFaultRequestType = useFeatureFlag("only_leaf_fault_request_type_selection");
  const onlyLeafAdditionalSupportRequestType = useFeatureFlag("only_leaf_additional_support_request_type_selection");
  const onlyLeafRootCause = useFeatureFlag("only_leaf_root_cause_selection");

  const featureFlagsReady = [
    onlyLeafIssueRequestType,
    onlyLeafFaultRequestType,
    onlyLeafAdditionalSupportRequestType,
    onlyLeafRootCause
  ].every(flag => flag !== undefined);

  const isOnlyLeafSelectionRequired = () => {
    switch (classificationLabel) {
      case "IssueRequestType":
        return onlyLeafIssueRequestType;
      case "RequestType":
        return onlyLeafFaultRequestType;
      case "AdditionalSupportRequestType":
        return onlyLeafAdditionalSupportRequestType;
      case "RootCause":
        return onlyLeafRootCause;
      default:
        return false; // Default tüm seviyelerden seçebilir
    }
  };

  // Only use hook if classificationLabel === "IssueRequestType"
  const isIssueRequestType = classificationLabel === "IssueRequestType" && moduleType !== "endUser";
  const userRequestTypeHook = isIssueRequestType ? useGetUserRequestTypes() : undefined;
  const userRequestTypeData = userRequestTypeHook?.data ?? undefined;
  const userRequestTypeLoading = userRequestTypeHook?.loading ?? false;

  useEffect(() => {
    if (classificationLabel === "IssueRequestType" && moduleType !== "endUser") {
      if (userRequestTypeData?.userRequestTypes && userRequestTypeData?.userRequestTypes?.length > 0) {
        getClassification();
      }
    } else {
      getClassification();
    }
  }, [
    classificationLabel,
    userRequestTypeData
  ]);

  useEffect(() => {
    if (featureFlagsReady && classifationData.length > 0) {
      updateSelectableProperties();
    }
  }, [featureFlagsReady, classifationData.length]);


  const updateSelectableProperties = () => {
    if (!featureFlagsReady || !classifationData.length) return;

    const onlyLeafRequired = isOnlyLeafSelectionRequired();

    const updateNodes = (nodes: Node[]) => {
      for (let i of nodes) {
        if (i.children && i.children.length > 0) {
          updateNodes(i.children);
          if (onlyLeafRequired) {
            i.selectable = false;
          }
        }
      }
    };

    const updatedData = [...classifationData];
    updateNodes(updatedData);
    setClassificationData(updatedData);
  };

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }

    const onlyLeafRequired = featureFlagsReady ? isOnlyLeafSelectionRequired() : false;

    for (let i of nodes) {
      if (i.children && i.children.length > 0) {
        fixNodes(i.children);

        if (featureFlagsReady && onlyLeafRequired) {
          i.selectable = false;
        }
      }

      if (classificationLabel === "AdditionalSupportRequestType") {
        if (!isIdCardPrinting) {
          // isIdCardPrinting false ise, EMPLOYEE_CARD_PRINTING içerenleri gizle
          if (i.featureList && i.featureList.includes('EMPLOYEE_CARD_PRINTING')) {
            i.className = 'hidden';
          }
        } else {
          // isIdCardPrinting true ise, EMPLOYEE_CARD_PRINTING içermeyenleri gizle
          if (!i.featureList || !i.featureList.includes('EMPLOYEE_CARD_PRINTING')) {
            i.className = 'hidden';
          }
        }
      }
      
      i.label = i.name;
    }
  };

  useEffect(() => {
    if (data) {
      setSelectedKey(data);
      const path = findPathByKey(classifationData, data).join(" >> ");
      setSelectedPath(path);
    }
  }, [data, classifationData]);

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
      // If this is a top-level node and its code matches, include it with all its children
      if (node.code && codesToFind.has(node.code)) {
        // Include the target node with all its children
        result.push(node);
        continue;
      }

      // For non-matching nodes, check their children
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
    setLoading(true);
    // rootCauses?.push("0f7b4102-cd04-462c-add8-3d713129ec11");
    // rootCauses?.push("0b15b326-ec96-4575-9f15-cda47cd79bc6");

    await WorkOrderClassificationService.findSelectedClassification({
      label: [classificationLabel],
      ...(rootCauses && rootCauses?.length > 0 && { filteredKeys: rootCauses}),
      ...(defaultRootCauseChecked && {criter: true, taskType:'Issue001'})
       })
    .then((res) => {
      let temp;

      temp = JSON.parse(JSON.stringify(res?.data?.root?.children?.[0]?.children || []));

      temp = sortChildrenRecursively(temp);
      fixNodes(temp);

      if (classificationLabel === "IssueRequestType" && moduleType !== "endUser") {
        if (userRequestTypeData?.userRequestTypes && userRequestTypeData?.userRequestTypes?.length > 0) {
          const targetCodes: Set<string> = new Set(
            userRequestTypeData?.userRequestTypes
              .map((item: any) => item.code)
              .filter((code: any): code is string => !!code),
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
      } else if (
        sourceModule &&
        sourceModule === SourceModule.SupportHelpDesk &&
        classificationLabel === "IssueRequestType"
      ) {
        temp = temp.filter((item: any) => {
          const code = normalizeText(item.code || "");
          return code.includes("support") || code.includes("destek");
        });
      }
      setClassificationData(temp);
      setLoading(false);
    });
  };

  const handleSelectionChange = (e: any) => {
    setSelectedKey(e.value);
    const path = findPathByKey(classifationData, e.value).join(" >> ");
    setSelectedPath(path);
  };

  const findPathByKey: any = (nodes: any, key: any, path = []) => {
    for (const node of nodes) {
      const newPath = [...path, node.label];
      if (node.key === key) {
        return newPath;
      }
      if (node.children) {
        const result = findPathByKey(node.children, key, newPath);
        if (result.length) return result;
      }
    }
    return [];
  };

  return (
    <>
      {fieldLabel && (
        <h5 className={className} style={{ marginBottom: "0.5em" }}>
          {t(fieldLabel)}
        </h5>
      )}
      <Controller
        defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <TreeSelect
              value={selectedKey}
              options={classifationData}
              onNodeSelect={(e: any) => {
                setCode(e.node.code);
                setRequestTypeName && setRequestTypeName(e.node.name);
                if (e.node.description && setDescription) {
                  setDescription(e.node.description);
                }
              }}
              onChange={(e) => {
                field.onChange(e.value);
                handleSelectionChange(e);
              }}
              filter
              placeholder={loading || userRequestTypeLoading ? t("Loading...") : placeholder ? t(placeholder) : ""}
              style={{ width: "100%" }}
              className={`tree-select-multiline .p-treeselect-label' ${required || ""}`}

              valueTemplate={() => selectedPath || t(placeholder)}
              disabled={disabled}
            />
            {selectedKey && !disabled && (
              <button
                type="button"
                onClick={() => {
                  setSelectedKey(null);
                  setSelectedPath("");
                  field.onChange(null);
                  setCode && setCode("");
                  setRequestTypeName && setRequestTypeName("");
                }}
                style={{
                  position: "absolute",
                  right: "2rem",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "1.25rem",
                  color: "#6c757d",
                  padding: "0.25rem 0.5rem",
                  zIndex: 1
                }}
                title={t("Clear")}
              >
                ×
              </button>
            )}
          </div>
        )}
      />
      <p style={{ color: "red" }}>{errors?.[name]?.message}</p>
    </>
  );
};

export default CustomWorkOrderTreeClassification;
