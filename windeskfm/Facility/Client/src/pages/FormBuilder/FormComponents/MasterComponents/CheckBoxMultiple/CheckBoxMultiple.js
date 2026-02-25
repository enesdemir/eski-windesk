import { Checkbox } from "primereact/checkbox";
import React, { useEffect, useState } from "react";

const CheckBoxMultiple = ({ selectedNode, setSelectedNode, placeholder, options }) => {
  const [selectedOptions, setSelectedOptions] = useState([]);

  const handleOnChange = (e) => {
    let _selectedOptions = [...selectedOptions];

    if (e.checked) {
      _selectedOptions.push(e.value);
    } else {
      for (let i = 0; i < _selectedOptions.length; i++) {
        const selectedOptions = _selectedOptions[i];

        if (selectedOptions.optionsCode === e.value.optionsCode) {
          _selectedOptions.splice(i, 1);
          break;
        }
      }
    }

    setSelectedOptions(_selectedOptions);
    let temp = JSON.stringify(_selectedOptions);
    setSelectedNode(temp);
  };

  useEffect(() => {
    if (typeof selectedNode === "string" && selectedNode.length > 0) {
      setSelectedOptions(JSON.parse(selectedNode));
    }
  }, [selectedNode]);

  return (
    <>
      {options.map((option, index) => {
        return (
          <div key={index}>
            <Checkbox
              className="mt-2"
              value={option}
              onChange={handleOnChange}
              placeholder={placeholder}
              checked={selectedOptions.some((item) => item.optionsCode === option.optionsCode)}
            />
            <span className="ml-2">{option.optionsName}</span>
          </div>
        );
      })}
    </>
  );
};

export default CheckBoxMultiple;
