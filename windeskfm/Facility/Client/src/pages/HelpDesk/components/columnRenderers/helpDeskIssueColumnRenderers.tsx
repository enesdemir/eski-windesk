import React, { useMemo } from "react";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import Translator from "@/components/Translater/Translater";
import { Customers } from "@/Enums/Common/common.enum";
import { createDurationFormatter, getTimeDifferenceDuration } from "@/utils/duration.utils";
import { useCountdown } from "@/hooks/useCountdown";

export type PersonLike = {
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  name?: string | null;
};

export type HelpDeskNote = {
  id?: string | null;
  noteDate?: string | null;
  note?: string | null;
  user?: PersonLike | null;
};

export type HelpDeskIssueRow = {
  id?: string | null;
  taskCode?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  timeZone?: string | null;
  description?: string | null;
  priority?: { name?: string | null; code?: string | null } | null;
  sla?: { importanceLevelConnection?: { edges?: Array<{ node?: { name?: string | null } | null } | null> } | null } | null;
  slaCountDown?: {
    rspp?: SlaPart | null;
    fxpp?: SlaPart | null;
  } | null;
  requestedSpaces?: Array<{
    building?: { name?: string | null } | null;
    block?: { name?: string | null } | null;
    floor?: { name?: string | null } | null;
    space?: { name?: string | null } | null;
  }> | null;
  requestedBy?: Array<PersonLike> | null;
  assignUser?: Array<PersonLike> | null;
  assignGroup?: Array<{ name?: string | null }> | null;
  createdBy?: Array<PersonLike> | null;
  notes?: HelpDeskNote[] | null;
  issueRequestTypeMultiple?: Array<{ name?: string | null }> | null;
  originatedByIn?: Array<{ taskCode?: string | null }> | null;
  originatedByOut?: Array<{ taskCode?: string | null }> | null;
  currentState?: { name?: string | null; stateColor?: string | null } | null;
  currentStateEdge?: { hasApproved?: boolean | null; hasDone?: boolean | null } | null;
  approveState?: {
    edges?: Array<{
      selectedState?: string | null;
      node?: {
        name?: string | null;
        nextStateStatesConnection?: { edges?: Array<{ node?: { id?: string | null; name?: string | null } | null } | null> } | null;
      } | null;
    } | null>;
  } | null;
};

export type SlaPart = {
  expectedEndTime?: string | null;
  subSlaEndDate?: string | null;
  totalTime?: string | number | null;
  isDone?: boolean | null;
  isSucces?: boolean | null;
  isBlockState?: boolean | null;
  currentStateStartDate?: string | null;
};

export function getPersonDisplayName(person?: PersonLike | null): string {
  if (!person) return "-";
  const first = person.firstName?.trim();
  const last = person.lastName?.trim();
  if (first && last) return `${first} ${last}`;
  if (person.username) return person.username;
  if (person.name) return person.name;
  return "-";
}

export function getFirstDisplayName(arr?: Array<PersonLike | null> | null): string {
  const first = arr?.[0] ?? null;
  return getPersonDisplayName(first);
}

export function getLocationName(row: HelpDeskIssueRow): string {
  const location = row.requestedSpaces?.[0];
  if (!location) return "-";
  const parts = [location.building?.name, location.block?.name, location.floor?.name, location.space?.name].filter(
    (x): x is string => Boolean(x),
  );
  return parts.length ? parts.join(" / ") : "-";
}

export function truncate(text: string, max = 50): string {
  if (!text) return "-";
  if (text.length <= max) return text;
  return `${text.slice(0, max)}...`;
}

export function renderTaskNo(row: HelpDeskIssueRow): React.ReactNode {
  return <span>{row?.taskCode ?? "-"}</span>;
}

export function renderCreatedAt(row: HelpDeskIssueRow): React.ReactNode {
  const tz = row?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  return <span>{row?.createdAt ? convertToLocalDateTimeFromUTC(row.createdAt, tz) : "-"}</span>;
}

export function renderUpdatedAt(row: HelpDeskIssueRow): React.ReactNode {
  const tz = row?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  return <span>{row?.updatedAt ? convertToLocalDateTimeFromUTC(row.updatedAt, tz) : "-"}</span>;
}

export function renderSubject(row: HelpDeskIssueRow): React.ReactNode {
  const subject = row?.issueRequestTypeMultiple?.[0]?.name;
  return <span>{subject ?? "-"}</span>;
}

export function renderDescription(row: HelpDeskIssueRow, customerCode: string): React.ReactNode {
  const desc = truncate(row?.description ?? "-", 50);
  return customerCode === Customers.AlHakeem ? <Translator text={desc} /> : <span>{desc}</span>;
}

/** Priority color mapping by code (Priority1=Low, Priority2=Medium, Priority3=High, Priority4=Emergency) */
const PRIORITY_COLOR_MAP: Record<string, { bg: string; fg: string }> = {
  Priority1: { bg: "#dcfce7", fg: "#166534" },
  Priority2: { bg: "#fef3c7", fg: "#92400e" },
  Priority3: { bg: "#ffedd5", fg: "#c2410c" },
  Priority4: { bg: "#fee2e2", fg: "#991b1b" },
};

/** Icon + color style for IFM (same style as WorkOrdersInMyGroupTable) */
const PRIORITY_ICON_COLOR_MAP: Record<string, string> = {
  Priority1: "green",
  Priority2: "orange",
  Priority3: "#ea580c",
  Priority4: "red",
};

/** SLA importance level name to priority code mapping (name-based, for call center) */
const SLA_IMPORTANCE_TO_CODE: Record<string, string> = {
  low: "Priority1",
  düşük: "Priority1",
  medium: "Priority2",
  orta: "Priority2",
  high: "Priority3",
  yüksek: "Priority3",
  critical: "Priority4",
  emergency: "Priority4",
  acil: "Priority4",
  kritik: "Priority4",
};

function getPriorityColorStyle(
  priorityCode?: string | null,
  _priorityName?: string | null,
  isCallCenter?: boolean,
  slaImportanceName?: string | null,
): { backgroundColor: string; color: string; display: string; padding: string; borderRadius: string } | null {
  let code = priorityCode ?? null;
  if (isCallCenter && !code && slaImportanceName) {
    const key = String(slaImportanceName).toLowerCase().trim();
    code = SLA_IMPORTANCE_TO_CODE[key] ?? null;
  }
  if (!code) return null;
  const style = PRIORITY_COLOR_MAP[code];
  if (!style) return null;
  return {
    backgroundColor: style.bg,
    color: style.fg,
    display: "inline-block",
    padding: "0.25rem 0.5rem",
    borderRadius: "0.25rem",
  };
}

function getPriorityIconColor(priorityCode?: string | null, isCallCenter?: boolean, slaImportanceName?: string | null): string | null {
  let code = priorityCode ?? null;
  if (isCallCenter && !code && slaImportanceName) {
    const key = String(slaImportanceName).toLowerCase().trim();
    code = SLA_IMPORTANCE_TO_CODE[key] ?? null;
  }
  if (!code) return null;
  return PRIORITY_ICON_COLOR_MAP[code] ?? null;
}

export function renderPriority(row: HelpDeskIssueRow, callCenterFlag: boolean, customerCode?: string): React.ReactNode {
  const slaName = row?.sla?.importanceLevelConnection?.edges?.[0]?.node?.name ?? null;
  const priorityName = row?.priority?.name ?? null;
  const priorityCode = row?.priority?.code ?? null;
  const text = callCenterFlag ? (slaName ?? "-") : (priorityName ?? "-");

  // Color coding only for IFM (icon + color style)
  if (customerCode === Customers.IFM) {
    const iconColor = getPriorityIconColor(priorityCode, callCenterFlag, slaName);
    if (iconColor && priorityCode) {
      return (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <i className="pi pi-circle-fill" style={{ color: iconColor, fontSize: "1rem" }} />
          <span>{text}</span>
        </div>
      );
    }
    return <span>{text}</span>;
  }

  // No color coding for other customers, text only
  return <span>{text}</span>;
}

export function renderAssignedGroup(row: HelpDeskIssueRow): React.ReactNode {
  return <span>{row?.assignGroup?.[0]?.name ?? "-"}</span>;
}

export function renderStatus(
  row: HelpDeskIssueRow,
  t: (key: string) => string,
): React.ReactNode {
  const currentState = row?.approveState?.edges?.[0]?.node?.name;
  const selectedStateId = row?.approveState?.edges?.[0]?.selectedState;
  const nextStateEdge = row?.approveState?.edges?.[0]?.node?.nextStateStatesConnection?.edges?.find(
    (edge) => edge?.node?.id === selectedStateId,
  );
  const nextState = nextStateEdge?.node?.name;

  if (row?.currentStateEdge?.hasApproved === false && row?.currentStateEdge?.hasDone === true) {
    return (
      <>
        <p>{t("Waiting for Approval")}</p>
        {currentState && nextState && <p>{`[${currentState} -> ${nextState}]`}</p>}
      </>
    );
  }

  const stateName = row?.currentState?.name ?? "-";
  const stateColor = row?.currentState?.stateColor ?? null;
  const normalized = stateColor ? (stateColor.startsWith("#") ? stateColor : `#${stateColor}`) : null;
  const backgroundColor = normalized && normalized.toLowerCase() !== "#ffffff" ? normalized : undefined;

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
      {stateName}
    </span>
  );
}

export function renderRelatedWorks(row: HelpDeskIssueRow): React.ReactNode {
  const inArr = row?.originatedByIn ?? [];
  const outArr = row?.originatedByOut ?? [];
  const data = inArr.length ? inArr : outArr.length ? outArr : [];
  if (!data.length) return <span>-</span>;
  return (
    <span>
      {data.map((item, idx) => (
        <span key={`${item?.taskCode ?? "x"}-${idx}`}>
          {item?.taskCode ?? "-"}
          {idx < data.length - 1 ? ", " : ""}
        </span>
      ))}
    </span>
  );
}

export function makeDurationFormatters(t: (key: string) => string) {
  const fmt = createDurationFormatter(t);
  return {
    targetResponseDuration: (row: HelpDeskIssueRow) => (
      <span>{row?.slaCountDown?.rspp?.totalTime ? fmt(String(row.slaCountDown.rspp.totalTime)) : "-"}</span>
    ),
    targetFixDuration: (row: HelpDeskIssueRow) => (
      <span>{row?.slaCountDown?.fxpp?.totalTime ? fmt(String(row.slaCountDown.fxpp.totalTime)) : "-"}</span>
    ),
  };
}

export const SLACountdownCell = React.memo(function SLACountdownCell(props: {
  slaData: SlaPart;
  language: "tr" | "en";
  serverNowISO: string;
}) {
  const { slaData, language, serverNowISO } = props;

  const countdown = useCountdown(
    slaData?.expectedEndTime ?? null,
    serverNowISO,
    language,
    slaData?.isBlockState ?? false,
    slaData?.currentStateStartDate ?? null,
  );

  const colorStyle = useMemo(() => {
    if (slaData?.isBlockState) {
      if (countdown?.time?.startsWith("-")) return { color: "#ff6b6b", backgroundColor: "gray" as const };
      return { color: "gray" as const };
    }

    if (countdown?.color === "red" || countdown?.color === "green") return { color: countdown.color as "red" | "green" };
    return {};
  }, [countdown?.color, countdown?.time, slaData?.isBlockState]);

  return <span style={colorStyle}>{countdown?.time ? countdown.time : "-"}</span>;
});

export function renderRemainingSla(row: HelpDeskIssueRow, part: "rspp" | "fxpp", language: "tr" | "en", serverNowISO: string) {
  const data = row?.slaCountDown?.[part] ?? null;
  if (!data) return <span>-</span>;

  if (data?.isDone === false && data?.expectedEndTime) {
    return <SLACountdownCell slaData={data} language={language} serverNowISO={serverNowISO} />;
  }

  if (data?.expectedEndTime && data?.subSlaEndDate) {
    const formattedDuration = getTimeDifferenceDuration(data.expectedEndTime, data.subSlaEndDate);
    const colorStyle = data?.isSucces === true ? { color: "green" as const } : data?.isSucces === false ? { color: "red" as const } : {};
    return <span style={colorStyle}>{formattedDuration}</span>;
  }

  return <span>-</span>;
}

export function renderSlaTargetDate(row: HelpDeskIssueRow, part: "rspp" | "fxpp"): React.ReactNode {
  const expected = row?.slaCountDown?.[part]?.expectedEndTime ?? null;
  const tz = row?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  return <span>{expected ? convertToLocalDateTimeFromUTC(expected, tz) : "-"}</span>;
}

export function renderSlaActualDate(row: HelpDeskIssueRow, part: "rspp" | "fxpp"): React.ReactNode {
  const actual = row?.slaCountDown?.[part]?.subSlaEndDate ?? null;
  const tz = row?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  return <span>{actual ? convertToLocalDateTimeFromUTC(actual, tz) : "-"}</span>;
}

