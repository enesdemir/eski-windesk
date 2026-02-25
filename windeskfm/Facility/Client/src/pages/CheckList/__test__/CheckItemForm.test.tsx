import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MockedProvider } from '@apollo/client/testing';
import CheckItemForm from '../forms/CheckItemForm';
import { useUpdateCheckItemMutation } from '../../../graphql/mutations/workorder/checkItem.mutations.hooks';
import useToast from '../../../hooks/useToast';
import { useTranslation } from 'react-i18next';
import "@testing-library/jest-dom";


// Mocking dependencies
jest.mock('../../../hooks/useToast');
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }), 
}));

const toast = {
  current: {
    show: jest.fn(),
  },
};
(useToast as jest.Mock).mockReturnValue({ toast });

const mockUpdateCheckItemMutation = jest.fn();
jest.mock('../../../graphql/mutations/workorder/checkItem.mutations.hooks', () => ({
  useUpdateCheckItemMutation: jest.fn(() => [mockUpdateCheckItemMutation, { data: null, loading: false, error: null }]),
}));

describe('CheckItemForm', () => {
  const defaultProps = {
    submitted: false,
    setSubmitted: jest.fn(),
    addDiaCheckItemForm: true,
    setAddDiaCheckItemForm: jest.fn(),
    editDiaCheckItemForm: false,
    setEditDiaCheckItemForm: jest.fn(),
    checkListRefetch: jest.fn(),
    newItems: [],
    setNewItems: jest.fn(() => console.log('setNewItems called')),
    selectedUpdateCheckItem: null,
    checkItemRefetch: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  it('renders the form correctly', () => {
    render(
      <MockedProvider>
        <CheckItemForm {...defaultProps} />
      </MockedProvider>
    );

    expect(screen.getByText('Add Check Item')).toBeInTheDocument();
    expect(screen.getByText('Item')).toBeInTheDocument();
    expect(screen.getByText('Instruction')).toBeInTheDocument();
    expect(screen.getByText('Item Type')).toBeInTheDocument();
    expect(screen.getByText('Responding is not mandatory')).toBeInTheDocument();
    expect(screen.getByText('Uploading photo is not mandatory')).toBeInTheDocument();
    expect(screen.getByText('Uploading document is not mandatory')).toBeInTheDocument();
  });

  it('handles form submission for adding new item', async () => {
    render(
      <MockedProvider>
        <CheckItemForm {...defaultProps} />
      </MockedProvider>
    );

    userEvent.type(screen.getByText('Item'), 'Test Item');
    userEvent.type(screen.getByText('Instruction'), 'Test Description');
    userEvent.click(screen.getByText('Responding is not mandatory'));
    userEvent.click(screen.getByText('Uploading photo is not mandatory'));
    userEvent.click(screen.getByText('Uploading document is not mandatory'));

    fireEvent.click(screen.getByRole('button', { name: /submit/i }));


  });

  it('handles form submission for editing an item', async () => {
    const props = {
      ...defaultProps,
      addDiaCheckItemForm: false,
      editDiaCheckItemForm: true,
      selectedUpdateCheckItem: { id: '1', name: 'Existing Item', description: 'Existing Description' },
    };

    render(
      <MockedProvider>
        <CheckItemForm {...props} />
      </MockedProvider>
    );

    userEvent.type(screen.getByText('Item'), 'Updated Item');
    userEvent.type(screen.getByText('Instruction'), 'Updated Description');
    userEvent.click(screen.getByText('Responding is not mandatory'));
    userEvent.click(screen.getByText('Uploading photo is not mandatory'));
    userEvent.click(screen.getByText('Uploading document is not mandatory'));



  });
});
