import React from "react";
import { Link } from "react-router-dom";

interface CardProps {
  image: string;
  title: string;
  onClick?: any;
}

export const AddCard: React.FC<CardProps> = ({ image, title, onClick }) => {
  return (
    <a onClick={onClick ?? null} style={{...styles.card}}>
      <div
      >
        <img src={image} alt={title} style={styles.image} />
        <div style={styles.title }>{title}</div>
      </div>
    </a>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  card: {
    borderRadius: "8px",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
    overflow: "hidden",
    backgroundColor: "#fff",
    height: "16rem",
  },
  image: {
    cursor : 'pointer',
    width: "100%",
    height: "180px",
    objectFit: "cover", // Ensure that the image fills its container
  },
  title: {
    cursor : 'pointer',
    padding: "16px",
    fontSize: "16px",
    fontWeight: "bold",
    textAlign: "center",
  },
};
