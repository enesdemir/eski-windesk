// RegulationForm.test.tsx

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MockedProvider } from '@apollo/client/testing';
import RegulationForm from '../forms/RegulationForm';
import { useUpdateCheckListMutation } from '../../../graphql/mutations/workorder/checklist.mutation.hooks';
import { useHasRegulationsLazyQuery } from '../../../graphql/queries/workorder/checklist.queries.general.hooks';
import useToast from '../../../hooks/useToast';
import ComponentService from '../../../services/components';
import FacilityStructureService from '../../../services/facilitystructure';
import { Button } from 'primereact/button';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { DataView } from 'primereact/dataview';
import { Dialog } from 'primereact/dialog';
import { ProgressSpinner } from 'primereact/progressspinner';

// Mock dependencies
jest.mock('../../../graphql/mutations/workorder/checklist.mutation.hooks', () => ({
  useUpdateCheckListMutation: jest.fn(),
}));

jest.mock('../../../graphql/queries/workorder/checklist.queries.general.hooks', () => ({
  useHasRegulationsLazyQuery: jest.fn(),
}));

jest.mock('../../../hooks/useToast', () => jest.fn(() => ({ toast: { current: { show: jest.fn() } } })));

jest.mock('../../../services/components', () => ({
  nodeInfo: jest.fn(),
}));

jest.mock('../../../services/facilitystructure', () => ({
  nodeInfoById: jest.fn(),
}));

jest.mock('primereact/button', () => ({ Button: jest.fn(() => <button></button>) }));
jest.mock('primereact/confirmdialog', () => ({ ConfirmDialog: jest.fn(() => <div></div>) }));
jest.mock('primereact/dataview', () => ({ DataView: jest.fn(() => <div></div>) }));
jest.mock('primereact/dialog', () => ({ Dialog: jest.fn(() => <div></div>) }));
jest.mock('primereact/progressspinner', () => ({ ProgressSpinner: jest.fn(() => <div></div>) }));

describe('RegulationForm', () => {
  const mockUpdateCheckListMutation = useUpdateCheckListMutation as jest.Mock;
  const mockHasRegulationsLazyQuery = useHasRegulationsLazyQuery as jest.Mock;
  const mockNodeInfo = ComponentService.nodeInfo as jest.Mock;
  const mockNodeInfoById = FacilityStructureService.nodeInfoById as jest.Mock;
  const mockToast = useToast as jest.Mock;

  const defaultProps = {
    selectedUpdateData: {
      id: '1',
      key: 'test-key',
      labels: ['label1', 'label2'],
    },
  };

  beforeEach(() => {
    mockUpdateCheckListMutation.mockReturnValue([jest.fn(), { loading: false, error: null }]);
    mockHasRegulationsLazyQuery.mockReturnValue([
      jest.fn(() => Promise.resolve({ data: { checkLists: [] } })),
      { loading: false, error: null },
    ]);
    mockNodeInfo.mockResolvedValue({ data: { properties: { structure: { label: ['label'], identifier: '1' } } } });
    mockNodeInfoById.mockResolvedValue({ data: { properties: { key: 'space-key' } } });
    mockToast.mockReturnValue({ toast: { current: { show: jest.fn() } } });
  });

  it('renders without crashing', () => {
    render(
      <MockedProvider>
        <RegulationForm {...defaultProps} />
      </MockedProvider>
    );
    expect(screen.getByText('Checklist Regulation')).toBeInTheDocument();
  });
});
