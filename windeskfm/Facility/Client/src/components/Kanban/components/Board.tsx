import React from "react";
import { Card } from "primereact/card";
import { DragDropContext, Droppable } from "react-beautiful-dnd";
import Column from "./Column";

// eslint-disable-next-line import/no-anonymous-default-export
export default function ({ kanban, setKanban }: any) {
  const onDragEnd = async ({ source, destination }: any) => {
    if (!destination) return;
    const sourceColIndex = kanban.columns.findIndex((e: any) => e.id === source.droppableId);
    const destinationColIndex = kanban.columns.findIndex((e: any) => e.id === destination.droppableId);
    const sourceCol = kanban.columns[sourceColIndex];
    const destinationCol = kanban.columns[destinationColIndex];

    // const sourceSectionId = sourceCol.id;
    // const destinationSectionId = destinationCol.id;

    const sourceTasks = [...sourceCol.tasks];
    const destinationTasks = [...destinationCol.tasks];

    if (source.droppableId !== destination.droppableId) {
      const [removed] = sourceTasks.splice(source.index, 1);
      destinationTasks.splice(destination.index, 0, removed);
      kanban.columns[sourceColIndex].tasks = sourceTasks;
      kanban.columns[destinationColIndex].tasks = destinationTasks;
    } else {
      const [removed] = destinationTasks.splice(source.index, 1);
      destinationTasks.splice(destination.index, 0, removed);
      kanban.columns[destinationColIndex].tasks = destinationTasks;
    }

    try {
      // await taskApi.updatePosition(boardId, {
      //   resourceList: sourceTasks,
      //   destinationList: destinationTasks,
      //   resourceSectionId: sourceSectionId,
      //   destinationSectionId: destinationSectionId
      // })
      setKanban(kanban);
    } catch (err) {
      alert(err);
    }
  };
  return (
    <div>
      <h1>{kanban.title}</h1>
      <DragDropContext onDragEnd={onDragEnd}>
        <div
          style={{
            userSelect: "none"
          }}
        >
          <Card>
            <div style={{ display: "inline-flex", alignItems: "flex-start", overflowX: "auto", minHeight: "50vh",padding:"10px" }}>
              {kanban.columns.map((column: any, index: any) => {
                return (
                  <Droppable key={column.id} droppableId={column.id}>
                    {(provided, dropSnapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          width: "300px",
                          margin: "0 10px",
                          minHeight: "20vh",
                        }}
                      >
                        <Column
                          isDraggingFrom={Boolean(dropSnapshot.draggingFromThisWith)}
                          isDraggingOver={dropSnapshot.isDraggingOver}
                          setKanban={setKanban}
                          column={column}
                          key={column.id}
                          index={index}
                        />
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                );
              })}
            </div>
          </Card>
        </div>
      </DragDropContext>
    </div>
  );
}
