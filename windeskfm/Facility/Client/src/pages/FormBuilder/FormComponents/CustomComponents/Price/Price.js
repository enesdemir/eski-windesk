import { yupResolver } from "@hookform/resolvers/yup";
import { InputNumber } from "primereact/inputnumber";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";

const Price = ({ selectedNode, setSelectedNode, placeholder, currency }) => {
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
      <InputNumber
        value={selectedNode}
        onValueChange={(e) => setSelectedNode(e.value)}
        mode="currency"
        currency={currency}
        placeholder={placeholder}
        style={{ width: "100%" }}
      />
    </div>
  );
};

export default Price;
