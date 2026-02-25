import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import type { ReportColumn } from "../types";
import env from "@env";

/**
 * Export job status types
 */
export type ExportStatus = "idle" | "starting" | "waiting" | "tracking" | "completed" | "failed";

/**
 * State of an export job
 */
export interface ExportJobState {
  /** Current status of the export job */
  status: ExportStatus;
  /** Unique job identifier from the server */
  jobId: string | null;
  /** Progress percentage (0-100) */
  progress: number;
  /** Name of the file to be downloaded */
  fileName: string | null;
  /** Error message if the job failed */
  error: string | null;
}

/**
 * Request body sent to the backend to start an export job
 */
export interface ExportApiRequest {
  /** Export format */
  format: "csv" | "xlsx";
  /** Full GraphQL query string */
  query: string;
  /** GraphQL variables (including where clause) */
  variables: { [key: string]: any };
  /** Mapping of field names to column headers */
  columnMapping: { [key: string]: string };
  /** Optional mapping of field names to column formats (e.g., "number", "date") */
  columnFormats?: { [key: string]: string };
  /** Optional total row count */
  rowCount?: number;
}

/**
 * API client interface for making HTTP requests
 */
export interface ApiClient {
  /** Asynchronous POST request function */
  post: (url: string, body: any) => Promise<any>;
}

/**
 * Parameters for useReportTableExport hook
 * @template T - The type of data row
 */
interface UseReportTableExportParams<T extends Record<string, any>> {
  /** Current visible columns (to create the columnMapping) */
  columns: ReportColumn<T>[];
  /** Full GraphQL query string used to fetch the data */
  graphqlQuery: string;
  /** Current GraphQL variables (including the where clause) */
  graphqlVariables: { [key: string]: any };
  /** API client providing async post function */
  apiClient: ApiClient;
  /** Total count of records */
  totalRecords?: number;
  /** Table title for custom file naming */
  title?: string;
}

/**
 * Hook to manage asynchronous server-side export functionality for ReportTable
 * Uses HTTP POST to start jobs and Server-Sent Events (SSE) to track progress
 * @template T - The type of data row
 * @param params - Export configuration parameters
 * @returns Object containing export job state, start function, and loading flag
 */
export function useReportTableExport<T extends Record<string, any>>({
  columns,
  graphqlQuery,
  graphqlVariables,
  apiClient,
  totalRecords,
  title,
}: UseReportTableExportParams<T>) {
  const { t } = useTranslation(["common"]);
  const eventSourceRef = useRef<EventSource | null>(null);

  const [exportJobState, setExportJobState] = useState<ExportJobState>({
    status: "idle",
    jobId: null,
    progress: 0,
    fileName: null,
    error: null,
  });

  /**
   * Helper function to build URL by directly joining env URL and endpoint
   * Same as WorksListTabs.tsx: `${env.VITE_API_CLICK_HOUSE_URL}export-direct`
   */
  const buildUrl = (endpoint: string): string => {
    if (!env.VITE_API_CLICK_HOUSE_URL) {
      throw new Error(t("Export service URL is not configured"));
    }
    // Direct concatenation like WorksListTabs.tsx
    return `${env.VITE_API_CLICK_HOUSE_URL}${endpoint}`;
  };

  /**
   * Creates column mapping from visible columns
   * Maps field names to their display headers
   */
  const createColumnMapping = (): { [key: string]: string } => {
    const mapping: { [key: string]: string } = {};
    columns.forEach((col) => {
      const fieldKey = col.field as string;
      mapping[fieldKey] = col.header;
    });
    return mapping;
  };

  /**
   * Creates column formats mapping (optional)
   * Currently returns empty object, can be extended if ReportColumn gets format property
   */
  const createColumnFormats = (): { [key: string]: string } => {
    // TODO: If ReportColumn gets a format property, map it here
    // For now, return empty object
    return {};
  };

  /**
   * Removes @api directive from GraphQL query string
   * Backend doesn't need this directive
   * Removes @api(name: generalHasura) or any @api directive completely
   */
  const cleanGraphQLQuery = (query: string): string => {
    // Remove @api(...) including @api(name: generalHasura)
    return query.replace(/@api\s*\([^)]*\)/g, "").trim();
  };

  /**
   * Phase B: Track job progress using Server-Sent Events (SSE)
   * @param jobId - Unique job identifier
   */
  const trackJobProgress = (jobId: string): void => {
    // Close any existing EventSource connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSourceUrl = buildUrl(`job-stream/${jobId}`);
    const eventSource = new EventSource(eventSourceUrl);

    eventSourceRef.current = eventSource;

    // Update status to tracking
    setExportJobState((prev) => ({
      ...prev,
      status: "tracking",
    }));

    // Sunucudan mesaj geldiğinde (progress updates)
    eventSource.onmessage = function (event: MessageEvent) {
      try {
        const data = JSON.parse(event.data);
        console.log("Progress:", data.progress, "Status:", data.state);

        // Update status if state is provided
        if (data.state) {
          if (data.state === "waiting") {
            setExportJobState((prev) => ({
              ...prev,
              status: "waiting",
            }));
          } else if (data.state === "active") {
            setExportJobState((prev) => ({
              ...prev,
              status: "tracking",
            }));
          }
        }

        // Update progress if available
        if (typeof data.progress === "number") {
          setExportJobState((prev) => ({
            ...prev,
            progress: Math.min(100, Math.max(0, data.progress)),
          }));
        }
      } catch (error) {
        console.error("Failed to parse message event:", error, "Raw data:", event.data);
      }
    };

    // İş bittiğinde veya hata olduğunda
    eventSource.addEventListener("close", function (event: MessageEvent) {
      try {
        const data = JSON.parse(event.data);
        console.log("Job finished!", data);

        if (data.state === "completed") {
          const fileName = data.result?.fileName || data.fileName;

          if (fileName) {
            setExportJobState((prev) => ({
              ...prev,
              status: "completed",
              progress: 100,
              fileName: fileName,
            }));

            // Phase C: Download file with custom name (table title + date)
            const downloadUrl = buildUrl(`download/${fileName}?jobId=${jobId}`);
            console.log("Download URL:", downloadUrl);
            
            // Generate custom file name: table title + today's date and time
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const hours = String(today.getHours()).padStart(2, '0');
            const minutes = String(today.getMinutes()).padStart(2, '0');
            const seconds = String(today.getSeconds()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`; // YYYY-MM-DD_HH-MM-SS format
            
            // Sanitize title: remove special chars, replace spaces with underscores, keep Turkish chars
            // Keep original case (don't convert to lowercase) for better readability
            const sanitizedTitle = title 
              ? title
                  .replace(/[^a-zA-Z0-9\sçğıöşüÇĞIİÖŞÜ]/g, '') // Keep Turkish chars and alphanumeric
                  .replace(/\s+/g, '_')
              : 'export';
            const fileExtension = fileName.split('.').pop() || 'xlsx';
            const customFileName = `${sanitizedTitle}_${dateStr}.${fileExtension}`;
            
            // Download file with custom name using fetch
            fetch(downloadUrl)
              .then((response) => {
                if (!response.ok) {
                  throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.blob();
              })
              .then((blob) => {
                // Create download link
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = customFileName;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
              })
              .catch((error) => {
                console.error("Download failed:", error);
                // Fallback to direct download
                window.location.href = downloadUrl;
              });
          } else {
            console.error("Job completed but no fileName in response:", data);
            setExportJobState((prev) => ({
              ...prev,
              status: "failed",
              error: t("Export completed but file name is missing"),
            }));
          }
        } else {
          // Job failed
          const errorMessage = data.result?.error || data.error || data.message || t("Export job failed");
          console.error("Job failed:", data.result || data);
          setExportJobState((prev) => ({
            ...prev,
            status: "failed",
            error: errorMessage,
          }));
        }
      } catch (error) {
        console.error("Failed to parse close event:", error, "Raw data:", event.data);
        setExportJobState((prev) => ({
          ...prev,
          status: "failed",
          error: t("Failed to process export completion"),
        }));
      } finally {
        // Always close EventSource on close event
        eventSource.close();
        eventSourceRef.current = null;
      }
    });

    // Bağlantı hatası
    eventSource.onerror = function (err: Event) {
      console.error("EventSource failed:", err);
      setExportJobState((prev) => ({
        ...prev,
        status: "failed",
        error: t("Connection to export service failed"),
      }));
      eventSource.close();
      eventSourceRef.current = null;
    };
  };

  /**
   * Phase A: Start export job by sending POST request to the backend
   * @param format - Export format ('csv' or 'xlsx')
   */
  const startExportJob = async (format: "csv" | "xlsx"): Promise<void> => {
    // Reset any previous state
    setExportJobState({
      status: "starting",
      jobId: null,
      progress: 0,
      fileName: null,
      error: null,
    });

    try {
      // Create column mapping and formats from visible columns
      const columnMapping = createColumnMapping();
      const columnFormats = createColumnFormats();

      // Clean GraphQL query (remove @api directive)
      const cleanedQuery = cleanGraphQLQuery(graphqlQuery);

      // Build the request body
      const requestBody: ExportApiRequest = {
        format,
        query: cleanedQuery,
        variables: graphqlVariables,
        columnMapping,
        ...(Object.keys(columnFormats).length > 0 && { columnFormats }),
        ...(totalRecords !== undefined && { rowCount: totalRecords }),
      };

      // Send POST request to start the export job
      const exportQueueUrl = buildUrl("export-queue");
      console.log("Export Queue URL:", exportQueueUrl);
      console.log("Base API URL:", env.VITE_API_CLICK_HOUSE_URL);
      console.log("GraphQL Query (first 200 chars):", cleanedQuery.substring(0, 200));
      console.log("GraphQL Query contains @api:", cleanedQuery.includes("@api"));
      console.log("Request Body:", JSON.stringify(requestBody, null, 2));

      const response = await apiClient.post(exportQueueUrl, requestBody);
      console.log("Export Response:", response);

      // Check if response contains jobId (according to API docs: { success: true, jobId: "15" })
      if (response && (response.jobId || (response.success && response.jobId))) {
        const jobId = response.jobId;
        setExportJobState((prev) => ({
          ...prev,
          jobId: jobId,
        }));

        // Phase B: Start tracking job progress
        trackJobProgress(jobId);
      } else {
        throw new Error(t("Invalid response from export service: missing jobId"));
      }
    } catch (error: any) {
      console.error("Failed to start export job:", error);
      setExportJobState((prev) => ({
        ...prev,
        status: "failed",
        error: error?.message || t("Failed to start export job"),
      }));
    }
  };

  // Cleanup EventSource on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, []);

  // Computed: Check if export is in progress
  const isExporting = exportJobState.status === "starting" || exportJobState.status === "waiting" || exportJobState.status === "tracking";

  return {
    exportJobState,
    startExportJob,
    isExporting,
  };
}
