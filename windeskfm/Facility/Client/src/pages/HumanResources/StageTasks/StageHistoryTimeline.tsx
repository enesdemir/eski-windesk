import React from "react";
import { useTranslation } from "react-i18next";

interface StageHistoryTimelineProps {
  stages: any[];
  currentLevel?: number;
  reviewsByStage?: Map<string, any[]> | Record<string, any[]>; // optional: from useGetMyPendingStages
}

export function StageHistoryTimeline({ stages, currentLevel, reviewsByStage }: StageHistoryTimelineProps) {
  const { t } = useTranslation();
  const visible = (stages || [])
    .filter((s) => (s.level ?? 0) <= (currentLevel ?? 0))
    .sort((a, b) => (a.level ?? 0) - (b.level ?? 0));

  if (!visible.length) return <div className="text-500 text-sm">{t("No stage history")}</div>;

  return (
    <>
      <div className="flow-row">
        {visible.map((st, index) => {
          const externalReviews =
            (reviewsByStage && (reviewsByStage as Map<string, any[]>).get
              ? (reviewsByStage as Map<string, any[]>).get(st.uid)
              : (reviewsByStage as Record<string, any[]>)?.[st.uid]) || [];
          const mergedReviews = externalReviews.length ? externalReviews : st.reviews || [];
          return (
            <div key={st.uid} className="row-item">
              <div
                className={`node ${st.status === "IN_PROGRESS" ? "node-inprogress" : ""} ${st.status === "COMPLETED" ? "node-completed" : ""}`}
                title={`${t(st.name)} • ${t(st.status)}`}
              >
                <div className="node-circle">
                  <span className="node-initials">{(t(st.name) || "").slice(0, 2)}</span>
                </div>
                <div className="node-label">{t(st.name)}</div>
                <div className="node-meta text-500 text-sm">
                  <span>
                    #{st.level ?? "-"}• {t(st.status)}
                  </span>
                </div>
                {(st.comments || typeof st.score === "number") && (
                  <div className="node-meta text-600 text-sm">
                    {st.comments ? `${t("Comments")}: ${st.comments}` : null}
                    {typeof st.score === "number" ? ` • ${t("Score")}: ${st.score}` : null}
                  </div>
                )}
                {mergedReviews?.length ? (
                  <div className="node-meta">
                    <div className="reviewer-row">
                      <div className="reviewer-list">
                        {mergedReviews
                          .filter((rv: any) => rv?.reviewer?.firstName || rv?.reviewer?.lastName || rv?.comments)
                          .map((rv: any, idx: number) => {
                            const name = `${rv.reviewer?.firstName ?? ""} ${rv.reviewer?.lastName ?? ""}`.trim();
                            const initials = (name || t("Reviewer"))
                              .split(" ")
                              .map((p) => p[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase();
                            return (
                              <div className="review-item" key={idx}>
                                <div className="review-header">
                                  <div className="review-avatar">{initials}</div>
                                  <div className="review-header-col">
                                    <div className="review-header-top">
                                      <span className="review-name">{name || t("Reviewer")}</span>
                                      {rv.decision ? (
                                        <span className={`decision-chip ${String(rv.decision).toLowerCase()}`}>
                                          {rv.decision}
                                        </span>
                                      ) : null}
                                      {rv.reviewedAt ? (
                                        <span className="review-time">{new Date(rv.reviewedAt).toLocaleString()}</span>
                                      ) : null}
                                    </div>
                                    {rv.comments ? <div className="review-comment-block">{rv.comments}</div> : null}
                                    <div className="review-stage-note">{t(st.name)}</div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
              {index < visible.length - 1 && (
                <div className="h-connector">
                  <div className="h-line" />
                  <div className="h-arrow" />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <style>{`
      .flow-row { display: flex; align-items: center; gap: 1rem; overflow-x: auto; padding: 0.5rem 0.25rem; }
      .row-item { display: flex; align-items: center; gap: 1rem; }
      .node { display: flex; flex-direction: column; align-items: center; min-width: 140px; }
      .node-circle { width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:600; font-size:.9rem; box-shadow: 0 6px 16px rgba(0,0,0,.12); border:2px solid rgba(255,255,255,.2); }
      .node-inprogress .node-circle { background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-600) 100%); }
      .node-completed .node-circle { background: linear-gradient(135deg, var(--teal-400) 0%, var(--teal-600) 100%); }
      .node-label { margin-top: .35rem; font-weight: 600; color: var(--text-color); text-align:center; }
      .node-meta { margin-top: .15rem; display:flex; flex-direction: column; gap:.25rem; color: var(--text-color); }
      .reviewer-row { display:flex; align-items:flex-start; gap:.5rem; margin-top:.5rem; }
      .reviewer-label { font-weight: 700; color: var(--text-color); }
      .reviewer-list { display:flex; flex-direction: column; gap:.5rem; }
      .review-item { display:flex; flex-direction:column; gap:.35rem; padding:.5rem .6rem; border:1px solid var(--surface-border); border-radius:.5rem; background: var(--surface-50); }
      .review-header { display:flex; align-items:flex-start; gap:.5rem; }
      .review-avatar { width:24px; height:24px; border-radius:50%; background: var(--surface-300); color: var(--text-color); display:flex; align-items:center; justify-content:center; font-size:.75rem; font-weight:700; }
      .review-header-col { display:flex; flex-direction:column; gap:.25rem; flex:1; }
      .review-header-top { display:flex; align-items:center; gap:.5rem; }
      .review-name { font-weight: 700; }
      .decision-chip { padding:.05rem .4rem; border-radius:999px; font-size:.75rem; font-weight:700; background: var(--surface-200); }
      .decision-chip.approved { background: rgba(16,185,129,.15); color: #065f46; }
      .decision-chip.rejected { background: rgba(239,68,68,.15); color: #7f1d1d; }
      .review-time { margin-left:auto; font-size:.75rem; color: var(--text-color-secondary, #6b7280); }
      .review-comment-block { color: var(--text-color); background: var(--surface-100); border:1px solid var(--surface-border); border-radius:.35rem; padding:.45rem .55rem; font-size:.9rem; }
      .review-stage-note { font-size:.75rem; color: var(--text-color-secondary, #6b7280); }
      .h-connector { position: relative; width: clamp(80px, 10vw, 140px); height: 2px; background: linear-gradient(90deg, var(--surface-200), var(--surface-400)); display:flex; align-items:center; justify-content:center; }
      .h-connector .h-line { width:100%; height:2px; }
      .h-connector .h-arrow { position:absolute; right:-6px; width:0; height:0; border-top:6px solid transparent; border-bottom:6px solid transparent; border-left:8px solid var(--surface-border); }
      @media (max-width: 768px) { .node { min-width: 120px; } }
      `}</style>
    </>
  );
}
