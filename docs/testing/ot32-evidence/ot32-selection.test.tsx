import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockPatient } from 'tools';
import AddGeneralOrder from './add-general-order.component';

vi.mock('@openmrs/esm-framework', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  Workspace2: ({ children }: React.PropsWithChildren) => children,
  ResponsiveWrapper: ({ children }: React.PropsWithChildren) => children,
  useConfig: () => ({
    orderTypes: [
      {
        orderTypeUuid: 'test-order-type-uuid',
        orderableConceptSets: ['test-concept-set-uuid'],
      },
    ],
  }),
}));

vi.mock('@openmrs/esm-patient-common-lib', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useOrderableConceptSets: () => ({
    concepts: [
      {
        uuid: '12345678-1234-4234-8234-123456789012',
        display: 'OT-32 Synthetic Lab Concept',
      },
    ],
    isLoading: false,
    error: null,
  }),
  useOrderType: () => ({
    orderType: { display: 'Lab' },
  }),
  useOrderBasket: () => ({
    orders: [],
    setOrders: vi.fn(),
    clearOrders: vi.fn(),
  }),
  WorkspaceBackButton: () => null,
}));

describe('OT-32 concept selection workflow', () => {
  it('opens the order form with the selected concept', async () => {
    const user = userEvent.setup();

    render(
      <AddGeneralOrder
        initialOrder={null}
        orderTypeUuid="test-order-type-uuid"
        patient={mockPatient}
        patientUuid={mockPatient.id}
        visitContext={null}
        closeWorkspace={vi.fn()}
        showPatientBanner={false}
      />,
    );

    expect(
      screen.getByText('OT-32 Synthetic Lab Concept'),
    ).toBeTruthy();

    await user.click(
      screen.getByRole('button', { name: /^order form/i }),
    );

    expect(screen.getByText('Test type')).toBeTruthy();

    expect(
      screen.getByText('OT-32 Synthetic Lab Concept'),
    ).toBeTruthy();

    expect(
      screen.queryByRole('button', { name: /^order form/i }),
    ).toBeNull();
  });
});
