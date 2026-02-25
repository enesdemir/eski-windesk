// SchedulerTab.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SchedulerTab } from '../forms/SchedulerTab';

interface SignumToolbarProps {
  addTitle: string;
  handleAdd: () => void;
}

interface SchedulerTableProps {
  schedulerData: any[];
  setSchedulerData: (data: any[]) => void;
  setSubmitted: (submitted: boolean) => void;
  setVisible: (visible: boolean) => void;
  visible: boolean;
  workspace: any;
  startDateGeneral: Date;
  endDateGeneral: Date;
  editSchDia: boolean;
  setEditSchDia: (editSchDia: boolean) => void;
}

jest.mock('@hookform/resolvers/yup', () => ({
  yupResolver: jest.fn(),
}));

jest.mock('i18next', () => ({
  t: jest.fn((key) => key), 
}));

jest.mock('../../../components/SignumComponents/SignumToolbar', () => ({
  SignumToolbar: ({ addTitle, handleAdd }: SignumToolbarProps) => (
    <button onClick={handleAdd}>{addTitle}</button>
  ),
}));

jest.mock('../components/SchedulerTable', () => ({
  SchedulerTable: (props: SchedulerTableProps) => (
    <div>
      <span>Scheduler Table</span>
      {}
    </div>
  ),
}));

describe('SchedulerTab', () => {
  const defaultProps = {
    schedulerData: [],
    setSchedulerData: jest.fn(),
    startDate: new Date(),
    endDate: new Date(),
    register: jest.fn(),
    workspace: {},
    editDia: false,
    setEditDia: jest.fn(),
    selectedMaintenancePlanning: {},
    addDia: false,
    setAddDia: jest.fn(),
    endDateGeneral: new Date(),
    startDateGeneral: new Date(),
  };

  test('renders the SchedulerTab component and toolbar', () => {
    render(<SchedulerTab {...defaultProps} />);
    
    expect(screen.getByText('Add Schedule')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Add Schedule'));

  });

  test('renders the SchedulerTab component and toolbar', () => {
    render(<SchedulerTab {...defaultProps} />);
    
    expect(screen.getByText('Scheduler Table')).toBeInTheDocument();

  });
//   test('should render empty message when no data is found', () => {
//     render(<SchedulerTab {...defaultProps} />);
    
//     expect(screen.getByLabelText('Scheduler Not Found')).toBeInTheDocument();

    
//   });

});
