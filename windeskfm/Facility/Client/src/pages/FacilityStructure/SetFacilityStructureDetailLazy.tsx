import React, { useState, useEffect, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { TabView, TabPanel } from "primereact/tabview";
import { Button } from "primereact/button";
import DisplayNode from "./Display/DisplayNode";
import FacilityStructureService from "../../services/facilitystructure";
import useToast from "../../hooks/useToast";
import FacilityStructureHelpDeskRequests from "./components/FacilityStructureHelpDeskRequests";
import FacilityStructureTechnicalRequests from "./components/FacilityStructureTechnicalRequests";
import FacilityStructureSupportRequests from "./components/FacilityStructureSupportRequests";

const SetFacilityStructureDetailLazy: React.FC = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation(["common"]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [nodeData, setNodeData] = useState<any>(null);
  const [parents, setParents] = useState<any[]>([]);
  const [children, setChildren] = useState<any[]>([]);
  const [loadingRelations, setLoadingRelations] = useState(false);
  const [relationsLoaded, setRelationsLoaded] = useState(false);
  const [hoveredParentId, setHoveredParentId] = useState<any>(null);
  const [hoveredChildId, setHoveredChildId] = useState<any>(null);
  const { toast } = useToast();

  // Simple memoization caches for detail tab fetchers
  const nodeCacheRef = useRef<Record<string, any>>({});
  const relationsCacheRef = useRef<Record<string, { parents: any[]; children: any[] }>>({});

  const getNodeTypeIcon = () => {
    const type = nodeData?.nodeType;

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

  const sanitizeValue = (value: any) => {
    if (value === null || value === undefined) return undefined;
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed || trimmed.toLowerCase() === "undefined" || trimmed.toLowerCase() === "null") {
        return undefined;
      }
      return trimmed;
    }
    return value;
  };

  const getTypeIcon = (type?: string) => {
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

  useEffect(() => {
    if (!id) return;

    const cacheKey = String(id);
    const cached = nodeCacheRef.current[cacheKey];
    if (cached) {
      setNodeData(cached);
      return;
    }

    FacilityStructureService.nodeInfo(id, undefined)
      .then((res) => {
        nodeCacheRef.current[cacheKey] = res.data.properties;
        setNodeData(res.data.properties);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  }, [id, t, toast]);

  // Update URL with mahal name for breadcrumb display
  useEffect(() => {
    if (!nodeData) return;

    // Get mahal name with priority: name > code > architecturalCode
    const mahalName =
      sanitizeValue(nodeData?.name) ||
      sanitizeValue(nodeData?.code) ||
      sanitizeValue(nodeData?.architecturalCode);

    if (mahalName && searchParams.get("name") !== mahalName) {
      setSearchParams(
        (prev) => {
          prev.set("name", mahalName);
          return prev;
        },
        { replace: true }
      );
    }
  }, [nodeData, searchParams, setSearchParams]);

  // Load parents/children only when "Alt Mahaller" tab is active
  useEffect(() => {
    const ALT_TAB_INDEX = 1;
    if (!id || activeIndex !== ALT_TAB_INDEX || relationsLoaded || loadingRelations) {
      return;
    }

    const cacheKey = String(id);
    const cached = relationsCacheRef.current[cacheKey];
    if (cached) {
      setParents(cached.parents);
      setChildren(cached.children);
      setRelationsLoaded(true);
      return;
    }

    setLoadingRelations(true);
    FacilityStructureService.getParentsAndChildrenByAnyGivenStructureId(id)
      .then((res) => {
        const rawParents = res.data.parents || [];
        // Filter out high-level organization / structure wrapper nodes
        const parents = rawParents.filter(
          (p: any) => p?.type !== "Organization" && p?.type !== "FacilityStructure"
        );
        const children = res.data.children || [];
        relationsCacheRef.current[cacheKey] = { parents, children };
        setParents(parents);
        setChildren(children);
        setRelationsLoaded(true);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      })
      .finally(() => {
        setLoadingRelations(false);
      });
  }, [id, activeIndex, relationsLoaded, loadingRelations, t, toast]);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid #dee2e6" }}>
        <h2 style={{ margin: 0, fontWeight: 400, fontSize: "1.5rem", display: "flex", alignItems: "center" }}>
          {nodeData?.nodeType && <i className={`${getNodeTypeIcon()} mr-2`} />}
          <span>
            {sanitizeValue(nodeData?.name) ||
              sanitizeValue(nodeData?.code) ||
              sanitizeValue(nodeData?.architecturalCode) ||
              id}
          </span>
        </h2>
        {sanitizeValue(nodeData?.code) && (
          <div style={{ marginTop: "0.25rem", color: "#6c757d", fontSize: "0.9rem" }}>
            {sanitizeValue(nodeData.code)}
          </div>
        )}
      </div>

      <div style={{ flex: 1, overflow: "hidden" }}>
        <TabView
          activeIndex={activeIndex}
          onTabChange={(e) => setActiveIndex(e.index)}
          style={{ height: "100%", display: "flex", flexDirection: "column" }}
        >
          <TabPanel
            header={
              <span className="flex align-items-center">
                <i className="pi pi-home mr-2" />
                {t("Mahal")}
              </span>
            }
          >
            <div style={{ padding: "1rem", overflowY: "auto", height: "calc(100vh - 200px)" }}>
              {id && <DisplayNode displayKey={id} />}
            </div>
          </TabPanel>
          <TabPanel
            header={
              <span className="flex align-items-center">
                <i className="pi pi-sitemap mr-2" />
                {t("Alt / Üst Mahaller")}
              </span>
            }
          >
            <div style={{ padding: "1rem" }}>
              {loadingRelations && (
                <div style={{ marginBottom: "1rem", color: "#6c757d" }}>{t("Loading relations...")}</div>
              )}

              {!loadingRelations && parents.length === 0 && children.length === 0 && (
                <div style={{ color: "#6c757d" }}>{t("No related spaces found.")}</div>
              )}

              {!loadingRelations && (parents.length > 0 || children.length > 0) && (
                <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
                  <div
                    style={{
                      flex: 1,
                      minWidth: "260px",
                      borderRight: "1px solid #dee2e6",
                      paddingRight: "1rem",
                      marginRight: "1rem",
                    }}
                  >
                    <h3 style={{ marginTop: 0, marginBottom: "0.5rem" }}>{t("Üst Mahaller")}</h3>
                    <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                      {parents.map((parent) => {
                        const label = parent.name || parent.code || parent.id;
                        const url = parent.key ? `/architecture/${parent.key}` : undefined;
                        return (
                          <li
                            key={parent.id}
                            style={{
                              padding: "0.4rem 0.6rem",
                              borderBottom: "1px solid #eee",
                              backgroundColor: hoveredParentId === parent.id ? "#f5f5f5" : "transparent",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "0.5rem",
                            }}
                            onMouseEnter={() => setHoveredParentId(parent.id)}
                            onMouseLeave={() => setHoveredParentId(null)}
                          >
                            <div>
                              <div style={{ display: "flex", alignItems: "center", fontWeight: 500 }}>
                                <i className={`${getTypeIcon(parent.type)} mr-2`} />
                                {url ? (
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ textDecoration: "none", color: "inherit" }}
                                  >
                                    {label}
                                  </a>
                                ) : (
                                  label
                                )}
                              </div>
                              <div style={{ fontSize: "0.8rem", color: "#6c757d" }}>
                                {t(parent.type)} {parent.code ? `• ${parent.code}` : ""}
                              </div>
                            </div>
                            {url && (
                              <Button
                                id="OpenInNewPageBtn"
                                icon="pi pi-external-link"
                                className="p-button-rounded p-button-secondary p-button-text"
                                aria-label={t("Open In New Page")}
                                title={t("Open In New Page")}
                                onClick={() => {
                                  window.open(url, "_blank");
                                }}
                              />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      minWidth: "260px",
                      paddingLeft: "1rem",
                    }}
                  >
                    <h3 style={{ marginTop: 0, marginBottom: "0.5rem" }}>{t("Alt Mahaller")}</h3>
                    <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                      {children.map((child) => {
                        const label = child.name || child.code || child.id;
                        const url = child.key ? `/architecture/${child.key}` : undefined;
                        return (
                          <li
                            key={child.id}
                            style={{
                              padding: "0.4rem 0.6rem",
                              borderBottom: "1px solid #eee",
                              backgroundColor: hoveredChildId === child.id ? "#f5f5f5" : "transparent",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "0.5rem",
                            }}
                            onMouseEnter={() => setHoveredChildId(child.id)}
                            onMouseLeave={() => setHoveredChildId(null)}
                          >
                            <div>
                              <div style={{ display: "flex", alignItems: "center", fontWeight: 500 }}>
                                <i className={`${getTypeIcon(child.type)} mr-2`} />
                                {url ? (
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ textDecoration: "none", color: "inherit" }}
                                  >
                                    {label}
                                  </a>
                                ) : (
                                  label
                                )}
                              </div>
                              <div style={{ fontSize: "0.8rem", color: "#6c757d" }}>
                                {t(child.type)} {child.code ? `• ${child.code}` : ""}
                              </div>
                            </div>
                            {url && (
                              <Button
                                id="OpenInNewPageBtn"
                                icon="pi pi-external-link"
                                className="p-button-rounded p-button-secondary p-button-text"
                                aria-label={t("Open In New Page")}
                                title={t("Open In New Page")}
                                onClick={() => {
                                  window.open(url, "_blank");
                                }}
                              />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </TabPanel>
          <TabPanel
            header={
              <span className="flex align-items-center">
                <i className="pi pi-phone mr-2" />
                {t("Yardım Masası Talepleri")}
              </span>
            }
          >
            <div style={{ padding: "1rem", height: "100%", overflow: "hidden" }}>
              {id && (
                <FacilityStructureHelpDeskRequests
                  spaceId={id}
                  nodeType={nodeData?.nodeType}
                  nodeData={nodeData}
                />
              )}
            </div>
          </TabPanel>
          <TabPanel
            header={
              <span className="flex align-items-center">
                <i className="pi pi-wrench mr-2" />
                {t("Teknik Talepler")}
              </span>
            }
          >
            <div style={{ padding: "1rem", height: "100%", overflow: "hidden" }}>
              {id && (
                <FacilityStructureTechnicalRequests
                  spaceId={id}
                  nodeType={nodeData?.nodeType}
                  nodeData={nodeData}
                />
              )}
            </div>
          </TabPanel>
          <TabPanel
            header={
              <span className="flex align-items-center">
                <i className="pi pi-question-circle mr-2" />
                {t("Destek Talepleri")}
              </span>
            }
          >
            <div style={{ padding: "1rem", height: "100%", overflow: "hidden" }}>
              {id && (
                <FacilityStructureSupportRequests
                  spaceId={id}
                  nodeType={nodeData?.nodeType}
                  nodeData={nodeData}
                />
              )}
            </div>
          </TabPanel>
        </TabView>
      </div>
    </div>
  );
};

export default SetFacilityStructureDetailLazy;

