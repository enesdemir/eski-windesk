import { yupResolver } from "@hookform/resolvers/yup";
import { Calendar } from "primereact/calendar";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";

const Time = ({ selectedNode, setSelectedNode, placeholder, timeFormat }) => {
  const [data, setData] = useState();

  const schema = yup.object({
    // spaceKey: yup.string().required(t("This field is required.")),
  });

  const {
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  return (
    <div>
      <Calendar
        value={selectedNode === undefined || selectedNode === "" ? new Date() : new Date(selectedNode)}
        onChange={setSelectedNode}
        placeholder={placeholder}
        timeOnly
        hourFormat={timeFormat}
        style={{ width: "100%" }}
      />
    </div>
  );
};

export default Time;
