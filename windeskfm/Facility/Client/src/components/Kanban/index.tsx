import React, { useEffect, useState } from "react";
import { v4 as uuid4 } from "uuid";
import Board from "./components/Board";

// eslint-disable-next-line import/no-anonymous-default-export
export default function () {
  // const [dia, setDia] = useState(false);
  const [kanban, setKanban] = useState<any>({
    title: "",
    columns: [],
    newTasks: [],
  });

  useEffect(() => {
    setKanban({
      title: "Kanban",
      columns: [
        {
          id: uuid4(),
          title: "Todo",
          tasks: [
            {
              id: uuid4(),
              title: "Task1",
              description: "Description1",
            },
            {
              id: uuid4(),
              title: "Task2",
              description: "Description2",
            },
          ],
        },
        {
          id: uuid4(),
          title: "In Progress",
          tasks: [
            {
              id: uuid4(),
              title: "Task3",
              description: "Description3",
            },
          ],
        },
        {
          id: uuid4(),
          title: "Done",
          tasks: [],
        },
      ],
      newTasks: [
        {
          id: uuid4(),
          title: "Task9",
          description: "Description9",
        },
      ],
    });
  }, []);
  return (
    <div>
      {/* <Dialog
        header="Tasks"
        modal={false}
        visible={dia}
        style={{ height: "100vh", width: "25vw" }}
        onHide={() => setDia(false)}
        position="right"
      >
        <AddTasks tasks={kanban.newTasks} />
      </Dialog>
      <AddNewSection
        newTasksLength={kanban.newTasks.length}
        setKanban={setKanban}
        openNewTasksDia={() => setDia(true)}
      /> */}
      <Board kanban={kanban} setKanban={setKanban} />
    </div>
  );
}
