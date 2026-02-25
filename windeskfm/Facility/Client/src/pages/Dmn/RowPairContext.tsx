import React, { createContext, useContext, useState } from "react";

interface RowPairState {
  [field: string]: any;
}

interface RowPairContextProps {
  rowStates: { [rowId: string]: RowPairState };
  updateRowState: (rowId: string, field: string, value: any) => void;
  getRowState: (rowId: string) => RowPairState;
}

const RowPairContext = createContext<RowPairContextProps | undefined>(undefined);

export const RowPairProvider: React.FC = ({ children }) => {
  const [rowStates, setRowStates] = useState<{ [rowId: string]: RowPairState }>({});

  const updateRowState = (rowId: string, field: string, value: any) => {
    setRowStates((prev) => ({
      ...prev,
      [rowId]: {
        ...prev[rowId],
        [field]: value,
      },
    }));
  };

  const getRowState = (rowId: string) => {
    return rowStates[rowId] || {};
  };

  return (
    <RowPairContext.Provider value={{ rowStates, updateRowState, getRowState }}>
      {children}
    </RowPairContext.Provider>
  );
};

export const useRowPair = (rowId: string) => {
  const context = useContext(RowPairContext);
  if (!context) {
    throw new Error("useRowPair must be used within a RowPairProvider");
  }
  const state = context.getRowState(rowId);
  const updateField = (field: string, value: any) => {
    context.updateRowState(rowId, field, value);
  };
  return { state, updateField };
};
