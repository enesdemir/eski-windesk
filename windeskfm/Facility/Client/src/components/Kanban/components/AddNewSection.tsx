import React from "react";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Badge } from "primereact/badge";

// eslint-disable-next-line import/no-anonymous-default-export
export default function ({ setKanban,newTasksLength,openNewTasksDia }: any) {
  const [newSectionName, setNewSectionName] = React.useState("");
  return (
    <Card className="my-2">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <div>
          <InputText
            className="mx-2"
            placeholder="Section Name"
            onChange={(e) => setNewSectionName(e.target.value)}
            value={newSectionName}
          />
          <Button
            onClick={() => {
              if (newSectionName === "") return;
              setKanban((prev:any) => ({
                ...prev,
                columns: [...prev.columns, { title: newSectionName, tasks: [] }],
              }));
            }}
          >
            Add Section
          </Button>
        </div>
        <i
          className="pi pi-plus mr-4 p-text-secondary p-overlay-badge"
          style={{ fontSize: "2rem", cursor: "pointer" }}
          onClick={openNewTasksDia}
        >
          <Badge value={newTasksLength}></Badge>
        </i>
      </div>
    </Card>
  );
}
