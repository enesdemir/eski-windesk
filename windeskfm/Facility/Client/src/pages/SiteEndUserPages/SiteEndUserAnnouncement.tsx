import { useAnnouncementsAndNewsQuery } from "@/graphql/queries/site/announcementsAndNews.queries.general.hooks";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import React, { useMemo } from "react";

interface Announcement {
  siteUid: string;
}

const SiteEndUserAnnouncement = ({ siteUid }: Announcement) => {
  const {
    data: announcementsData,
    loading: announcementLoading,
    error,
  } = useAnnouncementsAndNewsQuery({
    variables: {
      where: {
        isDeleted: false,
        type: "Announcement",
        Site_SOME: {
          uid: siteUid,
        },
      },
    },
  });

  const newAnnouncementsData = (res: any) => {
    if (!res?.announcements.length) return [];

    return res?.announcements;
  };
  const memorizedAnnouncementsData = useMemo(() => newAnnouncementsData(announcementsData), [announcementsData]);

  const formatDate = (value?: string | Date | null) => {
    if (!value) return "-";
    try {
      const d = typeof value === "string" ? new Date(value) : value;
      return new Intl.DateTimeFormat("tr-TR", {
        year: "numeric",
        month: "long",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    } catch {
      return "-";
    }
  };
  return (
    <>
      {announcementLoading ? (
        <div className="flex align-items-center justify-content-center w-full h-full">
          <i className="pi pi-spin pi-spinner text-2xl" />
        </div>
      ) : (
        memorizedAnnouncementsData.map((announcement: any) => (
          <div className="grid card flex m-3 p-3">
            <div className="col-12 p-0" style={{ position: "relative" }}>
              {announcement?.Document?.[0]?.url ? (
                <img
                  className="w-full border-round-md"
                  style={{ objectFit: "cover", display: announcementLoading ? "none" : "block" }}
                  src={announcement?.Document?.[0]?.url}
                  alt={announcement?.createdAt}
                />
              ) : (
                <div
                  className="flex align-items-center justify-content-center border-round-md"
                  style={{
                    minHeight: "200px",
                    background: "linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 50%, #94a3b8 100%)",
                  }}
                >
                  <div
                    className="flex align-items-center justify-content-center border-circle"
                    style={{
                      width: "80px",
                      height: "80px",
                      backgroundColor: "rgba(255, 255, 255, 0.3)",
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    <i className="pi pi-megaphone text-5xl" style={{ color: "#64748b" }} />
                  </div>
                </div>
              )}
            </div>
            <div key={announcement?.uid} className="col-12 p-1">
              <h4 className="m-0">{announcement?.title}</h4>
              <Tag value={`${formatDate(announcement?.createdAt)}`} severity="info" className="text-xsm mb-2" />
              <p>{announcement?.content}</p>
              {announcement?.link && (
                <div className=" flex justify-content-end">
                  <Button
                    icon="pi pi-search"
                    rounded
                    onClick={() => window.open(announcement?.link!, "_blank", "noopener,noreferrer")}
                  />
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </>
  );
};

export default SiteEndUserAnnouncement;
