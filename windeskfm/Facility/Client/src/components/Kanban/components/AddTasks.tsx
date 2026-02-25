import React from "react";
import Task from "./Task";

// eslint-disable-next-line import/no-anonymous-default-export
export default function ({ tasks }: any) {
  return (
    <div>
      {tasks.map((task: any) => {
        return <Task task={task} key={task.id} />;
      })}
    </div>
  );
}
