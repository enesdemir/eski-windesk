import React, { useState, useCallback, useRef } from "react";
import { AutoComplete } from "primereact/autocomplete";
import { Card } from "primereact/card";
import { Tag } from "primereact/tag";
import { Message } from "primereact/message";
import { Badge } from "primereact/badge";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import axios from "axios";
import WorkOrderClassificationService from "@services/workorderclassifications";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import WorkOrderTreeClassificationForCallCenter from "./WorkOrderTreeClassificationForCallCenter";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import IssueRequestTypeByTag from "./RequestType/IssueRequestTypeByTag";
import IssueRequestTypeSlaTable from "./RequestType/IssueRequestTypeSlaTable";

interface IssueRequestTypeSearchResult {
  issueRequestType?: {
    name?: string;
    code?: string;
    description?: string;
    language?: string;
    realm?: string;
    id?: number;
    labels?: string[];
    isLeaf?: boolean;
    key?: string;
  };
  parentType?: {
    name?: string;
    code?: string;
    id?: number;
    labels?: string[];
  };
  hierarchy?: string;
  score?: number;
  [key: string]: any; // API'den gelen diğer alanlar için
}

interface IssueRequestTypeFullTextSearchProps {
  value?: IssueRequestTypeSearchResult | null;
  onChange?: (issueRequestType: IssueRequestTypeSearchResult | null) => void;
  placeholder?: string;
  showSelectedDetails?: boolean;
  required?: boolean;
  className?: string; // Add this prop
  requestTypeKey?: string;
}

const IssueRequestTypeFullTextSearch: React.FC<IssueRequestTypeFullTextSearchProps> = ({
  value = null,
  onChange,
  placeholder = "IssueRequestType arayın... (örn: fault, electric, arıza, elektrik)",
  showSelectedDetails = true,
  required = false,
  className = "", // Add this prop
  requestTypeKey,
}) => {
  const [filteredResults, setFilteredResults] = useState<IssueRequestTypeSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentSearchTerm, setCurrentSearchTerm] = useState<string>("");
  const [showIssueRequestTypes, setShowIssueRequestTypes] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout>();
  const { t } = useTranslation(["common"]);
  const [selectedNode, setSelectedNode] = useState<any>();
  const showRequestTypeQuickSearch = useFeatureFlag("call_center_request_type_quick_search");

  // Highlight colors for different words
  const highlightColors = [{ background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)", color: "#92400e" }];

  // Highlight search terms in text - supports multiple words (case-insensitive)
  const highlightText = (text: string, searchTerm: string) => {
    if (!searchTerm || !text) return text;

    // Arama terimini kelimelere ayır ve boşlukları temizle
    const searchWords = searchTerm
      .split(/\s+/)
      .filter((word) => word.length > 0)
      .map((word) => word.trim());

    if (searchWords.length === 0) return text;

    // Her kelime için regex oluştur ve escape et
    const escapedWords = searchWords.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

    // Uzun kelimelerden kısa kelimelere doğru sırala (daha uzun eşleşmeler öncelikli)
    escapedWords.sort((a, b) => b.length - a.length);

    // Tüm kelimeleri tek bir regex'te birleştir (case-insensitive)
    const combinedRegex = new RegExp(`(${escapedWords.join("|")})`, "gi");

    // Text'i split et
    const parts = text.split(combinedRegex);

    return parts.map((part, index) => {
      // Skip empty parts
      if (!part) return part;

      // Bu part highlight edilmeli mi kontrol et (case-insensitive)
      const shouldHighlight = escapedWords.some((word) => new RegExp(`^${word}$`, "i").test(part));

      if (shouldHighlight) {
        const style = {
          background: highlightColors[0].background,
          color: highlightColors[0].color,
          fontWeight: "600",
          padding: "1px 3px",
          borderRadius: "3px",
          boxShadow: "0 1px 2px rgba(0, 0, 0, 0.1)",
        };
        return (
          <span key={index} style={style}>
            {part}
          </span>
        );
      }

      return part;
    });
  };

  // API search function
  const searchIssueRequestTypes = useCallback(async (searchTerm: string) => {
    if (!searchTerm || searchTerm.length < 2) {
      setFilteredResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await WorkOrderClassificationService.searchIssueRequestTypesUsingFulltext(searchTerm, 10, 10000);

      const data = response.data;
      const results = data.results || data || [];

      // Filter out non-leaf items (disabled items)
      const leafResults = results.filter((item: IssueRequestTypeSearchResult) => item.issueRequestType?.isLeaf);

      setFilteredResults(leafResults);
    } catch (err) {
      console.error("IssueRequestType Search error:", err);

      // Axios error handling
      if (axios.isAxiosError(err)) {
        if (err.response) {
          // Server responded with error status
          setError(`API Hatası: ${err.response.status} - ${err.response.data?.message || err.message}`);
        } else if (err.request) {
          // Request was made but no response received
          setError("Sunucuya ulaşılamadı. Lütfen bağlantınızı kontrol edin.");
        } else {
          // Something else happened
          setError(`İstek hatası: ${err.message}`);
        }
      } else {
        setError(err instanceof Error ? err.message : "Bilinmeyen arama hatası");
      }

      setFilteredResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search handler
  const handleSearch = (event: { query: string }) => {
    setCurrentSearchTerm(event.query);

    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(() => {
      searchIssueRequestTypes(event.query);
    }, 300);
  };

  const handleDropdownClick = (event: any) => {
    event.originalEvent?.preventDefault();
    event.originalEvent?.stopPropagation();
    setShowIssueRequestTypes(true);
  };

  // Custom item template for dropdown
  const itemTemplate = (item: IssueRequestTypeSearchResult, searchTerm: string) => {
    const score = item.score || 0;
    const scoreColor = score > 2 ? "success" : score > 1 ? "warning" : "info";
    const scoreText = score > 2 ? "Çok İyi" : score > 1 ? "İyi" : "Kısmi";
    const hierarchy = item.hierarchy || "N/A";
    // Support both → and -> as separators
    const separator = hierarchy.includes("→") ? "→" : "->";
    const hierarchyParts = hierarchy.split(/→|->/).map((part: string) => part.trim());
    const lastHierarchy = hierarchyParts[hierarchyParts.length - 1] || "N/A";
    const issueRequestTypeName = item.issueRequestType?.name || "N/A";
    const issueRequestTypeCode = item.issueRequestType?.code;
    const issueRequestTypeDescription = item.issueRequestType?.description;
    const language = item.issueRequestType?.language;

    const itemStyles = {
      item: {
        padding: "15px",
        borderBottom: "1px solid #f0f0f0",
        transition: "all 0.2s ease",
        cursor: "pointer",
      },
      header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "12px",
      },
      hierarchy: {
        fontSize: "1.1em",
        fontWeight: "600",
        color: "#333",
        flex: 1,
      },
      details: {
        fontSize: "0.95em",
      },
      detailRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "8px",
        fontWeight: "500",
        color: "#444",
      },
      description: {
        marginBottom: "10px",
        fontStyle: "italic",
        color: "#666",
        fontSize: "0.9em",
      },
      metrics: {
        display: "flex",
        gap: "15px",
        flexWrap: "wrap" as const,
        fontSize: "0.85em",
        color: "#666",
      },
      metric: {
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
      },
      scoreMetric: {
        color: "#667eea",
        fontWeight: "500",
      },
    };

    return (
      <div style={itemStyles.item}>
        <div style={itemStyles.header}>
          <div style={itemStyles.hierarchy}>🎫 {highlightText(lastHierarchy, searchTerm)}</div>
          <Badge value={`Score: ${score.toFixed(2)}`} severity={scoreColor} style={{ fontSize: "0.7em" }} />
        </div>

        <div style={itemStyles.details}>
          <div style={itemStyles.detailRow}>
            <span>
              📋 {hierarchyParts.length > 1 && `${hierarchyParts.slice(0, -1).join(` ${separator} `)} ${separator} `}
              {highlightText(issueRequestTypeName, searchTerm)}
            </span>
            {issueRequestTypeDescription && (
              <Tag
                value={highlightText(issueRequestTypeDescription, searchTerm)}
                style={{ fontSize: "0.75em", background: "#f3f4f6", color: "#6b7280", border: "1px solid #d1d5db" }}
              />
            )}
            {language && (
              <Tag
                value={language.toUpperCase()}
                style={{ fontSize: "0.65em", background: "#e0e7ff", color: "#4338ca", border: "1px solid #c7d2fe" }}
              />
            )}
          </div>

          {issueRequestTypeDescription && (
            <div style={itemStyles.description}>💬 {highlightText(issueRequestTypeDescription, searchTerm)}</div>
          )}
        </div>
      </div>
    );
  };

  // Inline styles
  const styles = {
    container: {
      maxWidth: "1200px",
      margin: "0 auto",
      padding: "20px",
    },
    card: {
      borderRadius: "15px",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
      overflow: "hidden",
    },
    cardHeader: {
      textAlign: "center" as const,
      background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
      color: "white",
      padding: "30px",
      margin: "-1rem -1rem 2rem -1rem",
    },
    headerTitle: {
      fontSize: "2.2em",
      marginBottom: "10px",
      fontWeight: "600",
    },
    headerSubtitle: {
      fontSize: "1.1em",
      opacity: 0.95,
      margin: 0,
    },
    searchSection: {
      padding: "0 10px",
    },
    searchTips: {
      background: "#fffbeb",
      border: "1px solid #fed7aa",
      borderRadius: "8px",
      padding: "20px",
      marginBottom: "25px",
    },
    tipsTitle: {
      margin: "0 0 12px 0",
      color: "#d97706",
      fontSize: "1.1em",
    },
    tipsList: {
      margin: 0,
      paddingLeft: "20px",
    },
    tipsItem: {
      marginBottom: "8px",
      fontSize: "0.95em",
      lineHeight: 1.4,
    },
    autocompleteWrapper: {
      marginBottom: "25px",
    },
    selectedCard: {
      marginTop: "25px",
      border: "2px solid #fed7aa",
      borderRadius: "12px",
      background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
    },
    selectedTitle: {
      color: "#d97706",
      marginBottom: "15px",
      fontSize: "1.3em",
    },
    selectedDetails: {
      display: "grid",
      gap: "8px",
    },
    detailRow: {
      padding: "8px 0",
      borderBottom: "1px solid #fed7aa",
      fontSize: "0.95em",
    },
    detailLabel: {
      color: "#374151",
      marginRight: "8px",
    },
  };

  return (
    <>
      <div style={{ position: "relative", display: "flex", alignItems: "center", width: "100%" }}>
        {showRequestTypeQuickSearch ? (
          <div style={{ width: "100%", display: "flex", alignItems: "center" }}>
            <AutoComplete
              value={value}
              suggestions={filteredResults}
              completeMethod={handleSearch}
              onChange={(e) => onChange?.(e.value)}
              itemTemplate={(item) => itemTemplate(item, currentSearchTerm)}
              selectedItemTemplate={(item) => {
                if (!item) return "";
                const hierarchyParts = (item.hierarchy || "").split(/→|->/).map((part: string) => part.trim());
                return hierarchyParts[hierarchyParts.length - 1] || "";
              }}
              placeholder={placeholder}
              field="hierarchy"
              dropdown
              dropdownIcon="pi pi-ellipsis-v"
              onDropdownClick={handleDropdownClick}
              forceSelection={false}
              dropdownMode="blank"
              showEmptyMessage={currentSearchTerm.length >= 2}
              emptyMessage={t("No results found. Please enter at least 3 characters.")}
              delay={300}
              style={{ width: "100%" }}
              className={`${required ? "required" : ""} ${className}`.trim()}
            />
            {value && (
              <Button
                icon="pi pi-times"
                onClick={() => onChange?.(null)}
                style={{
                  position: "absolute",
                  right: "3rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  zIndex: 1000,
                  padding: "0",
                  border: "none",
                  background: "transparent",
                  color: "#6b7280",
                  borderRadius: "50%",
                }}
              />
            )}
          </div>
        ) : (
          <div
            className="issue-request-type-search-wrapper"
            style={{ display: "flex", alignItems: "stretch", width: "100%", minWidth: "300px" }}
          >
            <div style={{ flex: 1, minWidth: "200px" }} className="dropdown-no-right-radius">
              <div style={{ width: "100%" }}>
                <IssueRequestTypeByTag
                  placeholder={t("Select")}
                  required="required"
                  onChange={onChange}
                  style={{ width: "100%", minWidth: "200px" }}
                  value={value}
                  selectedNode={selectedNode}
                  setSelectedNode={setSelectedNode}
                />
              </div>
            </div>
            <Button
              icon="pi pi-search"
              onClick={() => setShowIssueRequestTypes(true)}
              style={{
                marginLeft: "0",
                borderTopLeftRadius: "0",
                borderBottomLeftRadius: "0",
                borderLeft: "none",
                height: "auto",
                minHeight: "2.5rem",
                padding: "0 1rem",
                flexShrink: 0,
              }}
              tooltip="Search"
              tooltipOptions={{ position: "top" }}
            />
          </div>
        )}
      </div>

      {error && <Message severity="error" text={error} style={{ marginTop: "15px" }} />}

      {showSelectedDetails && value && (
        <Card style={styles.selectedCard}>
          <div>
            <h3 style={styles.selectedTitle}>🎯 Seçilen IssueRequestType</h3>
            <div style={styles.selectedDetails}>
              <div style={styles.detailRow}>
                <strong style={styles.detailLabel}>🎫 Hierarchy:</strong>
                {(() => {
                  const hierarchyParts = (value.hierarchy || "N/A").split(/→|->/).map((part: string) => part.trim());
                  return hierarchyParts[hierarchyParts.length - 1] || "N/A";
                })()}
              </div>
              <div style={styles.detailRow}>
                <strong style={styles.detailLabel}>📋 Name:</strong>
                {value.issueRequestType?.name || "N/A"}
              </div>
              {value.issueRequestType?.code && (
                <div style={styles.detailRow}>
                  <strong style={styles.detailLabel}>🏷️ Code:</strong>
                  {value.issueRequestType.code}
                </div>
              )}
              {value.issueRequestType?.description && (
                <div style={styles.detailRow}>
                  <strong style={styles.detailLabel}>💬 Açıklama:</strong>
                  {value.issueRequestType.description}
                </div>
              )}
              <div style={styles.detailRow}>
                <strong style={styles.detailLabel}>🌐 Language:</strong>
                {value.issueRequestType?.language || "N/A"}
              </div>
            </div>
          </div>
        </Card>
      )}

      <SignumGeneralDialog
        show={showIssueRequestTypes}
        setShow={setShowIssueRequestTypes}
        onHide={() => setShowIssueRequestTypes && setShowIssueRequestTypes(false)}
        dialogStyle={{ boxShadow: "none", width: "100vw", height: "100vh" }}
        // handleSubmit={() => {
        // }}
        submitButtonLoading={loading}
      >
        {/* <div className="field col-12 md:col-12">
          <WorkOrderTreeClassificationForCallCenter
            fieldLabel="Triyaj"
            name="requestType"
            placeholder={t("Select")}
            classificationLabel="IssueRequestType"
            className="text-sm font-medium line-height-1"
            setSelectedTreeItem={setSelectedTreeItem}
            required="required"
            onlyLeafSelect={true}
            data={value?.issueRequestType?.key}
          />
        </div> */}

        <IssueRequestTypeSlaTable 
          onChange={onChange}
          setShowIssueRequestTypes={setShowIssueRequestTypes}
          setSelectedNode={setSelectedNode}
        />
      </SignumGeneralDialog>
    </>
  );
};

export default IssueRequestTypeFullTextSearch;
export type { IssueRequestTypeSearchResult };
