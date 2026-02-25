import React, { useEffect, useState } from "react";

import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import { useUserSessionsQuery } from "@/graphql/queries/user/user.queries.hooks";
import { useMutationMutation } from "@/graphql/mutations/user/userform.mutations.hooks";
import { useAppSelector } from "@/app/hook";
import { UserSessions } from "@/graphql/types/user.types";
import { useSocketListener } from "@/socket/useSocketListener";

type FirstLoginSessionPromptProps = {
  visible: boolean;
  onContinue?: () => void;
  onTerminateOthers?: () => void;
  title?: string;
  message?: string;
  sessionId?: string;
};

const FirstLoginSessionPrompt: React.FC<FirstLoginSessionPromptProps> = ({
  visible,
  onContinue,
  onTerminateOthers,
  title,
  message,
  sessionId,
}) => {
  const { t } = useTranslation(["common"]);

  const {
    auth: { id: userId },
  } = useAppSelector((state) => state.auth);

  const [terminating, setTerminating] = useState(false);
  const [deleteSessionMutation] = useMutationMutation();

  const { data, loading, error, refetch } = useUserSessionsQuery({
    variables: {
      uid: userId || undefined,
    },
    skip: !userId,
  });

  const userSessions = (data?.UserSessions || []).filter(
    (session): session is UserSessions => Boolean(session?.id),
  );

  const otherSessions = userSessions.filter(s => s.id !== sessionId);

  const handleContinue = () => {
    onContinue?.();
  };

  const handleTerminateOthers = async () => {
    if (otherSessions.length === 0) return;

    setTerminating(true);
    try {
      // Terminate all other sessions
      await Promise.all(
        otherSessions.map((session) =>
          deleteSessionMutation({
            variables: {
              sessionId: session.id || undefined,
            },
          }),
        ),
      );
      // Refetch sessions to update the list
      await refetch();
      // Call the callback if provided
      onTerminateOthers?.();
      // Close the modal
      onContinue?.();
    } catch (error) {
      console.error("Failed to terminate sessions:", error);
    } finally {
      setTerminating(false);
    }
  };

  useSocketListener("user_session_deleted", (data: {
    sessionId: string;
    userId?: string | undefined;
  }) => {
    console.log("User session deleted event received:", data);

    if (data?.sessionId === sessionId) {
      window.location.reload();
    }
  });

  // Show modal when visible is true - we'll handle loading/error states inside
  // Don't wait for query to complete before showing the modal
  const shouldShowModal = visible;

  const formatDate = (value?: UserSessions["start"]) => {
    if (!value) return t("Unknown");
    const parsed = typeof value === "string" || typeof value === "number" ? new Date(value) : null;
    if (parsed && !isNaN(parsed.getTime())) {
      return parsed.toLocaleString();
    }
    return String(value);
  };

  const defaultTitle = title || t("Open Sessions Detected");
  const defaultMessage = message || t("First Login Message");

  const footer = (
    <div className="flex justify-end gap-2 w-100">
      <Button
        label={t("Terminate Other Sessions and Continue")}
        className="p-button-outlined p-button-primary"
        onClick={handleTerminateOthers}
        disabled={!otherSessions.length || terminating}
        loading={terminating}
      />
      <Button label={t("Continue")} className="p-button-primary" onClick={handleContinue} />
    </div>
  );

  if (!loading && !error && !otherSessions.length) {
    return null;
  }

  return (
    <Dialog
      visible={shouldShowModal}
      header={defaultTitle}
      footer={footer}
      style={{ width: "32rem" }}
      modal
      closable={false}
      dismissableMask={false}
      onHide={() => { }}
    >
      <p style={{ marginBottom: "1rem" }}>{defaultMessage}</p>
      <div style={{ marginBottom: "1rem" }}>
        <strong>{t("Other Active Sessions")}</strong>
        {loading && <p style={{ margin: "0.5rem 0" }}>{t("Loading session details...")}</p>}
        {error && (
          <p style={{ margin: "0.5rem 0", color: "var(--red-500, #b71c1c)" }}>
            {t("Failed to load other sessions. Please try again later.")}
          </p>
        )}
        {!loading && !error && !otherSessions.length && (
          <p style={{ margin: "0.5rem 0" }}>{t("No other active sessions detected.")}</p>
        )}
        {!loading && !error && otherSessions.length > 0 && (
          <ul style={{ listStyle: "none", padding: 0, margin: "0.5rem 0", maxHeight: "12rem", overflowY: "auto" }}>
            {otherSessions.map((session) => (
              <li
                key={session.id}
                style={{
                  border: "1px solid var(--surface-border, #dee2e6)",
                  borderRadius: "6px",
                  padding: "0.75rem",
                  marginBottom: "0.5rem",
                }}
              >
                <p style={{ margin: "0.25rem 0 0" }}>
                  <strong>{t("IP Address")}:</strong> {session.ipAddress || t("Unknown")}
                </p>
                <p style={{ margin: "0.25rem 0 0" }}>
                  <strong>{t("Start Date")}:</strong> {formatDate(session.start)}
                </p>
                <p style={{ margin: "0.25rem 0 0" }}>
                  <strong>{t("Last Access Date")}:</strong> {formatDate(session.lastAccess)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Dialog>
  );
};

export default FirstLoginSessionPrompt;