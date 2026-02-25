import React from "react";
import { Avatar } from "primereact/avatar";
import { Card } from "primereact/card";
import { EmployeesGuideQuery } from "@/graphql/types/employee.generalTypes";

interface EmployeeCardProps {
  employee: EmployeesGuideQuery["employees"][0];
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ employee }) => {
  const fullName = `${employee.firstName} ${employee.lastName}`;
  const initials = `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`.toUpperCase();

  const cardContent = (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 20,
        width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, flex: 1 }}>
        <div style={{ flexShrink: 0 }}>
          <Avatar
            label={initials}
            size="normal"
            shape="circle"
            style={{
              backgroundColor: "#6366f1",
              color: "white",
              width: "48px",
              height: "48px",
              fontSize: "1.1rem",
              fontWeight: "600",
            }}
          />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontWeight: "600",
              fontSize: "1.1rem",
              color: !employee.isActive ? "#9ca3af" : "#1a1a1a",
              marginBottom: "4px",
              lineHeight: 1.2,
            }}
          >
            {fullName}
          </div>
          <div
            style={{
              color: "#666",
              fontSize: "0.95rem",
              fontWeight: "400",
              lineHeight: 1.2,
            }}
          >
            {employee.jobTitle || "No title specified"}
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          alignItems: "flex-end",
          minWidth: 200,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end", width: "100%" }}>
          {employee.email && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                padding: "4px 0",
              }}
            >
              <i
                className="pi pi-envelope"
                style={{
                  fontSize: "1rem",
                  color: "#6366f1",
                  minWidth: 20,
                  textAlign: "center",
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontSize: "0.95rem",
                  color: "#333",
                  wordBreak: "break-all",
                  textAlign: "right",
                  fontWeight: "400",
                }}
              >
                {employee.email}
              </span>
            </div>
          )}
          {employee.phone && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                padding: "4px 0",
              }}
            >
              <i
                className="pi pi-phone"
                style={{
                  fontSize: "1rem",
                  color: "#6366f1",
                  minWidth: 20,
                  textAlign: "center",
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontSize: "0.95rem",
                  color: "#333",
                  wordBreak: "break-all",
                  textAlign: "right",
                  fontWeight: "400",
                }}
              >
                {employee.phone}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      style={{
        margin: "12px 0",
        opacity: !employee.isActive ? 0.6 : 1,
        width: "100%",
      }}
    >
      <Card
        style={{
          width: "100%",
          border: "1px solid #f0f0f0",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          transition: "box-shadow 0.2s ease, transform 0.2s ease",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.12)";
          e.currentTarget.style.transform = "translateY(-1px)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
          e.currentTarget.style.transform = "translateY(0)";
        }}
      >
        {cardContent}
      </Card>
    </div>
  );
};
