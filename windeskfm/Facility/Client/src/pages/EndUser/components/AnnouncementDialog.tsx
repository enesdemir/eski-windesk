import { useEffect, useRef, useState } from "react";
import moment from "moment";
import { Galleria } from "primereact/galleria";
import { SignumGeneralDialog, SignumSlidingDialog } from "@/components/SignumComponents";
import { useTranslation } from "react-i18next";
import { Documents } from "./Documents";
interface AnnouncementDialogProps {
  visible: boolean;
  announcement: any;
  onHide: () => void;
}

export const AnnouncementDialog = ({ visible, announcement, onHide }: AnnouncementDialogProps) => {
  const { t } = useTranslation(["common"]);
  const [attachShow, setAttachShow] = useState(false);

  const [images, setImages] = useState<any>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const galleria = useRef<any>(null);

  useEffect(() => {
    if (announcement && announcement.images && announcement.images.length > 0) {
      setImages(
        announcement.images.map((image: any) => ({
          itemImageSrc: image.url,
          thumbnailImageSrc: image.url,
          alt: image.id,
        })),
      );
    }
  }, [announcement]);

  const itemTemplate = (item: any) => {
    return <img src={item.itemImageSrc} alt={item.alt} style={{ width: "100%", display: "block" }} />;
  };

  const thumbnailTemplate = (item: any) => {
    return <img src={item.thumbnailImageSrc} alt={item.alt} style={{ display: "block" }} />;
  };

  if (!announcement) return null;

  return (
    <>
      <SignumGeneralDialog show={attachShow} setShow={setAttachShow}>
        <div>
          <Documents loading={false} documents={announcement.documents} />
        </div>
      </SignumGeneralDialog>
      <SignumSlidingDialog
        setShow={onHide}
        title={announcement.title}
        show={visible}
        modal
        onHide={onHide}
        handleAttach={
          announcement.documents.length > 0
            ? () => {
                setAttachShow(true);
              }
            : undefined
        }
      >
        <div className="p-fluid">
          {announcement.images && announcement.images.length > 0 && (
            <div className="card flex justify-content-center">
              <Galleria
                ref={galleria}
                value={images as any}
                numVisible={7}
                style={{ maxWidth: "850px" }}
                activeIndex={activeIndex}
                onItemChange={(e) => setActiveIndex(e.index)}
                circular
                fullScreen
                showItemNavigators
                showThumbnails={false}
                item={itemTemplate}
                thumbnail={thumbnailTemplate}
              />
              <div className="grid" style={{ width: "100%" }}>
                {images &&
                  images.map((image: any, index: any) => {
                    let imgEl = (
                      <img
                        className="p-2"
                        src={image.thumbnailImageSrc}
                        alt={image.alt}
                        style={{ cursor: "pointer", minHeight: "100px", width: "100px" }}
                        onClick={() => {
                          setActiveIndex(index);
                          galleria.current.show();
                        }}
                      />
                    );
                    return (
                      <div className="col-3 p-2" key={index}>
                        <div className="card flex justify-content-center">{imgEl}</div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
          <div className="field">
            <p id="description" style={{
              fontSize: "1.1rem",
            }}>{announcement.description}</p>
          </div>
        </div>
      </SignumSlidingDialog>
    </>
  );
};
