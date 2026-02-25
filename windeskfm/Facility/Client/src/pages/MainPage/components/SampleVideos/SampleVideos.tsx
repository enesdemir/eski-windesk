import React from "react";
import { media } from "../../data/media";
import Video from "./Video";
import { useTranslation } from "react-i18next";

const SampleVideos = () => {
  const { t } = useTranslation();
  return (
    <div
      className="px-4 py-8 md:px-6 lg:px-8"
      style={{
        background:
          "radial-gradient(69.84% 69.84% at 50% 100%, rgba(21, 101, 192, 0.15) 0%, rgba(255, 255, 255, 0) 100%)",
      }}
    >
      <div className="text-blue-600 text-xl font-medium mb-3">{t("Media")}</div>
      <div className="text-900 text-3xl font-bold mb-3">{t("Sample Videos")}</div>
      <div className="text-700">{t("Here are some sample videos to watch and learn from.")}</div>
      <div className="grid mt-7">
        {media.map((video) => (
          <React.Fragment key={video.id}>
            <Video youtube_id={video.youtube_id} />
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default SampleVideos;
