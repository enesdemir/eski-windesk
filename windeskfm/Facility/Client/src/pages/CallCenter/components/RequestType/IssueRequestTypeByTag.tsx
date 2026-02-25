import { Dropdown } from "primereact/dropdown";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import { useAllIssueRequestTypesQuery } from "@/graphql/queries/workorder/workorderClassification.queries.general.hooks";
import {
  useGetWorkorderIssueRequestType,
  useGetWorkorderIssueRequestTypeMultiple,
} from "@/hooks/useGetWorkorderClassification";

interface Params {
  placeholder: string;
  disabled?: boolean;
  required?: string;
  onChange?: (e: any) => void;
  value?: any;
  style?: React.CSSProperties;
  selectedNode?: any;
  setSelectedNode?: (node: any) => void;
}

const IssueRequestTypeByTag = ({
  placeholder,
  disabled,
  required,
  onChange,
  value,
  style,
  selectedNode,
  setSelectedNode,
}: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const [codes, setCodes] = useState<string[]>([]);

  console.log("selectedNode", selectedNode);
  

  const { data, loading, error } = useAllIssueRequestTypesQuery({
    variables: {
      where: {
        isDeleted: false,
        isActive: true,
        tag_INCLUDES : "short",
        language: language,
      },
    },
  });

  const dataMapper = (data: any, pathData: any) => {
    if (!data?.issueRequestTypes?.length) return [];
    let issueRequestTypes = data?.issueRequestTypes;
    return issueRequestTypes.map((item: any) => {

      const pathForItem = pathData?.find((pathItem: any) => pathItem.code === item.code);
      const label = pathForItem ? pathForItem.name : `${item.code} / ${item.name}`;

      return {
        ...item,
        label: label,
      };
    });
  };

  useEffect(() => {
    let codes = data?.issueRequestTypes?.map((item: any) => item.code) || [];
    setCodes(codes);
  }, [data]);

  const { data: issueRequestTypePath, loading: issueRequestTypePathLoading } =
    useGetWorkorderIssueRequestTypeMultiple(codes);

  const memoizedData = useMemo(() => dataMapper(data, issueRequestTypePath), [data, issueRequestTypePath]);

  const valueTemplate = (option: any) => {
    const displayValue = selectedNode?.label || value?.hierarchy;

    if (displayValue) {
      return <span style={{ display: "inline" }}>{displayValue}</span>;
    }

    return <span>&nbsp;</span>; //  küçülmeyi önlemek için
  };

  useEffect(() => {
    if (onChange && selectedNode) {
      const selectedTreeItem = { issueRequestType: selectedNode, selectedPath: selectedNode?.label };

      onChange?.(selectedTreeItem);
    }
  }, [selectedNode, issueRequestTypePath]);

  const itemTemplate = (option: any) => {
    const label = option.label || "";
    const parts = label.split(">>").map((part: string) => part.trim());
    
    if (parts.length === 1) {
      return <span style={{ fontWeight: "bold" }}>{label}</span>;
    }
    
    const lastPart = parts[parts.length - 1];
    const restParts = parts.slice(0, -1).join(" >> ");
    
    return (
      <span>
        {restParts} &gt;&gt; <span style={{ fontWeight: "bold" }}>{lastPart}</span>
      </span>
    );
  };

  return (
    <>
      <Dropdown
        value={selectedNode}
        valueTemplate={valueTemplate}
        options={memoizedData}
        optionLabel="label"
        itemTemplate={itemTemplate}
        onChange={(e) => {
          setSelectedNode && setSelectedNode(e.value);
          if (!e.value) {
            onChange?.(null);
          }
        }}
        placeholder={t(placeholder)}
        style={{ width: "100%", minWidth: "200px", ...style }}
        showClear
        disabled={disabled}
        className={required}
        emptyMessage={t("No Data Found")}
        filter
      />
    </>
  );
};

export default IssueRequestTypeByTag;
