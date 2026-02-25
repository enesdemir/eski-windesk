import React, { useState, useEffect, useRef, useImperativeHandle } from "react";
import { DataTable } from "primereact/datatable";
import { Column, ColumnHeaderOptions } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { Calendar } from "primereact/calendar";
import { InputNumber } from "primereact/inputnumber";
import { Checkbox } from "primereact/checkbox";
import { Button } from "primereact/button";
import { confirmDialog } from "primereact/confirmdialog";
import { SignumToolbar } from "@/components/SignumComponents";
import { useSearchParams } from "react-router-dom";
import { RowPairProvider } from "../RowPairContext";

// ------------------------------
// Interfaces & Types
// ------------------------------
interface ColumnSchema {
    field: string;
    header: string;
    component?: (props: any) => JSX.Element;
    weight?: number;
    dataType: string;
    possibleOperators: positionOperator[] | null;
    isResult?: boolean;
}
export enum positionOperator {
    EQUAL = "=",
    NOT_EQUAL = "!=",
    LESS_THAN = "<",
    LESS_THAN_OR_EQUAL = "<=",
    GREATER_THAN = ">",
    GREATER_THAN_OR_EQUAL = ">=",
    IN = "IN",
    BETWEEN = "BETWEEN",
    ANY = "*"
}
interface Condition {
    operator: string;
    value: any;
}
interface TreeNode {
    condition?: {
        field: string;
        operator: string;
        value: any;
    };
    children: { [key: string]: TreeNode };
    rule?: any;
}
interface CellEditorOptions {
    rowIndex: number;
    rowData: any;
}

// ------------------------------
// Main Component
// ------------------------------
const DmnV2 = React.forwardRef(
  ({ code, columnsSchema }: { code: string; columnsSchema: ColumnSchema[] }, ref): JSX.Element => {
    // Initialize state with one row (and the undeletable row if needed)
    const [rules, setRules] = useState<any[]>([]);
    const [argWeight, setArgWeight] = useState<any>(
      {}
    );
    const [loading, setLoading] = useState<boolean>(false);
    
    useEffect(() => {
      setLoading(true);
      setArgWeight(columnsSchema.reduce((acc, col) => ({ ...acc, [col.field]: 1 }), {}))
      const timeout = setTimeout(() => {
        setLoading(false);
      }, 501);
      return () => {
        clearTimeout(timeout);
      };
    }, []);
    
    const [searchParams] = useSearchParams();
    const wsId = searchParams.get("id");

    const setWeightsState = (weights: any) => {
      setArgWeight(weights);
    };

    const setRulesState = (existingRules: any) => {
      console.log({ seT: existingRules });
      setRules(existingRules);
    };

    const setLoadingState = (val: boolean) => {
      setLoading(val);
    };

    const getData = () => {
      // Transform rules to set operator to '*' when value is null/empty
      const transformedRules = rules.map((rule) => {
        const transformedRule = { ...rule };
        columnsSchema.forEach((col) => {
          if (!col.isResult && rule[col.field]) {
            const cellValue = rule[col.field].value;
            // Check if value is null, undefined, empty string, or empty array
            const isEmpty = 
              cellValue === null || 
              cellValue === undefined || 
              cellValue === "" || 
              (Array.isArray(cellValue) && cellValue.length === 0);
              console.log({ f:col.field , isEmpty });
            if (isEmpty) {
              transformedRule[col.field] = {
                ...rule[col.field],
                operator: "*"
              };
            }
          }
        });
        return transformedRule;
      });

      return {
        rules: transformedRules,
        argWeight: argWeight,
        columnsSchema: columnsSchema,
        code: code,
        wsId,
      };
    };

    useImperativeHandle(ref, () => ({
      getData,
      setLoadingState,
      setWeightsState,
      setRulesState,
    }));

    // ------------------------------
    // Utility to get next numeric id for new rows
    // ------------------------------
    const getNextId = (): number => {
      const maxId = rules.reduce((max, rule) => Math.max(max, (rule.id as number) || 0), 0);
      return maxId + 1;
    };

    // ------------------------------
    // Table Handlers
    // ------------------------------
    const initializeRow = (): any => {
      const newRow: any = { id: getNextId(), result: "*" };
      columnsSchema.forEach((col) => {
        newRow[col.field] = { operator: col?.possibleOperators?.[0] ?? null, value: "" };
      });
      return newRow;
    };

    const addRule = (): void => {
      const newRule = initializeRow();
      const newRules = [...rules, newRule];
      setRules(newRules);
    };

    const removeRule = (rowIndex: number): void => {
      const row = rules[rowIndex];
      confirmDialog({
        message: "Are you sure you want to delete this rule?",
        header: "Confirmation",
        accept: () => {
          const newRules = rules.filter((_, idx) => idx !== rowIndex);
          setRules(newRules);
        },
      });
    };

    const handleCloneRule = (rowIndex: number): void => {
      const rowToClone = rules[rowIndex];
      const clonedRow = { ...rowToClone, id: getNextId() };
      const newRules = [
        ...rules.slice(0, rowIndex + 1),
        clonedRow,
        ...rules.slice(rowIndex + 1),
      ];
      setRules(newRules);
    };

    const handleOperatorChange = (
      rowIndex: number,
      field: string,
      newOperator: string
    ): void => {
      setRules((prev) =>
        prev.map((rule, idx) =>
          idx === rowIndex
            ? {
                ...rule,
                [field]: {
                  operator: newOperator,
                  value: rule[field]?.value || "",
                },
              }
            : rule
        )
      );
    };

    const handleValueChange = (
      rowIndex: number,
      field: string,
      newValue: any
    ): void => {
      setRules((prev) =>
        prev.map((rule, idx) =>
          idx === rowIndex
            ? {
                ...rule,
                [field]: {
                  operator: rule[field]?.operator || "=",
                  value: newValue,
                },
              }
            : rule
        )
      );
    };

    const handleResultChange = (rowIndex: number, newResult: string): void => {
      setRules((prev) =>
        prev.map((rule, idx) => (idx === rowIndex ? { ...rule, result: newResult } : rule))
      );
    };

    // ------------------------------
    // Table Cell Editor 
    // ------------------------------
    const dynamicCellEditor = (options: CellEditorOptions, col: ColumnSchema): JSX.Element | string => {
      const { rowIndex, rowData } = options;
      const cellObj = rowData[col.field] || { operator: "=", value: "" };
      const { operator, value } = cellObj;
      return (
        <div
          className="p-inputgroup"
          style={{ gap: "0.5rem", alignItems: "center" }}
        >
          {!!col?.possibleOperators && (
            <Dropdown
              value={operator}
              options={col.possibleOperators.map((op) => ({
                label: op,
                value: op,
              }))}
              onChange={(e: any) =>
                handleOperatorChange(rowIndex, col.field, e.value)
              }
              style={{ width: "80px" }}
            />
          )}
          {col?.component ? (
            // Pass rowId so that the custom component can use useRowPair(rowId)
            col.component({
              uid: `${col.field}-${rowIndex}`,
              rowId: rowData.id, // provide the unique row identifier
              onValueChange: (val: any) =>
                handleValueChange(rowIndex, col.field, val),
              rowIndex,
              value,
              operator,
            })
          ) : (
            renderValueEditor(
              col,
              rowIndex,
              col.dataType,
              operator,
              value,
              (val: any) => handleValueChange(rowIndex, col.field, val)
            )
          )}
        </div>
      );
    };

    const renderValueEditor = (
      col: ColumnSchema,
      rowIndex: any,
      dataType: string,
      operator: string,
      value: any,
      onValueChange: (val: any) => void
    ): JSX.Element => {
      if (col?.component)
        return col.component({
          uid: `${col.field}-${rowIndex}`,
          rowIndex,
          value,
          operator,
          onValueChange,
        });
      switch (dataType) {
        case "numeric":
          return operator === "IN" ? (
            <MultiSelect
              value={value}
              options={[10, 20, 30, 40]}
              onChange={(e: any) => onValueChange(e.value)}
              display="chip"
            />
          ) : (
            <InputNumber
              disabled={operator === "*"}
              value={value}
              onValueChange={(e: any) => onValueChange(e.value)}
            />
          );
        case "text":
          return (
            <InputText
              disabled={operator === "*"}
              value={value}
              onChange={(e: any) => onValueChange(e.target.value)}
            />
          );
        case "date":
          return operator === "BETWEEN" ? (
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <Calendar
                value={value[0]}
                onChange={(e: any) =>
                  onValueChange([e.value, value[1]])
                }
                placeholder="Start Date"
              />
              <Calendar
                value={value[1]}
                onChange={(e: any) =>
                  onValueChange([value[0], e.value])
                }
                placeholder="End Date"
              />
            </div>
          ) : (
            <Calendar
              disabled={operator === "*"}
              value={value}
              onChange={(e: any) => onValueChange(e.value)}
            />
          );
        case "boolean":
          return (
            <Checkbox
              disabled={operator === "*"}
              checked={value}
              onChange={(e: any) => onValueChange(e.checked)}
            />
          );
        default:
          return <span>Unsupported</span>;
      }
    };

    const ColHeader = (colData: ColumnSchema) => {
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "0.1rem",
            alignItems: "center",
          }}
        >
          <span>{colData?.header}</span>
          {!colData.isResult && (
            <InputNumber
              placeholder="Weight (Default 1)"
              value={argWeight[colData.field]}
              onValueChange={(e: any) =>
                setArgWeight((weightValues: any) => ({
                  ...weightValues,
                  [colData.field]: e.value,
                }))
              }
            />
          )}
        </div>
      );
    };

    // ------------------------------
    // Render
    // ------------------------------
    return (
      <RowPairProvider>
        <SignumToolbar handleAdd={addRule} />

        <DataTable 
          loading={loading} 
          value={rules}
          scrollable
          scrollHeight="600px"
          virtualScrollerOptions={rules.length > 20 ? { itemSize: 60 } : undefined}
        >
          {columnsSchema.map((col) => (
            <Column
              headerStyle={{
                fontWeight: col.isResult ? "bold" : "normal",
              }}
              key={col.field}
              header={() => <ColHeader {...col} />}
              body={(rowData: any, options: any) =>
                dynamicCellEditor({ rowData, rowIndex: options.rowIndex }, col)
              }
            />
          ))}
          <Column
            header=""
            body={(rowData: any, options: any) => (
              <Button
                label=""
                icon="pi pi-copy"
                className="p-button-warning"
                onClick={() => handleCloneRule(options.rowIndex)}
              />
            )}
          />
          <Column
            header=""
            body={(rowData: any, options: any) => (
              <Button
                label=""
                icon="pi pi-trash"
                className="p-button-danger"
                onClick={() => removeRule(options.rowIndex)}
              />
            )}
          />
        </DataTable>
      </RowPairProvider>
    );
  }
);

export { DmnV2 };
