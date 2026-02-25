import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AddCard } from "./AddCard";
import { Dialog } from "primereact/dialog";
import ChatProvider from "@/pages/EndUser/components/chat/context/chatcontext";
import Chat from "@/pages/EndUser/components/chat/page";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

export const AddCards: React.FC = () => {
  const [chatShow, setChatShow] = useState(false);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const chatbotFeatureFlag = useFeatureFlag("helpdesk_chatbot");
  const cardData = [
    {
      image: "/images/homePage/risk_management_2.jpg",
      title: t("Risk Management"),
      onClick: () => {
        navigate("/neoDash");
      },
    },
    {
      image: "/images/homePage/sustainability_2.jpg",
      title: t("Sustainability"),
    },
    {
      image: "/images/homePage/ai.jpg",
      title: t("AI Assistant"),
      onClick: () => {
        if (chatbotFeatureFlag) {
          setChatShow(true);
        }
      },
    },
    {
      image: "/images/homePage/iso_2.jpg",
      title: t("ISO 55000 Compatibility"),
    },
  ];
  return (
    <>
      {chatbotFeatureFlag ? (
        <Dialog
          visible={chatShow}
          position="bottom"
          contentStyle={{ overflow: "hidden" }}
          style={{ width: "30%", height: "90vh", bottom: "0", right: "0", position: "fixed" }}
          baseZIndex={1000000}
          draggable={false}
          resizable={false}
          modal={false}
          onHide={() => {
            setChatShow(false);
          }}
        >
          <ChatProvider>
            <Chat />
          </ChatProvider>
        </Dialog>
      ) : null}

      <div style={styles.mainContainer}>
        <div style={styles.container}>
          {cardData.map((card, index) => (
            <AddCard onClick={card?.onClick} key={index} image={card.image} title={card.title} />
          ))}
        </div>
      </div>
    </>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: "flex",
    gap: "2.5rem",
    // flexWrap: "wrap",
    justifyContent: "center",
    padding: "16px",
    alignItems: "center",
  },
  mainContainer: {
    width: "100%",
    height: "40vh",
    // marginBottom: -5,
    alignSelf: "end",
    position: "relative", // Required for positioning the overlay
    overflow: "hidden", // Ensures overlay stays within bounds,
    backgroundColor: "rgba(238, 238, 238, 0.6)", // Gray background with reduced opacity,
    alignItems: "center",
    justifyContent: "center",
    display: "flex",
  },
};
