import React, { useEffect, useState } from "react";
import FacilityStructureService from "../../../services/facilitystructure";
import DocumentItem from "../Forms/FileUpload/DocumentUpload/DocumentItem";
import ImageItem from "../Forms/FileUpload/ImageUpload/ImageItem";
import ClassificationService from "../../../services/classifications";
import ComponentService from "../../../services/components";
import ZoneService from "../../../services/zone";
import { Chips } from "primereact/chips";

import { useTranslation } from "react-i18next";
import { SignumLoading } from "@/components/SignumComponents";

interface Params {
  displayKey?: string;
  displayTypeKey?: string;
  docTypes?: any;
  nodeType?: string;
}

// Simple in-memory cache to memoize fetched node details for detail tabs
const displayNodeCache: Record<string, any> = {};

const DisplayNode = ({ displayKey, docTypes = [], nodeType, displayTypeKey }: Params) => {
  const [data, setData] = useState<any>(null);
  // const [type, setType] = useState<string>("");
  const [category, setCategory] = useState<string>();
  const [status, setStatus] = useState<string>();
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    const cacheKey = displayKey || displayTypeKey;
    if (!cacheKey) return;

    const cached = displayNodeCache[cacheKey];
    if (cached) {
      setData(cached);
      return;
    }

    if (displayKey) {
      FacilityStructureService.nodeInfo(displayKey, nodeType).then((res) => {
        if (res.data.properties.nodeType === "Zone") {
          ZoneService.nodeInfo(displayKey).then((zoneRes) => {
            const zoneProps = zoneRes.data[0]["_fields"][0].properties;
            displayNodeCache[cacheKey] = zoneProps;
            setData(zoneProps);
          });
        } else {
          displayNodeCache[cacheKey] = res.data.properties;
          setData(res.data.properties);
        }
      });
    } else if (displayTypeKey) {
      ComponentService.nodeInfoByKey(displayTypeKey).then((res) => {
        displayNodeCache[cacheKey] = res.data.properties;
        setData(res.data.properties);
      });
    }
  }, [displayKey, displayTypeKey, nodeType]);

  const extractData = (data: any) => {
    if (!data) return null;
    if (data) {
      const { isDeleted, createdBy, createdAt, updatedOn, ...newData } = data;
      return newData;
    }
  };

  // Helper to get icon class for node types (Space, Block, Building, Floor, etc.)
  const getNodeTypeIcon = (type?: string) => {
    switch (type) {
      case "Space":
        return "pi pi-home";
      case "Floor":
        return "pi pi-align-justify";
      case "Block":
        return "pi pi-th-large";
      case "Building":
        return "pi pi-building";
      default:
        return "pi pi-map";
    }
  };

  // Helper to detect empty/undefined-like values
  const isEmptyValue = (value: any) => {
    if (value === null || value === undefined) return true;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return true;
      const lower = trimmed.toLowerCase();
      return lower === "undefined" || lower === "null";
    }
    return false;
  };

  // Helper function to convert Neo4j Integer (with low/high) to milliseconds
  const convertNeo4jInteger = (value: any): number | null => {
    if (value && typeof value === "object" && "low" in value && "high" in value) {
      // Convert Neo4j Integer to JavaScript number (epoch milliseconds)
      return value.high * Math.pow(2, 32) + value.low;
    }
    return null;
  };

  const newData = extractData(data);

  // Define field groups
  const basicInfoKeys = ["name", "code", "Code", "nodeType", "description", "architecturalCode", "architecturalName"];
  const spacePropertyKeys = ["grossArea", "netArea", "usableHeight", "spacePriority", "canRent", "isBlocked"];
  const statusKeys = ["status", "category", "isActive", "canDelete", "canDisplay"];
  const contactKeys = ["phoneNumbers"];
  const tagFileKeys = ["Tag", "tag", "Images", "images", "Documents", "documents"];
  const externalKeys = [
    "externalIdentifier",
    "externalFacilityIdentifier",
    "externalFacilityObject",
    "externalSiteIdentifier",
    "externalSiteObject",
    "externalSystem",
    "externalObject",
  ];
  const dateKeys = [
    "create_timestamp",
    "update_timestamp",
    "createdTimestamp",
    "updatedTimestamp",
    "handoverDate",
    "operationStartDate",
    "warrantyExpireDate",
  ];

  const allKeys = newData ? Object.keys(newData) : [];
  
  // Group keys
  const groupKeys = (keys: string[]) => {
    return keys.filter((key) => {
      if (!newData || !data[key] || isEmptyValue(data[key])) return false;
      if (key === "key" || key === "Key" || key === "id" || key === "Id" || key === "parentId" || key === "Parent Id" || key === "tanent" || key === "Tanent") return false;
      return true;
    });
  };

  const basicInfo = groupKeys(basicInfoKeys);
  const spaceProperties = groupKeys(spacePropertyKeys);
  const statusClassification = groupKeys(statusKeys);
  const contact = groupKeys(contactKeys);
  const tagsFiles = groupKeys(tagFileKeys);
  const external = groupKeys(externalKeys);
  const dates = groupKeys(dateKeys);
  const other = allKeys.filter(
    (key) =>
      !basicInfoKeys.includes(key) &&
      !spacePropertyKeys.includes(key) &&
      !statusKeys.includes(key) &&
      !contactKeys.includes(key) &&
      !tagFileKeys.includes(key) &&
      !externalKeys.includes(key) &&
      !dateKeys.includes(key) &&
      key !== "key" &&
      key !== "Key" &&
      key !== "id" &&
      key !== "Id" &&
      key !== "parentId" &&
      key !== "Parent Id" &&
      key !== "tanent" &&
      key !== "Tanent" &&
      key !== "name" &&
      !isEmptyValue(data[key])
  );

  const renderField = (key: string, index: number) => {
                if (
                  !isEmptyValue(data[key]) &&
                  key !== "key" &&
                  key !== "Key" &&
                  key !== "id" &&
                  key !== "Id" &&
                  key !== "parentId" &&
                  key !== "Parent Id" &&
                  key !== "tanent" &&
                  key !== "Tanent"
                ) {
                  if (key === "name") {
                    return (
                      <div className="field grid" key={index} id="NameBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="NameTitle">
                            {t("Name")}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">{data[key]}</div>
                      </div>
                    );
                  } else if (key === "Tag" || key === "tag") {
                    // Handle both array format and "#a#b#c#d" string format
                    let tagArray: string[] = [];
                    if (Array.isArray(data[key])) {
                      tagArray = data[key];
                    } else if (typeof data[key] === "string" && data[key].trim()) {
                      // Split by # and filter out empty strings
                      tagArray = data[key].split("#").filter((tag: string) => tag.trim() !== "");
                    }
                    
                    return (
                      <div className="field grid" key={index} id="BlockBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="BlockTitle">
                            {t("Tag")}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          {tagArray.length === 0 ? (
                            <p id="BlockP">---</p>
                          ) : (
                            <div className="structureChips">
                              <Chips
                                value={tagArray}
                                disabled
                                style={{ width: "100%" }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  } else if (key === "Images" || key === "images") {
                    return (
                      <div className="card p-5" key={index} id="DataCardBox">
                        <h5 id="KeyTitle">{key}</h5>
                        {data[key] && typeof data[key] === "object" && data[key].length > 0
                          ? data[key] === ""
                            ? null
                            : data[key]?.map((item: any, index: string) => (
                                <ImageItem key={index} name={item.name} url={item.url} main={item.main} isDisplay />
                              ))
                          : null}
                      </div>
                    );
                  } else if (key === "Documents" || key === "documents") {
                    return (
                      <div className="card p-5" key={index} id="DocumentsCardBox">
                        <h5 id="DocumentsTitle">{t("Documents")}</h5>
                        {data[key] && typeof data[key] === "object" && data[key].length > 0
                          ? data[key] === ""
                            ? null
                            : data[key]?.map((item: any, index: string) => (
                                <DocumentItem
                                  key={index}
                                  name={item.name}
                                  docTypes={docTypes}
                                  url={item.url}
                                  type={item.type}
                                  isDisplay
                                />
                              ))
                          : null}
                      </div>
                    );
                  } else if (key === "category") {
                    ClassificationService.findClassificationByCode(data[key]).then((res) => {
                      //will be refactor
                      setCategory(res.data[0]?._fields[0]?.properties?.name);
                    });
                    return (
                      <div className="field grid" key={index} id="CategoryBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="CategoryTitle">
                            {t("Category")}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          <p id="CategoryP">{category}</p>
                        </div>
                      </div>
                    );
                  } else if (key === "status") {
                    ClassificationService.findClassificationByCode(data[key]).then((res) => {
                      //will be refactor
                      let x = res.data[0]?._fields[0]?.properties?.name;
                      setStatus(x);
                    });
                    return (
                      <div className="field grid" key={index} id="StatusBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="StatusTitle">
                            {t("Status")}
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          <p id="StatusP">{status}</p>
                        </div>
                      </div>
                    );
                  } else if (key === "nodeType") {
                    const iconClass = getNodeTypeIcon(data[key]);
                    return (
                      <div className="field grid" key={index} id="FieldBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="FieldTitle">
                            {t("Node Type")}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600 flex align-items-center">
                          {iconClass && <i className={`${iconClass} mr-2`} />}
                          <p className="m-0">{t(data[key])}</p>
                        </div>
                      </div>
                    );
                  } else if (key === "phoneNumbers" && Array.isArray(data[key]) && data[key].length > 0) {
                    return (
                      <div className="field grid" key={index} id="FieldBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="FieldTitle">
                            {t("Phone Numbers")}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                            {data[key].map((phone: string, phoneIndex: number) => (
                              <div key={phoneIndex} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <i className="pi pi-phone" style={{ fontSize: "0.9rem", color: "#6c757d" }} />
                                <span>{phone}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  } else if (key === "canRent" && typeof data[key] === "boolean") {
                    const value = data[key];
                    return (
                      <div className="field grid" key={index} id="FieldBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="FieldTitle">
                            {t("Can Rent")}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          <span
                            style={{
                              color: value ? "#28a745" : "#dc3545",
                              fontWeight: 500,
                            }}
                          >
                            {t(value ? "Yes" : "No")}
                          </span>
                        </div>
                      </div>
                    );
                  } else if (
                    key === "create_timestamp" ||
                    key === "update_timestamp" ||
                    key === "createdTimestamp" ||
                    key === "updatedTimestamp"
                  ) {
                    // Map technical field names to existing i18n keys ("Created Date" / "Update Date")
                    const titleKey =
                      key === "create_timestamp" || key === "createdTimestamp"
                        ? "Created Date"
                        : "Update Date";
                    const title = t(titleKey);

                    const millis = convertNeo4jInteger(data[key]);
                    const dateValue = millis ? new Date(millis).toLocaleString() : "---";
                    return (
                      <div className="field grid" key={index} id="FieldBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="FieldTitle">
                            {title}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          <p>{dateValue}</p>
                        </div>
                      </div>
                    );
                  } else if (key === "handoverDate" || key === "operationStartDate" || key === "warrantyExpireDate") {
                    const parsed = key.replace(/([A-Z])/g, " $1");
                    const title = parsed.charAt(0).toUpperCase() + parsed.slice(1);
                    return (
                      <div className="field grid" key={index} id="FieldBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="FieldTitle">
                            {t(title)}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          <p>{data[key] === "" ? "---" : new Date(data[key]).toLocaleDateString()}</p>
                        </div>
                      </div>
                    );
                  } else if (key === "code" || key === "Code") {
                    return (
                      <div className="field grid" key={index} id="FieldBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="FieldTitle">
                            {t("Code")}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          <p style={{ fontWeight: 700 }}>
                            {isEmptyValue(data[key]) ? "---" : data[key]}
                          </p>
                        </div>
                      </div>
                    );
                  } else if (
                    (typeof data[key] === "string" || "number") &&
                    key !== "name" &&
                    key !== "isActive" &&
                    key !== "canDelete" &&
                    key !== "canDisplay" &&
                    key !== "phoneNumbers" &&
                    key !== "canRent" &&
                    key !== "code" &&
                    key !== "Code"
                  ) {
                    const parsed = key.replace(/([A-Z])/g, " $1"); //parse key value
                    const title = parsed.charAt(0).toUpperCase() + parsed.slice(1); //toUpperCase
                    return (
                      // <div className="field" key={index} id="FieldBox">
                      //   <h5 className="block" id="FieldTitle">
                      //     {" "}
                      //     {t(title)}{" "}
                      //   </h5>
                      //   <p>{data[key] === "" ? "---" : t(data[key].toString())}</p>
                      // </div>

                      <div className="field grid" key={index} id="FieldBox">
                        <label className="col-12 mb-2 md:col-4 md:mb-0">
                          <h5 className="field" id="FieldTitle">
                            {t(title)}:
                          </h5>
                        </label>
                        <div className="col-12 md:col-8 text-600">
                          <p>{isEmptyValue(data[key]) ? "---" : t(data[key].toString())}</p>
                        </div>
                      </div>
                    );
                  }
                }
    return null;
  };

  const renderGroup = (title: string, keys: string[], startIndex: number) => {
    if (keys.length === 0) return null;
    let currentIndex = startIndex;
    return (
      <div key={title} style={{ marginTop: "1.5rem" }}>
        <h4 style={{ marginBottom: "1rem", paddingBottom: "0.5rem", borderBottom: "2px solid #dee2e6", fontWeight: 600 }}>
          {t(title)}
        </h4>
        {keys.map((key) => {
          const field = renderField(key, currentIndex++);
          return field;
        })}
      </div>
    );
  };

  let fieldIndex = 0;
  const groups: Array<{ title: string; keys: string[] }> = [];
  
  if (basicInfo.length > 0) groups.push({ title: "Basic Information", keys: basicInfo });
  if (spaceProperties.length > 0) groups.push({ title: "Space Properties", keys: spaceProperties });
  if (statusClassification.length > 0) groups.push({ title: "Status & Classification", keys: statusClassification });
  if (contact.length > 0) groups.push({ title: "Contact", keys: contact });
  if (tagsFiles.length > 0) groups.push({ title: "Tags & Files", keys: tagsFiles });
  if (external.length > 0) groups.push({ title: "External Systems", keys: external });
  if (other.length > 0) groups.push({ title: "Other", keys: other });
  if (dates.length > 0) groups.push({ title: "Dates", keys: dates });

  return (
    <>
      {!data ? (
        <SignumLoading />
      ) : (
        <div id="NameBox">
          {groups.map((group) => {
            const startIdx = fieldIndex;
            fieldIndex += group.keys.length;
            return renderGroup(group.title, group.keys, startIdx);
          })}
        </div>
      )}
    </>
  );
};

export default DisplayNode;
