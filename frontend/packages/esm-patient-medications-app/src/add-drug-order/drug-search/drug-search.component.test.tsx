import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { getDefaultsFromConfigSchema, useConfig } from '@openmrs/esm-framework';
import { configSchema, type ConfigObject } from '../../config-schema';
import { useDrugSearch } from './drug-search.resource';
import DrugSearch from './drug-search.component';

// Create typed mocks so tests can control configuration and search-hook behavior.
const mockUseConfig = vi.mocked(useConfig<ConfigObject>);
const mockUseDrugSearch = vi.mocked(useDrugSearch);

// Extend the real search hook module while replacing useDrugSearch with a mock.
vi.mock('./drug-search.resource', async () => ({
  ...((await vi.importActual('./drug-search.resource')) as object),
  useDrugSearch: vi.fn(),
}));

// Shared workspace props keep each test focused on search behavior.
const defaultProps = {
  openOrderForm: vi.fn(),
  closeWorkspace: vi.fn(),
  patient: { id: 'patient-uuid' } as fhir.Patient,
  visit: null,
  searchTerm: '',
  onSearchTermChange: vi.fn(),
};

describe('DrugSearch', () => {
  beforeEach(() => {
    // Reset both mocked dependencies to their standard test values before each case.
    mockUseConfig.mockReturnValue({
      ...(getDefaultsFromConfigSchema(configSchema) as ConfigObject),
      minimumCharacterLengthForDrugSearch: 3,
    });
    mockUseDrugSearch.mockReturnValue({
      drugs: [],
      isLoading: false,
      error: null,
      isValidating: false,
      mutate: vi.fn(),
    });
  });

  // Verify that the component exposes an accessible search field.
  it('renders the search input', () => {
    render(<DrugSearch {...defaultProps} />);
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  // Search terms shorter than the configured minimum must be treated as an inactive search.
  it('does not trigger a search when the search term is below the minimum character length', () => {
    render(<DrugSearch {...defaultProps} searchTerm="ab" />);
    expect(mockUseDrugSearch).toHaveBeenCalledWith('');
    expect(screen.queryByText(/no results to display/i)).not.toBeInTheDocument();
  });

  // A term that reaches the threshold should activate the search and display an empty-state message.
  it('triggers a search when the search term meets the minimum character length', () => {
    render(<DrugSearch {...defaultProps} searchTerm="asp" />);
    expect(mockUseDrugSearch).toHaveBeenCalledWith('asp');
    expect(screen.getByText(/no results to display for "asp"/i)).toBeInTheDocument();
  });

  // Terms beyond the threshold must remain unchanged when passed to the search hook.
  it('triggers a search when the search term exceeds the minimum character length', () => {
    render(<DrugSearch {...defaultProps} searchTerm="aspirin" />);
    expect(mockUseDrugSearch).toHaveBeenCalledWith('aspirin');
    expect(screen.getByText(/no results to display for "aspirin"/i)).toBeInTheDocument();
  });

  // An empty term should never produce search results or an empty-state message.
  it('does not trigger a search when the search term is empty', () => {
    render(<DrugSearch {...defaultProps} searchTerm="" />);
    expect(mockUseDrugSearch).toHaveBeenCalledWith('');
    expect(screen.queryByText(/no results to display/i)).not.toBeInTheDocument();
  });

  // Confirm that a one-character minimum can be supplied by configuration.
  it('respects a custom minimumCharacterLengthForDrugSearch of 1', () => {
    mockUseConfig.mockReturnValue({
      ...(getDefaultsFromConfigSchema(configSchema) as ConfigObject),
      minimumCharacterLengthForDrugSearch: 1,
    });

    render(<DrugSearch {...defaultProps} searchTerm="a" />);
    expect(mockUseDrugSearch).toHaveBeenCalledWith('a');
    expect(screen.getByText(/no results to display for "a"/i)).toBeInTheDocument();
  });

  // User input should be forwarded through the callback for controlled search behavior.
  it('calls onSearchTermChange when the user types in the search input', async () => {
    const user = userEvent.setup();
    const onSearchTermChange = vi.fn();

    render(<DrugSearch {...defaultProps} onSearchTermChange={onSearchTermChange} />);

    await user.type(screen.getByRole('searchbox'), 'asp');
    expect(onSearchTermChange).toHaveBeenCalled();
  });
});
