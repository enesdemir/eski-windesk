import React, { useRef, useEffect, useState, FC, useMemo } from "react";
import { MathfieldElement } from "mathlive";
import "mathlive";
import { ComputeEngine } from "@cortex-js/compute-engine";
import { ListBox } from "primereact/listbox";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { useCreateSlaPenaltyEquationsMutation } from "../../graphql/mutations/workorder/slaPenaltyEquation.mutation.general.hooks";
import { useUpdateSlaPenaltyEquationsMutation } from "../../graphql/mutations/workorder/slaPenaltyEquation.mutation.general.hooks";
import { useSlaPenaltyEquationsLazyQuery } from "../../graphql/queries/workorder/slaPenaltyEquation.general.hooks";
import { SignumLoading } from "@/components/SignumComponents";
import { Card } from "primereact/card";
import { InputNumber } from "primereact/inputnumber";
import { useTranslation } from "react-i18next";
import { Dropdown } from "primereact/dropdown";

// Declare <math-field> element for TypeScript
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

const FormulaBuilder = ({ variablesProp = [] }: { variablesProp: string[] }) => {
  const variables = useMemo(() => [...variablesProp, 'FXPP', 'RSPP', 'HDK','NMQ','BMQ'], [variablesProp]);
  const mfRef = useRef<MathfieldElement | null>(null); // Reference to the math-field element
  const [latex, setLatex] = useState<string>(""); // Stores the LaTeX reprevariablesPRopthe formula
  const [vars, setVars] = useState<Record<string, number>>(Object.fromEntries(variables.map((v) => [v, 0])));
  const [selectedMixMaxVariable, setSelectedMixMaxVariable] = useState<string|null>(null)
  const [minMaxValues, setMinMaxValues] = useState<Record<string, { min: number | null; max: number | null }>>(
    Object.fromEntries(variables.map((v) => [v, { min: null, max: null }])),
  ); // Variable mapping
  const [ast, setAst] = useState<any>(null); // Abstract Syntax Tree of the formula
  const [error, setError] = useState<string>(""); // Error message
  const [result, setResult] = useState<any | null>(null); // Evaluation result
  const [name, setName] = useState<string>(""); // Name of the equation
  const [formulaType, setFormulaType] = useState<string>(""); 
  const [equations, setEquations] = useState<any>([]); // List of equations
  const [selectedEquation, setSelectedEquation] = useState<any>(null); // Currently selected equation
  const ce = useRef(new ComputeEngine()).current; // Compute engine instance
  const { t } = useTranslation(["common"]);

  const formulaTypes = [
    { name: t("Penalty Rate"), code: "PenaltyRate" },
    { name: t("Error Score"), code: "ErrorScore" },
  ];

  // GraphQL mutations and queries
  const [createSlaPenaltyEquationsMutation] = useCreateSlaPenaltyEquationsMutation();
  const [updateSlaPenaltyEquationsMutation] = useUpdateSlaPenaltyEquationsMutation();
  const [fetchSlaPenaltyEquations, { loading: eqLoading }] = useSlaPenaltyEquationsLazyQuery();

  // Initialize math-field element
  useEffect(() => {
    const mf = mfRef.current;
    if (!mf || eqLoading) return;

    MathfieldElement.decimalSeparator = ".";
    MathfieldElement.locale = "en";
    mf.inlineShortcuts = {};
    mf.inlineShortcutTimeout = 0;
    mf.smartFence = false;
    mf.letterShapeStyle = "iso";
    mf.onInlineShortcut = (_sender, s) => (/^[A-Za-z][A-Za-z0-9]+$/.test(s) ? `\\mathit{${s}}` : "");

    const handleInput = () => {
      setLatex(mf.getValue()); // Update LaTeX value on input
    };
    mf.addEventListener("input", handleInput);

    return () => mf.removeEventListener("input", handleInput); // Cleanup event listener
  }, [mfRef, eqLoading]);

  // Parse and evaluate LaTeX formula
  useEffect(() => {
    try {
      const tree = ce.parse(latex);
      Object.entries(vars).forEach(([name, val]) => ce.assign(name, val)); // Assign variable values
      setResult(tree.evaluate()); // Evaluate formula
      setAst(tree); // Update AST
      setError(""); // Clear error
    } catch (e: any) {
      setAst(null);
      setError(e.message); // Set error message
      setResult(null);
    }
  }, [latex, vars]);

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateEquation()) {
      return;
    }
    if (selectedEquation) {
      await handleUpdate(); // Update existing equation
    } else {
      await handleCreate(); // Create new equation
    }
    resetForm(); // Reset form fields
  };

  // Reset form fields
  const resetForm = () => {
    setLatex("");
    setName("");
    setFormulaType("");
    setError("");
    setSelectedEquation(null);
    setSelectedMixMaxVariable(null);
    // Reset min/max values to empty for all variables
    setMinMaxValues(Object.fromEntries(variables.map((v) => [v, { min: null, max: null }])));
    const mf = mfRef.current;
    if (mf) mf.value = "";
  };

  const validateEquation = () => {
    if (!latex) {
      setError(t("Equation cannot be empty"));
      return false;
    }
    if (!name) {
      setError(t("Formula name cannot be empty"));
      return false;
    }
    if (!formulaType) {
      setError(t("Formula type cannot be empty"));
      return false;
    }
    if (ast === null) {
      setError(t("Invalid equation syntax"));
      return false;
    }
    // Extract variables from the equation using Mathfield's latest API
    const mf = mfRef.current;
    if (mf) {
      console.log({eq: mf.getValue()})
      // LaTeX commands to exclude from variable detection
      const latexCommands = new Set([
        'frac', 'sqrt', 'sin', 'cos', 'tan', 'log', 'ln', 'exp', 'abs', 'mathit',
        'sum', 'prod', 'int', 'lim', 'max', 'min', 'pi', 'theta', 'alpha', 'beta',
        'gamma', 'delta', 'lambda', 'mu', 'sigma', 'phi', 'psi', 'omega', 'left',
        'right', 'begin', 'end', 'text', 'mathrm', 'mathbf', 'mathcal', 'mathbb'
      ]);
      
      const usedVariables =
        mf
          .getValue()
          .match(/[a-zA-Z_][a-zA-Z0-9_]*/g)
          ?.filter((item) => !latexCommands.has(item)) || []; // Filter out LaTeX commands
      console.log({ usedVariables });
      const missingVariables = usedVariables.filter((v) => !variables.includes(v));
      if (missingVariables.length > 0) {
        setError(`Undefined variables: ${missingVariables.join(", ")}`);
        return false;
      }
    }

    setError(""); // Clear error if validation passes
    return true;
  };

  // Create new equation
  const handleCreate = async () => {
    try {
      await createSlaPenaltyEquationsMutation({
        variables: {
          input: [{ name, formulaType, equation: latex, isDeleted: false, isCanceled: false, minMaxMap: JSON.stringify(minMaxValues),
              parent: {
                connect: {
                  where: {
                    node: {
                      isCanceled: false,
                      isDeleted: false
                    }
                  },
                  overwrite: false,
                  edge: {
                    isCanceled: false,
                    isDeleted: false
                  }
                }
            }
          }],
        },
      });
      handleFetch(); // Refresh equations list
    } catch (e) {
      console.error("Error creating SLA penalty equation:", e);
    }
  };

  // Update existing equation
  const handleUpdate = async () => {
    try {
      await updateSlaPenaltyEquationsMutation({
        variables: {
          where: { id: selectedEquation?.id },
          update: { equation: latex, name, formulaType, isDeleted: false, isCanceled: false,minMaxMap: JSON.stringify(minMaxValues)},
        },
      });
      handleFetch(); // Refresh equations list
    } catch (e) {
      console.error("Error updating SLA penalty equation:", e);
    }
  };

  // Delete selected equation
  const handleDelete = async () => {
    try {
      await updateSlaPenaltyEquationsMutation({
        variables: {
          where: { id: selectedEquation?.id },
          update: { isDeleted: true },
        },
      });
      setSelectedEquation(null);
      handleFetch(); // Refresh equations list
    } catch (e) {
      console.error("Error deleting SLA penalty equation:", e);
    }
  };

  // Fetch equations from the server
  const handleFetch = async () => {
    try {
      const result = await fetchSlaPenaltyEquations({
        variables: { where: { isDeleted: false,isCanceled: false } },
      });
      setEquations(result?.data?.slaPenaltyEquations || []);
    } catch (e) {
      console.error("Error fetching SLA penalty equations:", e);
    }
  };

  // Select an equation from the list
  const handleSelect = (equation: any) => {
    setSelectedEquation(equation);
    setLatex(equation.equation || "");
    const mf = mfRef.current;
    if (mf) mf.value = equation.equation || "";
    setName(equation.name);
    setFormulaType(equation.formulaType);
    
    // Load min-max values from the equation, ensuring all variables are initialized
    const loadedMinMaxValues = JSON.parse(equation?.minMaxMap || "{}");
    const initializedMinMaxValues = Object.fromEntries(
      variables.map((v) => [
        v,
        loadedMinMaxValues[v] || { min: null, max: null }
      ])
    );
    setMinMaxValues(initializedMinMaxValues);
    setSelectedMixMaxVariable(null); // Clear selected variable when switching formulas
  };  
  // Select a variable from the list
  const handleSelectVariable = (variable: any) => {
    setSelectedMixMaxVariable(variable?.name || variable)
  };

  // Fetch equations on component mount
  useEffect(() => {
    handleFetch();
  }, []);

  return (
    <>
      {eqLoading && <SignumLoading />}
      <div style={{ display: eqLoading ? "none" : undefined }} className="w-full">
        <Button icon="pi pi-plus" className="p-button-rounded mb-4 mr-2 p-button-primary" onClick={resetForm} />
        <div className="flex flex-row justify-content-between w-full">
          <Card subTitle={t("Saved Equations")} className="flex-grow-1 w-2">
            <ListBox
              filter
              value={selectedEquation ?? null}
              onChange={(e) => handleSelect(e.value)}
              options={equations}
              optionLabel="name"
            />
          </Card>
          <Card subTitle={t("Equation Builder")} className="flex-grow-6 w-6 mx-5">
            <div className="formgrid grid">
              <div className="field col-12 md:col-6">
                <span className="p-input-icon-left">
                  <i className="pi pi-save color-green" />
                  <InputText value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Formule Name")} />
                </span>
              </div>
              <div className="field col-12 md:col-6">
                <Dropdown
                  value={formulaType}
                  options={formulaTypes}
                  optionLabel="name"
                  optionValue="code"
                  onChange={(e) => {
                    setFormulaType(e.value);
                  }}
                  placeholder={t("Formula Type")}
                  style={{ width: "100%" }}
                  showClear
                  emptyMessage={t("No Data Found")}
                />
              </div>
            </div>
            <math-field
              ref={mfRef}
              virtual-keyboard-mode="onfocus"
              virtual-keyboard-layout={[
                ["x", "y", "z", "(", ")"],
                ["7", "8", "9", "/"],
                ["4", "5", "6", "*"],
                ["1", "2", "3", "-"],
                ["0", ".", "=", "+"],
              ]}
              style={{ width: "100%", minHeight: "2em" }}
            />
            <span>{error}</span>
            <div className="flex flex-row justify-content-end">
              <Button className="mt-3 mr-2 p-button-danger" label={t("Delete")} onClick={handleDelete} />
              <Button label={t("Submit")} onClick={handleSubmit} className="mr-2 mt-3" />
            </div>
          </Card>
          <Card subTitle={t("Variable Definitions")} className="flex-grow-3 w-3">
            <ListBox
              filter
              value={selectedMixMaxVariable ? { name: selectedMixMaxVariable } : null}
              onChange={(e) => handleSelectVariable(e.value)}
              options={variables.map((v) => ({ name: v }))}
              optionLabel="name"
            />
            <div className="m-3">
              <div className="flex flex-row justify-content-around mb-4">
                <span className="m-auto text-500 ml-0">{t("Maximum value")}</span>
                <InputNumber
                  disabled={!selectedMixMaxVariable}
                  value={selectedMixMaxVariable ? (minMaxValues?.[selectedMixMaxVariable]?.max ?? null) : null}
                  onChange={(e) => {
                    if (selectedMixMaxVariable && e.value !== null) {
                      setMinMaxValues({
                        ...minMaxValues,
                        [selectedMixMaxVariable]: {
                          min: minMaxValues[selectedMixMaxVariable]?.min ?? null,
                          max: e.value,
                        },
                      });
                    }
                  }}
                  placeholder={t("Variable Value")}
                />
              </div>
              <div className="flex flex-row justify-content-around">
                <span className="m-auto text-500 ml-0">{t("Minimum value")}</span>
                <InputNumber
                  disabled={!selectedMixMaxVariable}
                  value={selectedMixMaxVariable ? (minMaxValues?.[selectedMixMaxVariable]?.min ?? null) : null}
                  onChange={(e) => {
                    if (selectedMixMaxVariable && e.value !== null) {
                      setMinMaxValues({
                        ...minMaxValues,
                        [selectedMixMaxVariable]: {
                          min: e.value,
                          max: minMaxValues[selectedMixMaxVariable]?.max ?? null,
                        },
                      });
                    }
                  }}
                  placeholder={t("Variable Value")}
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
};

export default FormulaBuilder;
