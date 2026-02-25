import React, { useState, useEffect, useRef, CSSProperties, useMemo } from "react";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { ListBox } from "primereact/listbox";
import { InputText } from "primereact/inputtext";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  memorizedWorkspacesData: any[];
  defaultWorkSpace: any;
  onWorkspaceChange: (e: any) => void;
  defaultLoading: boolean;
  workspacesRefetch: () => void;
  t: (key: string) => string;
  setDefaultLoading: (loading: boolean) => void;
}

export const WorkSpaceSelect = ({
  memorizedWorkspacesData,
  defaultWorkSpace,
  onWorkspaceChange,
  defaultLoading,
  workspacesRefetch,
  setDefaultLoading,
  t,
}: Params) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState(defaultWorkSpace);
  const [closing, setClosing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const siteEndUserHeader = useFeatureFlag("site_end_user_header");

  const filteredWorkspaces = useMemo(() => {
    const normalizedSearch = searchTerm.toLocaleLowerCase("tr");
    return memorizedWorkspacesData.filter((item) => item.name.toLocaleLowerCase("tr").includes(normalizedSearch));
  }, [searchTerm, memorizedWorkspacesData]);

  const handleButtonClick = () => {
    if (!dropdownOpen) {
      setDropdownOpen(true);
      setClosing(false);
      workspacesRefetch();
    } else {
      setClosing(true);
    }
  };

  const handleWorkspaceSelect = (e: any) => {
    onWorkspaceChange(e);
    setSelectedWorkspace(e.value);
    setSearchTerm("");
    setClosing(true);
  };

  const handleCloseClick = () => {
    setSearchTerm("");
    setClosing(true);
  };

  const handleAnimationEnd = () => {
    if (closing) {
      setDropdownOpen(false);
      setClosing(false);
    }
  };

  useEffect(() => {
    if (closing) {
      const timer = setTimeout(() => {
        setDropdownOpen(false);
        setClosing(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [closing]);

  const itemTemplate = (option: any) => {
    const isSelected = option.id === selectedWorkspace?.id;
    const isDefault = option.id === defaultWorkSpace?.id;
    const backgroundColor = isSelected ? "#0d89ec" : isDefault ? "#0d89ec" : "white";
    const color = isSelected ? "white" : isDefault ? "white" : "#0D89EC";
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          padding: "8px",
          borderBottom: "1px solid #e5e5e5",
          ...styles.listItem,
          backgroundColor: backgroundColor,
          color: color,
        }}
      >
        <span style={{ fontWeight: 500 }}>{option.name}</span>
      </div>
    );
  };

  return (
    <div style={styles.container as CSSProperties}>
      <Button
        onClick={handleButtonClick}
        label={
          selectedWorkspace?.name
            ? selectedWorkspace.name
            : defaultWorkSpace?.name
              ? defaultWorkSpace.name
              : defaultLoading
                ? t("Loading...")
                : t("Select Workspace")
        }
        style={styles.button as CSSProperties}
        className="bg-white border-gray-300 text-blue-500 shadow-1"
      />

      {dropdownOpen && (
        <div style={styles.overlay as CSSProperties} ref={dropdownRef}>
          <Card
            id="memet"
            style={styles.card as CSSProperties}
            className={closing ? "slide-out" : "slide-in"}
            onAnimationEnd={handleAnimationEnd}
          >
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}>{t("Available WorkSpaces")}</h3>
              <button onClick={handleCloseClick} style={styles.closeButton as CSSProperties}>
                x
              </button>
            </div>

            {/* 🔍 Arama alanı ve filtrelenmiş listbox */}
            <div>
              <InputText
                placeholder={t("Search...")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  marginBottom: "0.5rem",
                  padding: "0.5rem",
                  borderRadius: "6px",
                  border: "1px solid #ccc",
                }}
              />
              <div>
                {filteredWorkspaces.length === 0 ? (
                  <div style={{ padding: "1rem", textAlign: "center", color: "#888" }}>{t("No results found.")}</div>
                ) : (
                  <ListBox
                    options={filteredWorkspaces}
                    value={selectedWorkspace?.id}
                    onChange={handleWorkspaceSelect}
                    optionLabel="name"
                    optionValue="id"
                    itemTemplate={itemTemplate}
                    style={{ width: "100%", border: "none", boxShadow: "none" }}
                    listStyle={{ maxHeight: "550px" }}
                  />
                )}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: CSSProperties } = {
  container: {
    position: "relative",
  },
  button: {
    fontSize: "1rem",
    padding: "0.5rem 1rem",
  },
  overlay: {
    position: "fixed",
    top: 0,
    right: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "flex-start",
    zIndex: 1000,
  },
  card: {
    width: "50rem",
    height: "50rem",
    border: "none",
    margin: "1rem",
    position: "relative",
    display: "flex",
    flexDirection: "column",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.5rem",
    color: "#333",
  },
  closeButton: {
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    backgroundColor: "#EF787A",
    color: "white",
    border: "none",
    fontSize: "1.5rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
};

const css = `
  @keyframes slideIn {
    from {
      transform: translateY(-100%);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateY(0);
      opacity: 1;
    }
    to {
      transform: translateY(-100%);
      opacity: 0;
    }
  }

  .slide-in {
    animation: slideIn 0.6s forwards;
  }

  .slide-out {
    animation: slideOut 0.6s forwards;
  }
`;

const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = css;
document.head.appendChild(styleSheet);
