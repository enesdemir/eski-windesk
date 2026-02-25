import { Dialog } from "primereact/dialog";
import { useState } from "react";
import styles from "./Video.module.css";

type VideoProps = {
  youtube_id: string;
};

const Video = ({ youtube_id }: VideoProps) => {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Dialog closeOnEscape visible={visible} onHide={() => setVisible(false)} style={{ width: "70vw" }}>
        <div className={styles.heroVideo}>
          <iframe
            src={"https://www.youtube.com/embed/" + youtube_id}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      </Dialog>
      <div className="col-12 md:col-4">
        <div className="shadow-1 surface-card text-center border-round">
          <div
            className={styles.portfolioItemVideo}
            onClick={() => setVisible(true)}
            style={{
              backgroundImage: `url("https://img.youtube.com/vi/${youtube_id}/0.jpg")`,
            }}
          >
            <div className={styles.playBtn}></div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Video;
