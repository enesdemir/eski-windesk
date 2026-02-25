import React from "react";

export default function useEnterNextInput() {
  const findNextInput: any = (formElements: any, index: number) => {
    if (formElements[index].disabled) {
      return findNextInput(formElements, index + 1);
    }
    return formElements[index];
  };
  const keyDownHandler = React.useCallback((event) => {
    if (event.keyCode === 13 && event.target.nodeName === "INPUT") {
      var form = event.target.form;
      var index = Array.prototype.indexOf.call(form, event.target);
      const nextField = findNextInput(form.elements, index + 1);
      nextField.focus();
      event.preventDefault();
    }
  }, []);

  React.useEffect(() => {
    document.addEventListener("keydown", keyDownHandler);

    return () => document.removeEventListener("keydown", keyDownHandler);
  }, [keyDownHandler]);
  return {};
}
