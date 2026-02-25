import { useState, useEffect } from "react";
import { Carousel } from "primereact/carousel";
import { useAnnouncementsQuery } from "@/graphql/queries/announcement/announcement.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { ProgressSpinner } from "primereact/progressspinner";
import React from "react";
import { AnnouncementDialog } from "./AnnouncementDialog";
import { motion } from "framer-motion";

interface Params {
  containerClassName?: string;
}
export default function AnnouncementCarousel({ containerClassName }: Params) {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const auth = useAppSelector((state) => state.auth);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<any>(null);
  const [dialogVisible, setDialogVisible] = useState(false);

  const { data, loading } = useAnnouncementsQuery({
    variables: {
      where: {
        isDeleted: false,
        announcementStatus :  '1',
        announcementMain_SOME: {
          isDeleted: false,
          realm: auth.auth.realm,
        },
      },
      options: {
        sort: [
          {
            id: SortDirection.Desc,
          },
        ],
      },
      announcementsConnectionWhere2: {
        isDeleted: false,
        announcementStatus :  '1',
        announcementMain_SOME: {
          isDeleted: false,
          realm: auth.auth.realm,
        },
      },
      imagesWhere2: {
        isDeleted: false,
      },
      documentsWhere2: {
        isDeleted: false,
      },
    },
  });

  useEffect(() => {
    if (data) {
      setAnnouncements(data.announcements);
    }
  }, [data]);

  const handleItemClick = (announcement: any) => {
    setSelectedAnnouncement(announcement);
    setDialogVisible(true);
  };

  const truncateText = (text: string, maxLength: number) => {
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  const itemTemplate = (item: any) => {
    return (
      <motion.div
        className="bg-white pl-1 border-round-lg surface-border border-round flex align-items-center cursor-pointer"
        onClick={() => handleItemClick(item)}
        whileHover={{ scale: 1.05 }}
        style={{ height: "200px" }}
      >
        <div
          className="flex-shrink-0 justify-content-center align-items-center"
          style={{ width: "70px", height: "70px" }}
        >
          <img
            src={item.images && item.images.length > 0 ? item.images[0].url : "/images/announcement.gif"}
            alt={item.id}
            className="w-full h-full border-round"
          />
        </div>
        <div className="flex flex-column justify-content-between p-3" style={{ flexGrow: 1, wordBreak: "break-word" }}>
          <p className="m-0 mb-1 font-semibold">{truncateText(item.title, 12)}</p>
          <p className="text-sm mb-2">{truncateText(item.description, 50)}</p>
          <small className="text-right text-muted" style={{ alignSelf: "flex-end" }}>
            {new Date(item.createdAt).toLocaleDateString()}
          </small>
        </div>
      </motion.div>
    );
  };

  const _announcements = announcements ? announcements.filter((_, index) => index < 10) : [];

  const visibleNumber = _announcements.length > 5 ? 5 : _announcements.length;

  const verticalViewPortHeight = `${visibleNumber * 220}px`;

  console.log("visibleNumber", visibleNumber);

  return (
    <div className={containerClassName || "card flex justify-content-center"}>
      {loading ? (
        <ProgressSpinner />
      ) : (
        <React.Fragment>
          {visibleNumber > 0 && (
            <Carousel
              value={_announcements}
              numVisible={4}
              numScroll={4}
              orientation="vertical"
              itemTemplate={itemTemplate}
              verticalViewPortHeight={verticalViewPortHeight}
            />
          )}
          <AnnouncementDialog
            visible={dialogVisible}
            announcement={selectedAnnouncement}
            onHide={() => setDialogVisible(false)}
          />
        </React.Fragment>
      )}
    </div>
  );
}
