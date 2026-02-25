/**
 * Merkezi HelpDesk Export Hook
 *
 * Bu hook, HelpDesk tablolarındaki export işlemlerini yönetir.
 * Tablonun mevcut useGetTasks çağrısından gelen verileri kullanır,
 * export tetiklendiğinde lazyParams'ı geçici olarak değiştirir.
 *
 * Kullanım:
 * // 1. Hook'u çağır:
 * const exportHook = useHelpDeskExport({ currentLazyParams, setLazyParams, t, ... });
 *
 * // 2. effectiveLazyParams'ı useGetTasks'a ver:
 * const { memoizedTasks, workSpaceStatesData, tasksLoading, workSpaceStatesLoading } = useGetTasks({
 *   lazyParams: exportHook.effectiveLazyParams,
 *   ...
 * });
 *
 * // 3. Effect hook'unu çağır:
 * const { isLoading } = useHelpDeskExportEffect({
 *   exportState: exportHook.exportState,
 *   memoizedTasks, workSpaceStatesData, tasksLoading, workSpaceStatesLoading,
 *   ...
 * });
 *
 * // 4. ExportButton'u render et:
 * <ExportButton menuRef={exportHook.menuRef} menuItems={exportHook.menuItems} isExporting={exportHook.isExporting} isLoading={isLoading} />
 */
import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { Menu } from "primereact/menu";
import { Toast } from "primereact/toast";
import { HelpDeskTabType, LazyParams } from "./useGetTasks";
import { useExportTasksResolver } from "./useExportTasksResolver";
import {
  ExportFormat,
  exportToCsv,
  exportToPdf,
  exportToXlsx,
  getExportHeaders,
  helpDeskRowToExportRow,
} from "../utils/helpDeskExport.utils";
import type { HelpDeskIssueRow } from "../components/columnRenderers/helpDeskIssueColumnRenderers";

// ============================================================================
// Types
// ============================================================================

export interface UseHelpDeskExportParams {
  /** Tablo için mevcut lazyParams */
  currentLazyParams: LazyParams;
  /** Çeviri fonksiyonu */
  t: (key: string) => string;
}

export interface ExportState {
  isExporting: boolean;
  exportFormat: ExportFormat | null;
  setIsExporting: React.Dispatch<React.SetStateAction<boolean>>;
  setExportFormat: React.Dispatch<React.SetStateAction<ExportFormat | null>>;
  savedLazyParamsRef: React.MutableRefObject<LazyParams | null>;
  exportTriggeredRef: React.MutableRefObject<boolean>;
}

export interface UseHelpDeskExportResult {
  /** Export için kullanılacak effectiveLazyParams (useGetTasks'a ver) */
  effectiveLazyParams: LazyParams;
  /** Export state objesi (effect hook'una ver) */
  exportState: ExportState;
  /** Export devam ediyor mu */
  isExporting: boolean;
  /** Menu ref - popup için */
  menuRef: React.RefObject<Menu>;
  /** Menu items */
  menuItems: Array<{ label: string; icon: string; command: () => void }>;
}

// ============================================================================
// Main Hook
// ============================================================================

export function useHelpDeskExport({
  currentLazyParams,
  t,
}: UseHelpDeskExportParams): UseHelpDeskExportResult {
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat | null>(null);
  const menuRef = useRef<Menu>(null);
  const savedLazyParamsRef = useRef<LazyParams | null>(null);
  const exportTriggeredRef = useRef(false);

  // Export için lazyParams - tüm veriyi çek
  const effectiveLazyParams = useMemo<LazyParams>(() => {
    if (isExporting) {
      return { ...currentLazyParams, rows: 999999, first: 0, page: 0 };
    }
    return currentLazyParams;
  }, [isExporting, currentLazyParams]);

  // Export başlat
  const triggerExport = useCallback(
    (format: ExportFormat) => {
      savedLazyParamsRef.current = currentLazyParams;
      setExportFormat(format);
      setIsExporting(true);
    },
    [currentLazyParams],
  );

  // Menu items (className ile ikon renkleri ExportButton CSS'de)
  const menuItems = useMemo(
    () => [
      {
        label: t("Export as CSV"),
        icon: "pi pi-file",
        command: () => triggerExport("csv"),
        className: "export-menu-item-csv",
      },
      {
        label: t("Export as Excel"),
        icon: "pi pi-file-excel",
        command: () => triggerExport("xlsx"),
        className: "export-menu-item-excel",
      },
      {
        label: t("Export as PDF"),
        icon: "pi pi-file-pdf",
        command: () => triggerExport("pdf"),
        className: "export-menu-item-pdf",
      },
    ],
    [t, triggerExport],
  );

  const exportState: ExportState = {
    isExporting,
    exportFormat,
    setIsExporting,
    setExportFormat,
    savedLazyParamsRef,
    exportTriggeredRef,
  };

  return {
    effectiveLazyParams,
    exportState,
    isExporting,
    menuRef,
    menuItems,
  };
}

// ============================================================================
// Effect Hook (useGetTasks sonrası çağrılır)
// ============================================================================

export interface UseHelpDeskExportEffectParams {
  /** Export state objesi (useHelpDeskExport'tan) */
  exportState: ExportState;
  /** useGetTasks'tan dönen memoizedTasks */
  memoizedTasks: unknown[];
  /** useGetTasks'tan dönen workSpaceStatesData */
  workSpaceStatesData: unknown;
  /** useGetTasks'tan dönen tasksLoading */
  tasksLoading: boolean;
  /** useGetTasks'tan dönen workSpaceStatesLoading */
  workSpaceStatesLoading: boolean;
  /** LazyParams setter (tablo state'i geri yüklemek için) */
  setLazyParams: React.Dispatch<React.SetStateAction<LazyParams>>;
  /** Çeviri fonksiyonu */
  t: (key: string) => string;
  /** Toast referansı */
  toastRef?: React.RefObject<Toast>;
  /** Call center flag (priority için) */
  callCenterFlag?: boolean;
  /** SLA bilgisi gösterilsin mi */
  showSlaInfoInTaskList?: boolean;
  /** Hangi tab için export yapılacak */
  helpDeskTabType: HelpDeskTabType;
  /** Dosya adı prefix (opsiyonel) */
  filenamePrefix?: string;
  /** Tabloda frontend'de uygulanan updatedAt tarih aralığı; export da aynı filtreyi kullanır */
  updatedAtRange?: string[] | null;
  /** Tabloda görünen kolonlara göre export edilecek export key listesi; verilirse sadece bu kolonlar export edilir */
  visibleExportKeys?: string[] | null;
}

export function useHelpDeskExportEffect({
  exportState,
  memoizedTasks,
  workSpaceStatesData,
  tasksLoading,
  workSpaceStatesLoading,
  setLazyParams,
  t,
  toastRef,
  callCenterFlag = false,
  showSlaInfoInTaskList = false,
  helpDeskTabType,
  filenamePrefix,
  updatedAtRange,
  visibleExportKeys,
}: UseHelpDeskExportEffectParams): { isLoading: boolean } {
  const { isExporting, exportFormat, setIsExporting, setExportFormat, savedLazyParamsRef, exportTriggeredRef } =
    exportState;

  // Resolution hook - tüm ilişkili veriler çözülene kadar bekle
  const {
    resolvedTasks: exportResolvedTasks,
    isLoading: exportResolutionLoading,
    allDataLoaded: exportDataReady,
  } = useExportTasksResolver({
    memoizedTasks:
      isExporting && !tasksLoading && !workSpaceStatesLoading
        ? (memoizedTasks as Parameters<typeof useExportTasksResolver>[0]["memoizedTasks"])
        : [],
    workSpaceStatesData: isExporting && !tasksLoading && !workSpaceStatesLoading
      ? (workSpaceStatesData as Parameters<typeof useExportTasksResolver>[0]["workSpaceStatesData"])
      : null,
    skip: !isExporting || tasksLoading || workSpaceStatesLoading,
  });

  // Export işlemini çalıştır
  const runExport = useCallback(
    async (format: ExportFormat, data: HelpDeskIssueRow[]) => {
      setIsExporting(false);
      setExportFormat(null);

      const headers = getExportHeaders(Boolean(showSlaInfoInTaskList), visibleExportKeys ?? undefined);
      const exportOptions = {
        showSlaInfo: showSlaInfoInTaskList,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        callCenterFlag: Boolean(callCenterFlag),
        t,
      };
      const rows = data.map((r) => helpDeskRowToExportRow(r, exportOptions));

      // Dosya adını belirle
      const filenameBase = filenamePrefix || getFilenameForTab(helpDeskTabType);

      const headerLabels: Record<string, string> = {
        taskNo: t("Task No"),
        createdAt: t("Created At"),
        updatedAt: t("Updated At"),
        status: t("Status"),
        subject: t("Subject"),
        description: t("Description"),
        location: t("Location"),
        assignedUser: t("Assigned User"),
        assignedGroup: t("Assigned Group"),
        requestedBy: t("Requested By"),
        createdBy: t("Created By"),
        notes: t("Notes"),
        relatedWorks: t("Related Works"),
        priority: t("Priority"),
        remainingResponseDuration: t("Remaining Response Duration"),
        targetResponseDuration: t("Target Response Duration"),
        remainingFixDuration: t("Remaining Fix Duration"),
        targetFixDuration: t("Target Fix Duration"),
        targetResponseDate: t("Target Response Date"),
        actualResponseDate: t("Actual Response"),
        targetFixDate: t("Target Fix Date"),
        actualFixDate: t("Actual Fix"),
      };

      try {
        if (format === "csv") {
          exportToCsv(rows, headers, filenameBase, headerLabels);
        } else if (format === "xlsx") {
          await exportToXlsx(rows, headers, filenameBase, headerLabels);
        } else {
          await exportToPdf(rows, headers, filenameBase, headerLabels);
        }
        toastRef?.current?.show?.({
          severity: "success",
          summary: t("Export"),
          detail: t("Export completed successfully"),
          life: 3000,
        });
      } catch (err) {
        console.error("Export failed", err);
        toastRef?.current?.show?.({
          severity: "error",
          summary: t("Error"),
          detail: t("Export failed"),
          life: 5000,
        });
      }
    },
    [showSlaInfoInTaskList, callCenterFlag, t, toastRef, helpDeskTabType, filenamePrefix, visibleExportKeys, setIsExporting, setExportFormat],
  );

  // Export tamamlandığında çalıştır
  useEffect(() => {
    if (!isExporting || !exportFormat) {
      exportTriggeredRef.current = false;
      return;
    }
    if (tasksLoading || exportResolutionLoading) return;
    if (exportTriggeredRef.current) return;

    // Tüm çözümlemeler henüz bitmedi - bekle
    if (!exportDataReady) return;

    // Veri yok
    if (!exportResolvedTasks || exportResolvedTasks.length === 0) {
      setIsExporting(false);
      setExportFormat(null);
      if (savedLazyParamsRef.current != null) {
        setLazyParams(savedLazyParamsRef.current);
        savedLazyParamsRef.current = null;
      }
      toastRef?.current?.show?.({
        severity: "info",
        summary: t("Export"),
        detail: t("No data to export"),
        life: 3000,
      });
      return;
    }

    // Tabloda gösterilen veriyle aynı olsun: updatedAt frontend filtresi varsa uygula
    let dataToExport = exportResolvedTasks as HelpDeskIssueRow[];
    if (updatedAtRange && updatedAtRange.length >= 2) {
      const from = new Date(updatedAtRange[0]).getTime();
      const to = new Date(updatedAtRange[1]).getTime();
      dataToExport = dataToExport.filter((task) => {
        if (!task?.updatedAt) return false;
        const taskTime = new Date(task.updatedAt).getTime();
        return taskTime >= from && taskTime <= to;
      });
    }

    if (dataToExport.length === 0) {
      setIsExporting(false);
      setExportFormat(null);
      if (savedLazyParamsRef.current != null) {
        setLazyParams(savedLazyParamsRef.current);
        savedLazyParamsRef.current = null;
      }
      toastRef?.current?.show?.({
        severity: "info",
        summary: t("Export"),
        detail: t("No data to export"),
        life: 3000,
      });
      return;
    }

    exportTriggeredRef.current = true;
    runExport(exportFormat, dataToExport);
    if (savedLazyParamsRef.current != null) {
      setLazyParams(savedLazyParamsRef.current);
      savedLazyParamsRef.current = null;
    }
  }, [
    isExporting,
    exportFormat,
    tasksLoading,
    exportResolutionLoading,
    exportDataReady,
    exportResolvedTasks,
    updatedAtRange,
    runExport,
    setLazyParams,
    setIsExporting,
    setExportFormat,
    savedLazyParamsRef,
    exportTriggeredRef,
    t,
    toastRef,
  ]);

  const isLoading = isExporting && (tasksLoading || exportResolutionLoading);

  return { isLoading };
}

// ============================================================================
// Helpers
// ============================================================================

/** Tab tipine göre dosya adı belirle */
function getFilenameForTab(tabType: HelpDeskTabType): string {
  switch (tabType) {
    case HelpDeskTabType.AllOpenIssues:
      return "all_open_issues";
    case HelpDeskTabType.OurIssues:
      return "our_issues";
    case HelpDeskTabType.MyIssues:
      return "my_issues";
    case HelpDeskTabType.ApproveIssues:
      return "approve_issues";
    case HelpDeskTabType.CompletedIssues:
      return "completed_issues";
    case HelpDeskTabType.Annex22Issues:
      return "annex_22_issues";
    default:
      return "helpdesk_export";
  }
}

export default useHelpDeskExport;
