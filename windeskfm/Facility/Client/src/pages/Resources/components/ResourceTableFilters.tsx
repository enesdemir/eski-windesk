import React, { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import { ResourceSearchPanel, ResourceSearchFilters } from "./ResourceSearchPanel";

export const normalizeCategory = (value: any) => {
  if (!value) return "";
  if (Array.isArray(value)) {
    return value.map((entry) => normalizeCategory(entry)).filter(Boolean).join(" ");
  }
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const direct = value.name || value.code || value.label;
    const nested = value.properties?.name || value.properties?.code || value.properties?.label;
    return String(direct || nested || "");
  }
  return String(value);
};

export const normalizeResource = (item: any) => {
  const name = item?.name || item?.properties?.name || item?.properties?.label || item?.label;
  const description = item?.description || item?.properties?.description;
  const sap_code =
    item?.sap_code ||
    item?.properties?.sap_code ||
    item?.tagNumber ||
    item?.properties?.tagNumber ||
    item?.properties?.tag_number;
  const category = normalizeCategory(item?.category || item?.properties?.category || item?.properties?.category?.name);
  const count = item?.count ?? item?.properties?.count;
  const measurementUnit = item?.measurementUnit || item?.properties?.measurementUnit;

  return {
    ...item,
    name,
    description,
    sap_code,
    category,
    count,
    measurementUnit,
  };
};

interface Props {
  baseResources: any[];
  isFilterActive: boolean;
  lazyParams: any;
  setResourcesData: Dispatch<SetStateAction<any[]>>;
  setResourceCounts: Dispatch<SetStateAction<number>>;
  setIsSortable: Dispatch<SetStateAction<boolean>>;
  setIsFilterActive: Dispatch<SetStateAction<boolean>>;
  setLazyParams: Dispatch<SetStateAction<any>>;
  onReset: () => void;
}

export function ResourceTableFilters({
  baseResources,
  isFilterActive,
  lazyParams,
  setResourcesData,
  setResourceCounts,
  setIsSortable,
  setIsFilterActive,
  setLazyParams,
  onReset,
}: Props) {
  const [filters, setFilters] = useState<ResourceSearchFilters>({
    name: "",
    sapCode: "",
    category: "",
  });

  const buildCategoryOptions = (source: any[]) => {
    const categories = new Set<string>();
    source.forEach((item: any) => {
      const value = normalizeCategory(item?.category || item?.properties?.category || item?.properties?.category?.name);
      if (value) {
        categories.add(value.toLowerCase());
      }
    });
    const sorted = Array.from(categories).sort((a, b) => a.localeCompare(b));
    return sorted.map((value) => ({ label: value, value }));
  };

  const categoryOptions = useMemo(() => {
    return buildCategoryOptions(baseResources);
  }, [baseResources]);

  const getResourceName = (item: any) =>
    String(item?.name || item?.properties?.name || item?.properties?.label || item?.label || "").toLowerCase();

  const getResourceSapCode = (item: any) =>
    String(
      item?.sap_code ||
        item?.properties?.sap_code ||
        item?.tagNumber ||
        item?.properties?.tagNumber ||
        item?.properties?.tag_number ||
        "",
    ).toLowerCase();

  const getResourceCategory = (item: any) => {
    const raw = item?.category || item?.properties?.category || item?.properties?.category?.name;
    return normalizeCategory(raw).toLowerCase();
  };

  const applyResourceFilters = (data: any[]) => {
    const name = filters.name.trim().toLowerCase();
    const sapCode = filters.sapCode.trim().toLowerCase();
    const category = filters.category.trim().toLowerCase();

    return data.filter((item) => {
      const itemName = getResourceName(item);
      const itemSap = getResourceSapCode(item);
      const itemCategory = getResourceCategory(item);

      if (name && !itemName.includes(name)) return false;
      if (sapCode && !itemSap.includes(sapCode)) return false;
      if (category && !itemCategory.includes(category)) return false;
      return true;
    });
  };

  const sortData = (data: any[]) => {
    if (!lazyParams.sortField) return data;
    const field = lazyParams.sortField;
    const order = lazyParams.sortOrder === 1 ? 1 : -1;
    return [...data].sort((a, b) => {
      const aVal = a?.[field];
      const bVal = b?.[field];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return -1 * order;
      if (bVal == null) return 1 * order;
      if (typeof aVal === "number" && typeof bVal === "number") return (aVal - bVal) * order;
      return String(aVal).localeCompare(String(bVal)) * order;
    });
  };

  const paginate = (data: any[]) => {
    const start = lazyParams.first || 0;
    const end = start + (lazyParams.rows || 10);
    return data.slice(start, end);
  };

  const applyClientSideFilters = () => {
    const normalized = baseResources.map(normalizeResource);
    const filtered = applyResourceFilters(normalized);
    const sorted = sortData(filtered);
    setResourceCounts(sorted.length);
    setResourcesData(paginate(sorted));
    setIsSortable(false);
  };

  const handleFilterApply = () => {
    const hasFilters = Boolean(filters.name.trim() || filters.sapCode.trim() || filters.category.trim());
    if (!hasFilters) {
      onReset();
      return;
    }
    setIsFilterActive(true);
    setLazyParams((prev) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
    applyClientSideFilters();
  };

  const handleFilterClear = () => {
    setFilters({
      name: "",
      sapCode: "",
      category: "",
    });
    setIsFilterActive(false);
    setResourcesData(baseResources);
    setResourceCounts(baseResources.length);
    setIsSortable(true);
    setLazyParams((prev) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  useEffect(() => {
    if (!isFilterActive) return;
    applyClientSideFilters();
  }, [isFilterActive, baseResources, lazyParams.page, lazyParams.rows, lazyParams.sortField, lazyParams.sortOrder]);

  return (
    <ResourceSearchPanel
      filters={filters}
      setFilters={setFilters}
      onApply={handleFilterApply}
      onClear={handleFilterClear}
      categoryOptions={categoryOptions}
    />
  );
}
