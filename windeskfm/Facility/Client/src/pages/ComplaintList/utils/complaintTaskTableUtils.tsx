import React from "react";
import { Tooltip } from "primereact/tooltip";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import Translator from "@/components/Translater/Translater";
import { Customers } from "@/Enums/Common/common.enum";

interface TemplateProps {
  t: (key: string) => string;
  customerCode?: string;
  callCenterFlag?: boolean;
}

export const woIdTemplate = (rowData: any) => {
  return <span>{rowData?.id ? rowData?.taskCode : "-"}</span>;
};

export const createdOnTemplate = (rowData: any) => {
  return (
    <span>{rowData?.createdAt ? convertToLocalDateTimeFromUTC(rowData?.createdAt, rowData?.timeZone) : "-"}</span>
  );
};

export const closedOnTemplate = (rowData: any) => {
  return <span>{rowData?.closedAt ? convertToLocalDateTimeFromUTC(rowData?.closedAt, rowData?.timeZone) : "-"}</span>;
};

export const woTaskTypeTemplate = (rowData: any) => {
  return <span>{rowData?.taskType ? rowData?.taskType : "-"}</span>;
};

export const woNameTemplate = (rowData: any) => {
  return <span>{rowData?.name ? rowData?.name : "-"}</span>;
};

export const ownerTemplate = (rowData: any) => {
  const userData = rowData?.requestedBy?.[0];

  if (userData) {
    let user = "-";
    if (userData?.firstName && userData?.lastName) {
      user = `${userData.firstName} ${userData.lastName}`;
    } else if (userData?.username) {
      user = userData.username;
    } else if (userData?.name) {
      user = userData.name;
    }

    return <span>{user}</span>;
  }

  return <span>-</span>;
};

export const locationTemplate = (rowData: any) => {
  const location = rowData?.requestedSpaces?.[0];

  if (location) {
    const { space, floor, block, building } = location;
    const locationName = [building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" / ");

    return <span>{locationName || "-"}</span>;
  }

  return <span>-</span>;
};

export const createPriorityTemplate = (callCenterFlag?: boolean) => (rowData: any) => {
  return callCenterFlag ? (
    <span>
      {rowData?.sla?.importanceLevelConnection?.edges?.[0]?.node?.name
        ? rowData?.sla?.importanceLevelConnection?.edges?.[0]?.node?.name
        : "-"}
    </span>
  ) : (
    <span>{rowData?.priority ? rowData?.priority?.name : "-"}</span>
  );
};

export const createDescriptionTemplate = (customerCode?: string) => (rowData: any) => {
  const description = rowData?.description || "-";
  const truncatedDescription =
    description !== "-" && description.length > 50 ? `${description.substring(0, 50)}...` : description;

  return customerCode === Customers.AlHakeem ? (
    <Translator text={truncatedDescription}></Translator>
  ) : (
    <span>{truncatedDescription}</span>
  );
};

export const assignUserTemplate = (rowData: any) => {
  const userData = rowData?.assignUser?.[0];

  if (userData) {
    let user = "-";
    if (userData?.firstName && userData?.lastName) {
      user = `${userData.firstName} ${userData.lastName}`;
    } else if (userData?.username) {
      user = userData.username;
    } else if (userData?.name) {
      user = userData.name;
    }

    return <span>{user}</span>;
  }

  return <span>-</span>;
};

export const assignGroupTemplate = (rowData: any) => {
  const group = rowData?.assignGroup?.[0];

  if (group) {
    return <span>{group?.name || "-"}</span>;
  }

  return <span>-</span>;
};

export const statusTemplate = (rowData: any) => {
  const stateColor = rowData?.currentState?.stateColor;
  let backgroundColor = undefined;

  if (stateColor) {
    const color = stateColor.startsWith("#") ? stateColor : `#${stateColor}`;
    if (color.toLowerCase() !== "#ffffff") {
      backgroundColor = color;
    }
  }

  return (
    <span
      style={{
        ...(backgroundColor && {
          backgroundColor,
          display: "inline-block",
          padding: "0.25rem 0.5rem",
          borderRadius: "0.25rem",
        }),
      }}
    >
      {rowData?.currentState?.name ? rowData?.currentState?.name : "-"}
    </span>
  );
};

export const approveStatusTemplate = (rowData: any) => {
  const currentState = rowData?.approveState?.edges?.[0]?.node?.name;

  const selectedStateId = rowData?.approveState?.edges?.[0]?.selectedState;
  const nextStateEdge = rowData?.approveState?.edges?.[0]?.node?.nextStateStatesConnection?.edges.find(
    (edge: any) => edge?.node?.id === selectedStateId,
  );
  const nextState = nextStateEdge?.node?.name;

  if (rowData?.currentStateEdge?.hasApproved === false && rowData?.currentStateEdge?.hasDone === true) {
    return (
      <>
        <span>{currentState || "-"}</span>
        {currentState && nextState && <span> → {nextState}</span>}
      </>
    );
  } else {
    const stateColor = rowData?.currentState?.stateColor;
    let backgroundColor = undefined;

    if (stateColor) {
      const color = stateColor.startsWith("#") ? stateColor : `#${stateColor}`;
      if (color.toLowerCase() !== "#ffffff") {
        backgroundColor = color;
      }
    }

    return (
      <span
        style={{
          ...(backgroundColor && {
            backgroundColor,
            display: "inline-block",
            padding: "0.25rem 0.5rem",
            borderRadius: "0.25rem",
          }),
        }}
      >
        {rowData?.currentState?.name ? rowData?.currentState?.name : "-"}
      </span>
    );
  }
};

export const createdByTemplate = (rowData: any) => {
  const userData = rowData?.createdBy?.[0];

  if (userData) {
    let user = "-";
    if (userData?.firstName && userData?.lastName) {
      user = `${userData.firstName} ${userData.lastName}`;
    } else if (userData?.username) {
      user = userData.username;
    } else if (userData?.name) {
      user = userData.name;
    }

    return <span>{user}</span>;
  }

  return <span>-</span>;
};

export const notesTemplate = (rowData: any) => {
  const notes = rowData?.notes || [];
  const notesCount = notes.length;

  if (notesCount === 0) {
    return <span>-</span>;
  }

  const tooltipId = `notes-tooltip-${rowData?.id}`;

  const sortedNotes = [...notes].sort((a, b) => {
    const dateA = new Date(a.noteDate || 0).getTime();
    const dateB = new Date(b.noteDate || 0).getTime();
    return dateB - dateA;
  });

  const notesContent = sortedNotes.map((note: any, index: number) => {
    const user = note?.user;
    let userName = "-";

    if (user?.firstName && user?.lastName) {
      userName = `${user.firstName} ${user.lastName}`;
    } else if (user?.username) {
      userName = user.username;
    }

    const noteDate = note?.noteDate ? convertToLocalDateTimeFromUTC(note.noteDate, rowData?.timeZone) : "-";

    // Remove HTML tags and decode HTML entities
    let noteText = "-";
    if (note?.note) {
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = note.note;
      noteText = tempDiv.textContent || tempDiv.innerText || note.note;
    }

    return (
      <div
        key={note.id || index}
        style={{
          marginBottom: index < sortedNotes.length - 1 ? "12px" : "0",
          paddingBottom: index < sortedNotes.length - 1 ? "12px" : "0",
          borderBottom: index < sortedNotes.length - 1 ? "1px solid #e0e0e0" : "none",
          backgroundColor: "#f8f9fa",
          padding: "12px",
          borderRadius: "6px",
        }}
      >
        <div
          style={{
            marginBottom: "8px",
            wordBreak: "break-word",
            fontSize: "0.95em",
            lineHeight: "1.5",
            whiteSpace: "pre-wrap",
            color: "#333",
          }}
        >
          {noteText}
        </div>
        <div style={{ fontSize: "0.8em", color: "#888", marginTop: "6px" }}>
          <strong>{userName}</strong> - {noteDate}
        </div>
      </div>
    );
  });

  return (
    <>
      <Tooltip target={`#${tooltipId}`} position="top">
        <div style={{ maxWidth: "400px", maxHeight: "500px", overflowY: "auto", padding: "8px" }}>{notesContent}</div>
      </Tooltip>
      <span id={tooltipId} style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}>
        <i className="pi pi-book" style={{ fontSize: "1.1rem" }}></i>
        <span>({notesCount})</span>
      </span>
    </>
  );
};

export const subjectTemplate = (rowData: any) => {
  const requestType = rowData?.additionalSupportRequestType?.[0]?.name;

  if (requestType) {
    return <span>{requestType}</span>;
  }

  return <span>-</span>;
};

export const relatedWorksTemplate = (rowData: any) => {
  const originatedByIn = rowData?.originatedByIn || [];
  const originatedByOut = rowData?.originatedByOut || [];

  const dataToDisplay =
    originatedByIn.length > 0 ? originatedByIn : originatedByOut.length > 0 ? originatedByOut : [];

  if (dataToDisplay.length > 0) {
    return (
      <span>
        {dataToDisplay.map((item: any, index: number) => (
          <span key={index}>
            {item?.taskCode || "-"}
            {index < dataToDisplay.length - 1 ? ", " : ""}
          </span>
        ))}
      </span>
    );
  }
  return <span>-</span>;
};
