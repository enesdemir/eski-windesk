import React from "react";
import { Card } from "primereact/card";
import { Draggable } from "react-beautiful-dnd";

// eslint-disable-next-line import/no-anonymous-default-export
export default function ({ task, index }: any) {
  return (
    <Draggable key={task.id} draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div ref={provided.innerRef as any} {...provided.draggableProps} {...provided.dragHandleProps}>
          <Card
            style={{
              padding: "10px",
              marginBottom: "10px",
              cursor: snapshot.isDragging ? "grab" : "pointer!important",
            }}
          >
            <h4 style={{ margin: 0, padding: 0 }}>{task.title}</h4>
          </Card>
        </div>
      )}
    </Draggable>
  );
}
