import React, { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { Divider } from "primereact/divider";
import { useAnnouncementsAndNewsQuery } from "@/graphql/queries/site/announcementsAndNews.queries.general.hooks";

const SiteAnnouncementDetailPage = () => {
  const { newsId } = useParams<{ newsId: string }>();

  const {
    data: newsData,
    loading,
    error,
  } = useAnnouncementsAndNewsQuery({
    variables: {
      where: {
        isDeleted: false,
        uid: newsId,
        type: "News",
      },
    },
  });
  const newNewsData = (res: any) => {
    if (!res?.announcements.length) return null;

    return res?.announcements[0];
  };

  const memorizedNewsData = useMemo(() => newNewsData(newsData), [newsData]);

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
    <div className="grid card mt-1">
      <div className="col-12 md:col-3 xl:col-3 relative overflow-hidden text-center">
        <img
          src={memorizedNewsData?.Document?.[0]?.url}
          className="w-full border-round-md"
          style={{ objectFit: "cover", display: loading ? "none" : "block" }}
        />
        {loading && (
          <div className="flex align-items-center justify-content-center w-full h-full">
            <i className="pi pi-spin pi-spinner text-2xl" />
          </div>
        )}
      </div>

      <div className="col-12 md:col-9 xl:col-9 pt-0">
        <div className="flex justify-content-end mb-2">
          <Tag value={`${formatDate(memorizedNewsData?.createdAt)}`} severity="info" className="text-xsm" />
        </div>

        <h2 className="m-0 text-900 text-2xl md:text-3xl">{memorizedNewsData?.title || "-"}</h2>

        <Divider className="my-3" />

        {memorizedNewsData?.content && <p className="m-0 line-height-3 text-700">{memorizedNewsData?.content}</p>}

        {memorizedNewsData?.link && (
          <div className="flex justify-content-end mt-3">
            <Button
              label="Detay"
              text
              raised
              severity="info"
              onClick={() => window.open(memorizedNewsData.link!, "_blank", "noopener,noreferrer")}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(SiteAnnouncementDetailPage);
