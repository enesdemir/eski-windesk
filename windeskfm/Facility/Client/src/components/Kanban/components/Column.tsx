import { Card } from "primereact/card";
import React from "react";

import Task from "./Task";

// eslint-disable-next-line import/no-anonymous-default-export
export default function ({ column, isDraggingFrom, isDraggingOver, setKanban, index }: any) {
  let backgroundColor = isDraggingOver ? "lightgreen" : "unset";
  backgroundColor = isDraggingFrom ? "lightblue" : backgroundColor;
  return (
    <Card
      style={{
        height: "100%!important",
        backgroundColor,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "10px",
          marginRight: "10px",
        }}
      >
        <h5>{column.title}</h5>
      </div>
      <div
        style={{
          paddingBottom: isDraggingOver ? "100px" : 0,
          transition: "padding-bottom 0.2s ease",
        }}
      >
        {column.tasks.map((task: any, index: Number) => {
          return <Task index={index} task={task} key={index} />;
        })}
      </div>
    </Card>
  );
}
