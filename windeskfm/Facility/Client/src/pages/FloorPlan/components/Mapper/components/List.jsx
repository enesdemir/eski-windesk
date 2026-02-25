import React, { useState } from "react";
import ListItem from "./ListItem";
import AddItem from "./AddItem";
import { SignumConfirmDialog } from "@/components/SignumComponents";
import { useTranslation } from "react-i18next";

const List = ({ showAddDia, rooms, handleAddItem, handleDelete }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const {t} = useTranslation()

  const confirmAccept = () => {
    handleDelete(selectedRoom.id.toString(),() => {
      setShowConfirm(false);
    });
  };
  return (
    <div style={styles.container}>
      <SignumConfirmDialog
        message={t("Are you sure you want to delete this room?")}
        header={t("Confirm")}
        showConfirm={showConfirm}
        setShowConfirm={setShowConfirm}
        confirmAccept={confirmAccept}
      />
      <div style={styles.list}>
        {rooms.map((item, index) => (
          <ListItem key={index} name={item.space?.name} onDelete={() => {
            setShowConfirm(true);
            setSelectedRoom(item);
          }} />
        ))}
      </div>
      {showAddDia && <AddItem onAdd={handleAddItem} />}
    </div>
  );
};

const styles = {
  container: {
    width: "100%",
  },
  list: {
    maxHeight: "300px",
    overflowY: "auto",
    padding: "10px",
  },
  toggleButton: {
    marginTop: "10px",
    padding: "5px 10px",
    background: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "3px",
    cursor: "pointer",
  },
};

export default List;
