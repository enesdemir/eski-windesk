import { saveAs } from "file-saver";
import type { HelpDeskIssueRow } from "../components/columnRenderers/helpDeskIssueColumnRenderers";
import {
  getFirstDisplayName,
  getLocationName,
} from "../components/columnRenderers/helpDeskIssueColumnRenderers";
import { stripHtmlToText } from "./text.utils";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { getTimeDifferenceDuration } from "@/utils/duration.utils";

export type ExportFormat = "csv" | "xlsx" | "pdf";

export type ExportRow = Record<string, string>;

/**
 * Map HelpDeskIssueRow to a flat object for CSV/Excel/PDF export.
 * Uses exactly the same logic as table column templates.
 */
export function helpDeskRowToExportRow(
  row: HelpDeskIssueRow,
  options: {
    showSlaInfo?: boolean;
    timeZone?: string;
    callCenterFlag?: boolean;
    t?: (key: string) => string;
  } = {},
): ExportRow {
  const tz = row?.timeZone ?? options.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const t = options.t ?? ((key: string) => key);

  // Same as: assignUserTemplate -> getFirstDisplayName(rowData?.assignUser)
  const assignedUser = getFirstDisplayName(row?.assignUser);

  // Same as: renderAssignedGroup -> row?.assignGroup?.[0]?.name ?? "-"
  const assignedGroup = (row?.assignGroup as Array<{ name?: string | null } | null> | null)?.[0]?.name ?? "-";

  // Same as: ownerTemplate -> getFirstDisplayName(rowData?.requestedBy)
  const requestedBy = getFirstDisplayName(row?.requestedBy);

  // Same as: createdByTemplate -> getFirstDisplayName(rowData?.createdBy)
  const createdBy = getFirstDisplayName(row?.createdBy);

  // Same as: renderPriority -> callCenterFlag ? slaName : priorityName
  const slaName = (row?.sla as { importanceLevelConnection?: { edges?: Array<{ node?: { name?: string | null } | null } | null> } } | null)
    ?.importanceLevelConnection?.edges?.[0]?.node?.name ?? null;
  const priorityName = row?.priority?.name ?? null;
  const priority = options.callCenterFlag ? (slaName ?? "-") : (priorityName ?? "-");

  // Same as: renderStatus - check for approval state
  const getStatusText = (): string => {
    const currentStateName = (row?.approveState as {
      edges?: Array<{
        node?: { name?: string; nextStateStatesConnection?: { edges?: Array<{ node?: { id?: number; name?: string } }> } };
        selectedState?: number;
      }>;
    })?.edges?.[0]?.node?.name;
    const selectedStateId = (row?.approveState as {
      edges?: Array<{ selectedState?: number }>;
    })?.edges?.[0]?.selectedState;
    const nextStateEdge = (row?.approveState as {
      edges?: Array<{
        node?: { nextStateStatesConnection?: { edges?: Array<{ node?: { id?: number; name?: string } }> } };
      }>;
    })?.edges?.[0]?.node?.nextStateStatesConnection?.edges?.find(
      (edge) => edge?.node?.id === selectedStateId,
    );
    const nextState = nextStateEdge?.node?.name;

    if (row?.currentStateEdge?.hasApproved === false && row?.currentStateEdge?.hasDone === true) {
      let status = t("Waiting for Approval");
      if (currentStateName && nextState) {
        status += ` [${currentStateName} -> ${nextState}]`;
      }
      return status;
    }

    return row?.currentState?.name ?? "-";
  };

  const base: ExportRow = {
    taskNo: row?.taskCode ?? "-",
    createdAt: row?.createdAt ? (convertToLocalDateTimeFromUTC(row.createdAt, tz) ?? "-") : "-",
    updatedAt: row?.updatedAt ? (convertToLocalDateTimeFromUTC(row.updatedAt, tz) ?? "-") : "-",
    status: getStatusText(),
    subject: String(row?.issueRequestTypeMultiple?.[0]?.name ?? "-"),
    description: stripHtmlToText(row?.description ?? "").slice(0, 500) || "-",
    location: getLocationName(row),
    assignedUser,
    assignedGroup,
    requestedBy,
    createdBy,
    notes:
      Array.isArray(row?.notes) && row.notes.length > 0
        ? row.notes
            .map((n) => (n?.note ? stripHtmlToText(String(n.note)).slice(0, 100) : ""))
            .filter(Boolean)
            .join("; ") || "-"
        : "-",
    relatedWorks: Array.isArray(row?.originatedByIn)
      ? (row.originatedByIn as Array<{ taskCode?: string | null }>)
          .map((x) => x?.taskCode ?? "")
          .filter(Boolean)
          .join(", ") || "-"
      : Array.isArray(row?.originatedByOut)
        ? (row.originatedByOut as Array<{ taskCode?: string | null }>)
            .map((x) => x?.taskCode ?? "")
            .filter(Boolean)
            .join(", ") || "-"
        : "-",
    priority,
  };

  if (options.showSlaInfo) {
    const nowISO = new Date().toISOString();
    const rspp = row?.slaCountDown?.rspp;
    const fxpp = row?.slaCountDown?.fxpp;

    // Remaining Response Duration - same logic as renderRemainingSla
    if (rspp?.isDone === false && rspp?.expectedEndTime) {
      // Countdown: expected - now
      base.remainingResponseDuration = String(getTimeDifferenceDuration(rspp.expectedEndTime, nowISO));
    } else if (rspp?.expectedEndTime && rspp?.subSlaEndDate) {
      // Done: expected - actual
      base.remainingResponseDuration = String(getTimeDifferenceDuration(rspp.expectedEndTime, rspp.subSlaEndDate));
    } else {
      base.remainingResponseDuration = "-";
    }

    base.targetResponseDuration = String(rspp?.totalTime ?? "-");

    // Remaining Fix Duration - same logic as renderRemainingSla
    if (fxpp?.isDone === false && fxpp?.expectedEndTime) {
      // Countdown: expected - now
      base.remainingFixDuration = String(getTimeDifferenceDuration(fxpp.expectedEndTime, nowISO));
    } else if (fxpp?.expectedEndTime && fxpp?.subSlaEndDate) {
      // Done: expected - actual
      base.remainingFixDuration = String(getTimeDifferenceDuration(fxpp.expectedEndTime, fxpp.subSlaEndDate));
    } else {
      base.remainingFixDuration = "-";
    }

    base.targetFixDuration = String(fxpp?.totalTime ?? "-");
    base.targetResponseDate =
      row?.slaCountDown?.rspp?.expectedEndTime
        ? (convertToLocalDateTimeFromUTC(row.slaCountDown.rspp.expectedEndTime, tz) ?? "-")
        : "-";
    base.actualResponseDate =
      row?.slaCountDown?.rspp?.subSlaEndDate
        ? (convertToLocalDateTimeFromUTC(row.slaCountDown.rspp.subSlaEndDate, tz) ?? "-")
        : "-";
    base.targetFixDate =
      row?.slaCountDown?.fxpp?.expectedEndTime
        ? (convertToLocalDateTimeFromUTC(row.slaCountDown.fxpp.expectedEndTime, tz) ?? "-")
        : "-";
    base.actualFixDate =
      row?.slaCountDown?.fxpp?.subSlaEndDate
        ? (convertToLocalDateTimeFromUTC(row.slaCountDown.fxpp.subSlaEndDate, tz) ?? "-")
        : "-";
  }

  return base;
}

/** Complaint Calls export column keys */
export const COMPLAINT_CALL_EXPORT_HEADERS = [
  "taskNo",
  "assignedUser",
  "createdAt",
  "updatedAt",
  "callChannel",
  "status",
  "requestedBy",
  "description",
  "location",
] as const;

/** Map table column key to export key for Complaint/EmailWeb calls tables */
export const COMPLAINT_CALL_TABLE_KEY_TO_EXPORT_KEY: Record<string, string> = {
  code: "taskNo",
  assignUser: "assignedUser",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  callChannel: "callChannel",
  currentState: "status",
  requestedBy: "requestedBy",
  description: "description",
  requestedSpaces: "location",
};

export function getComplaintCallExportHeaders(visibleExportKeys?: string[] | null): string[] {
  const base = [...COMPLAINT_CALL_EXPORT_HEADERS];
  if (visibleExportKeys != null && visibleExportKeys.length > 0) {
    return base.filter((k) => visibleExportKeys.includes(k));
  }
  return base;
}

/** Map complaint call row (finalMappedCalls item) to ExportRow */
export function complaintCallRowToExportRow(
  row: {
    code?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    timeZone?: string | null;
    channel?: string | null;
    status?: string | null;
    description?: string | null;
    requestedBy?: Array<{ firstName?: string | null; lastName?: string | null; username?: string | null; name?: string | null }> | null;
    assignee?: Array<{ firstName?: string | null; lastName?: string | null; username?: string | null; name?: string | null }> | null;
    requestedSpaceFrom?: Array<{ building?: { name?: string | null }; block?: { name?: string | null }; floor?: { name?: string | null }; space?: { name?: string | null } }> | null;
  },
  options: { timeZone?: string; t?: (key: string) => string } = {},
): ExportRow {
  const tz = row?.timeZone ?? options.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const t = options.t ?? ((key: string) => key);

  const requestedByStr = getFirstDisplayName(row?.requestedBy);
  const assigneeStr = getFirstDisplayName(row?.assignee);
  const loc = row?.requestedSpaceFrom?.[0];
  const location =
    loc != null
      ? [loc.building?.name, loc.block?.name, loc.floor?.name, loc.space?.name].filter(Boolean).join(" / ") || "-"
      : "-";

  const statusLabel =
    row?.status === "Open"
      ? t("Open")
      : row?.status === "WorkInProgress"
        ? t("Work In Progress")
        : row?.status === "Closed"
          ? t("Closed")
          : row?.status ?? "-";

  const channelLabel =
    row?.channel === "Phone"
      ? t("Phone")
      : row?.channel === "Web"
        ? t("Web")
        : row?.channel === "Email"
          ? t("Email")
          : row?.channel === "Manual"
            ? t("Manual")
            : row?.channel === "Complaint"
              ? t("Complaint")
              : row?.channel ?? "-";

  return {
    taskNo: row?.code ?? "-",
    assignedUser: assigneeStr,
    createdAt: row?.createdAt ? (convertToLocalDateTimeFromUTC(row.createdAt, tz) ?? "-") : "-",
    updatedAt: row?.updatedAt ? (convertToLocalDateTimeFromUTC(row.updatedAt, tz) ?? "-") : "-",
    callChannel: channelLabel,
    status: statusLabel,
    requestedBy: requestedByStr,
    description: stripHtmlToText(row?.description ?? "").slice(0, 500) || "-",
    location,
  };
}

/** Appointment Issues export column keys */
export const APPOINTMENT_EXPORT_HEADERS = [
  "taskNo",
  "appointmentDate",
  "requestedBy",
  "subject",
  "description",
  "location",
  "relatedCall",
] as const;

export function getAppointmentExportHeaders(): string[] {
  return [...APPOINTMENT_EXPORT_HEADERS];
}

/** Map appointment task row (finalMappedAppointmentTasks item) to ExportRow */
export function appointmentRowToExportRow(
  row: {
    taskCode?: string | null;
    appointmentDate?: string | null;
    timeZone?: string | null;
    description?: string | null;
    requestedBy?: { firstName?: string | null; lastName?: string | null; username?: string | null; name?: string | null } | null;
    requestedSpaceFrom?: { building?: { name?: string | null }; block?: { name?: string | null }; floor?: { name?: string | null }; space?: { name?: string | null } } | null;
    issueRequestTypeMultiple?: { name?: string | null } | null;
    callConnections?: Array<{ code?: string | null }> | null;
  },
  options: { timeZone?: string; t?: (key: string) => string } = {},
): ExportRow {
  const tz = row?.timeZone ?? options.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const u = row?.requestedBy;
  const requestedByStr =
    u != null
      ? (u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.username ?? u.name ?? "-")
      : "-";
  const loc = row?.requestedSpaceFrom;
  const location =
    loc != null
      ? [loc.building?.name, loc.block?.name, loc.floor?.name, loc.space?.name].filter(Boolean).join(" / ") || "-"
      : "-";
  const relatedCall = row?.callConnections?.[0]?.code ?? "-";

  return {
    taskNo: row?.taskCode ?? "-",
    appointmentDate: row?.appointmentDate ? (convertToLocalDateTimeFromUTC(row.appointmentDate, tz) ?? "-") : "-",
    requestedBy: requestedByStr,
    subject: String(row?.issueRequestTypeMultiple?.name ?? "-"),
    description: stripHtmlToText(row?.description ?? "").slice(0, 500) || "-",
    location,
    relatedCall,
  };
}

/** Tablo kolon key → export row key eşlemesi (kolon seçimine göre export filtrelemesi için) */
export const HELPDESK_TABLE_KEY_TO_EXPORT_KEY: Record<string, string> = {
  taskNo: "taskNo",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  currentState: "status",
  issueRequestedBy: "subject",
  description: "description",
  requestedSpaces: "location",
  requestedSpacesMultiple: "location",
  assignUser: "assignedUser",
  assignedUser: "assignedUser",
  assignGroup: "assignedGroup",
  assignedGroup: "assignedGroup",
  requestedBy: "requestedBy",
  createdBy: "createdBy",
  notes: "notes",
  originatedByIn: "relatedWorks",
  priority: "priority",
  rsppRemaining: "remainingResponseDuration",
  rsppTarget: "targetResponseDuration",
  fxppRemaining: "remainingFixDuration",
  fxppTarget: "targetFixDuration",
  rsppDate: "targetResponseDate",
  rsppActualDate: "actualResponseDate",
  fxppDate: "targetFixDate",
  fxppActualDate: "actualFixDate",
};

export function getExportHeaders(showSlaInfo: boolean, visibleExportKeys?: string[] | null): string[] {
  const base = [
    "taskNo",
    "createdAt",
    "updatedAt",
    "status",
    "subject",
    "description",
    "location",
    "assignedUser",
    "assignedGroup",
    "requestedBy",
    "createdBy",
    "notes",
    "relatedWorks",
    "priority",
  ];
  if (showSlaInfo) {
    base.push(
      "remainingResponseDuration",
      "targetResponseDuration",
      "remainingFixDuration",
      "targetFixDuration",
      "targetResponseDate",
      "actualResponseDate",
      "targetFixDate",
      "actualFixDate",
    );
  }
  if (visibleExportKeys && visibleExportKeys.length > 0) {
    const set = new Set(visibleExportKeys);
    return base.filter((h) => set.has(h));
  }
  return base;
}

function escapeCsvValue(val: string): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportToCsv(
  rows: ExportRow[],
  headers: string[],
  filenameBase: string,
  headerLabels?: Record<string, string>,
): void {
  const displayHeaders = headerLabels
    ? headers.map((h) => headerLabels[h] ?? h)
    : headers;
  const headerLine = displayHeaders.map((h) => escapeCsvValue(h)).join(",");
  const dataLines = rows.map((r) => headers.map((h) => escapeCsvValue(r[h] ?? "")).join(","));
  const csv = [headerLine, ...dataLines].join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const dateStr = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "").slice(0, 8);
  saveAs(blob, `${filenameBase}_${dateStr}.csv`);
}

export async function exportToXlsx(
  rows: ExportRow[],
  headers: string[],
  filenameBase: string,
  headerLabels?: Record<string, string>,
): Promise<void> {
  const xlsx = await import("xlsx");
  const displayHeaders = headerLabels
    ? headers.map((h) => headerLabels[h] ?? h)
    : headers;
  const ordered = rows.map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => (obj[displayHeaders[i]] = r[h] ?? ""));
    return obj;
  });
  const worksheet = xlsx.utils.json_to_sheet(ordered, { header: displayHeaders });
  const workbook = { Sheets: { data: worksheet }, SheetNames: ["data"] };
  const buffer = xlsx.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
  });
  const dateStr = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "").slice(0, 8);
  saveAs(blob, `${filenameBase}_${dateStr}.xlsx`);
}

// Load Roboto font for Turkish character support in PDF
async function loadTurkishFont(doc: InstanceType<typeof import("jspdf").jsPDF>): Promise<boolean> {
  try {
    // Google Fonts CDN - Roboto Regular with Latin Extended (includes Turkish chars)
    const fontUrl = "https://fonts.gstatic.com/s/roboto/v32/KFOmCnqEu92Fr1Me5WZLCzYlKw.ttf";
    const response = await fetch(fontUrl);
    if (!response.ok) throw new Error("Font fetch failed");
    const arrayBuffer = await response.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    doc.addFileToVFS("Roboto-Regular.ttf", base64);
    doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
    doc.setFont("Roboto");
    return true;
  } catch (e) {
    console.warn("Could not load Turkish font, using default:", e);
    return false;
  }
}

export async function exportToPdf(
  rows: ExportRow[],
  headers: string[],
  filenameBase: string,
  headerLabels: Record<string, string>,
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  // Load Turkish font (Roboto with Latin Extended)
  const fontLoaded = await loadTurkishFont(doc);

  // Shorten long header labels for PDF (with correct Turkish characters)
  const shortHeaderLabels: Record<string, string> = {
    taskNo: "No",
    createdAt: "Acilma Zamani",
    status: "Durum",
    subject: "Konu",
    description: "Aciklama",
    location: "Lokasyon",
    remainingResponseDuration: "Kalan Y.S.",
    targetResponseDuration: "Hedef Y.S.",
    remainingFixDuration: "Kalan D.S.",
    targetFixDuration: "Hedef D.S.",
    targetResponseDate: "Hedef Y.T.",
    actualResponseDate: "Gercek Y.T.",
    targetFixDate: "Hedef D.T.",
    actualFixDate: "Gercek D.T.",
    assignedUser: "Atanan",
    assignedGroup: "Grup",
    requestedBy: "Talep Sahibi",
    createdBy: "Olusturan",
    relatedWorks: "Iliskili",
    notes: "Notlar",
    priority: "Oncelik",
  };

  // If font loaded, use proper Turkish characters
  const turkishHeaderLabels: Record<string, string> = {
    taskNo: "No",
    createdAt: "Açılma Zamanı",
    status: "Durum",
    subject: "Konu",
    description: "Açıklama",
    location: "Lokasyon",
    remainingResponseDuration: "Kalan Y.S.",
    targetResponseDuration: "Hedef Y.S.",
    remainingFixDuration: "Kalan D.S.",
    targetFixDuration: "Hedef D.S.",
    targetResponseDate: "Hedef Y.T.",
    actualResponseDate: "Gerçek Y.T.",
    targetFixDate: "Hedef D.T.",
    actualFixDate: "Gerçek D.T.",
    assignedUser: "Atanan",
    assignedGroup: "Grup",
    requestedBy: "Talep Sahibi",
    createdBy: "Oluşturan",
    relatedWorks: "İlişkili",
    notes: "Notlar",
    priority: "Öncelik",
  };

  const labelsToUse = fontLoaded ? turkishHeaderLabels : shortHeaderLabels;
  const colHeaders = headers.map((h) => labelsToUse[h] ?? headerLabels[h] ?? h);

  // Truncate long text fields for PDF readability
  const truncateText = (text: string, maxLen: number) => {
    if (!text || text.length <= maxLen) return text;
    return text.slice(0, maxLen) + "...";
  };

  const body = rows.map((r) =>
    headers.map((h) => {
      const val = r[h] ?? "";
      if (h === "subject" || h === "location") return truncateText(val, 30);
      if (h === "description") return truncateText(val, 40);
      if (h === "notes") return truncateText(val, 30);
      return val;
    }),
  );

  // A4 landscape width ~= 287mm, usable ~= 277mm with margins
  const pageWidth = 277;
  const colCount = headers.length;

  // Define relative column widths based on content type
  const getColWidth = (h: string): number => {
    if (h === "taskNo") return 16;
    if (h === "createdAt") return 20;
    if (h === "status") return 18;
    if (h === "subject") return 22;
    if (h === "description") return 28;
    if (h === "location") return 22;
    if (h === "assignedUser" || h === "requestedBy" || h === "createdBy") return 16;
    if (h === "assignedGroup") return 14;
    if (h === "notes") return 20;
    if (h === "relatedWorks") return 14;
    if (h === "priority") return 12;
    // SLA columns
    if (h.includes("Duration") || h.includes("Date")) return 14;
    return 14;
  };

  // Calculate total and scale to fit page
  const totalWidth = headers.reduce((sum, h) => sum + getColWidth(h), 0);
  const scale = pageWidth / totalWidth;

  const statusColumnIndex = headers.indexOf("status");

  const columnStyles: Record<number, { cellWidth: number; halign?: "left" | "center" | "right" }> = {};
  headers.forEach((h, i) => {
    const width = Math.max(10, Math.floor(getColWidth(h) * scale));
    columnStyles[i] = {
      cellWidth: width,
      halign: h === "taskNo" || h.includes("Duration") || h.includes("Date") ? "center" : "left",
    };
  });

  // Status badge colors: Onay Bekliyor (orange), Açık (blue), İşlemde (gray)
  const getStatusColors = (text: string): { fillColor: [number, number, number]; textColor: [number, number, number] } => {
    const t = String(text ?? "").toLowerCase();
    if (t.includes("onay") || t.includes("bekliyor") || t.includes("waiting") || t.includes("approval")) {
      return { fillColor: [255, 243, 224], textColor: [194, 120, 0] };
    }
    if (t.includes("açık") || t.includes("acik") || t === "open") {
      return { fillColor: [227, 242, 253], textColor: [25, 118, 210] };
    }
    if (t.includes("işlemde") || t.includes("islemde") || t.includes("process") || t.includes("_")) {
      return { fillColor: [245, 245, 245], textColor: [66, 66, 66] };
    }
    return { fillColor: [250, 250, 250], textColor: [33, 33, 33] };
  };

  autoTable(doc, {
    head: [colHeaders],
    body,
    styles: {
      fontSize: 5,
      cellPadding: 0.8,
      overflow: "linebreak",
      valign: "middle",
      lineWidth: 0.05,
      font: fontLoaded ? "Roboto" : "helvetica",
    },
    headStyles: {
      fontSize: 5,
      fontStyle: "bold",
      fillColor: [41, 128, 185],
      textColor: [255, 255, 255],
      halign: "center",
      valign: "middle",
      minCellHeight: 6,
      font: fontLoaded ? "Roboto" : "helvetica",
      lineWidth: 0.05,
    },
    columnStyles,
    margin: { top: 8, left: 5, right: 5 },
    tableWidth: "wrap",
    showHead: "everyPage",
    didParseCell: (data) => {
      if (data.section !== "body") return;
      const statusText = String(data.cell?.raw ?? "");
      const rowIndex = data.row?.index ?? 0;
      const isEvenRow = rowIndex % 2 === 0;
      const zebraFill: [number, number, number] = isEvenRow ? [248, 248, 248] : [255, 255, 255];

      if (data.column.index === statusColumnIndex) {
        const colors = getStatusColors(statusText);
        (data.cell.styles as { fillColor?: number[]; textColor?: number[] }).fillColor = colors.fillColor;
        (data.cell.styles as { fillColor?: number[]; textColor?: number[] }).textColor = colors.textColor;
      } else {
        (data.cell.styles as { fillColor?: number[] }).fillColor = zebraFill;
      }
    },
  });
  const dateStr = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "").slice(0, 8);
  doc.save(`${filenameBase}_${dateStr}.pdf`);
}
