import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  useOrderBasket,
  type DrugOrderBasketItem,
  type DrugOrderTemplate,
  type OrderBasketItem,
  type PostDataPrepFunction,
} from '@openmrs/esm-patient-common-lib';
import { _resetOrderBasketStore } from '@openmrs/esm-patient-common-lib/src/orders/store';
import { mockFhirPatient, mockDrugSearchResultApiData } from '__mocks__';
import { getTemplateOrderBasketItem } from '../add-drug-order/drug-search/drug-search.resource';
import { prepMedicationOrderPostData } from '../api/api';
import DrugOrderBasketPanel from './drug-order-basket-panel.extension';

// Synthetic data for frontend testing only.
const drug = {
  ...mockDrugSearchResultApiData[0],
  display: 'OT-37 Synthetic Medication',
  dosageForm: {
    uuid: 'synthetic-unit-uuid',
    display: 'Synthetic unit',
  },
};

const unit = {
  value: 'Synthetic unit',
  valueCoded: 'synthetic-unit-uuid',
};

const template: DrugOrderTemplate = {
  uuid: 'ot37-template-uuid',
  name: 'OT-37 Synthetic Template',
  drug,
  template: {
    type: 'drugorder',
    dosingType: 'org.openmrs.SimpleDosingInstructions',
    dosingInstructions: {
      dose: [{ value: 7, default: true }],
      units: [unit],
      quantityUnits: [unit],
      route: [
        {
          value: 'Synthetic route',
          valueCoded: 'synthetic-route-uuid',
        },
      ],
      frequency: [
        {
          value: 'Synthetic frequency',
          valueCoded: 'synthetic-frequency-uuid',
        },
      ],
    },
  },
};

const generalOrder: OrderBasketItem = {
  uuid: 'ot37-general-order',
  action: 'NEW',
  display: 'OT-37 Synthetic General Order',
  visit: null,
};

function setupBasket() {
  const medication = getTemplateOrderBasketItem(
    drug,
    null,
    undefined,
    template,
  );

  const { result: medications } = renderHook(() =>
    useOrderBasket<DrugOrderBasketItem>(
      mockFhirPatient,
      'medications',
      prepMedicationOrderPostData,
    ),
  );

  const { result: general } = renderHook(() =>
    useOrderBasket(
      mockFhirPatient,
      'labs',
      ((order) => order) as unknown as PostDataPrepFunction,
    ),
  );

  act(() => {
    medications.current.setOrders([medication]);
    general.current.setOrders([generalOrder]);
  });

  const launchDrugOrderForm = vi.fn();

  render(
    <DrugOrderBasketPanel
      patient={mockFhirPatient}
      launchDrugOrderForm={launchDrugOrderForm}
      launchLabOrderForm={vi.fn()}
      launchGeneralOrderForm={vi.fn()}
    />,
  );

  return { medication, medications, general, launchDrugOrderForm };
}

describe('OT-37 template basket integration', () => {
  beforeEach(() => {
    _resetOrderBasketStore();
  });

  it('displays medication details and retains template dosing values', () => {
    const { medications } = setupBasket();

    expect(
      screen.getByText('OT-37 Synthetic Medication'),
    ).toBeInTheDocument();

    expect(screen.getByText('7 Synthetic unit')).toBeInTheDocument();
    expect(screen.getByText(/Synthetic route/)).toBeInTheDocument();
    expect(screen.getByText(/Synthetic frequency/)).toBeInTheDocument();

    expect(medications.current.orders[0].template).toEqual(
      template.template,
    );
  });

  it('passes the selected medication to the edit form launcher', async () => {
    const user = userEvent.setup();
    const { medication, launchDrugOrderForm } = setupBasket();

    await user.click(
      screen.getByText('OT-37 Synthetic Medication'),
    );

    expect(launchDrugOrderForm).toHaveBeenCalledWith(medication);
  });

  it('retains updated dosage values in the basket', () => {
    const { medication, medications, general } = setupBasket();

    // Simulate saving an updated basket item.
    act(() => {
      medications.current.setOrders([
        { ...medication, dosage: 8 },
      ]);
    });

    expect(
      screen.getByText('8 Synthetic unit'),
    ).toBeInTheDocument();

    expect(medications.current.orders).toHaveLength(1);
    expect(general.current.orders).toEqual([generalOrder]);
  });

  it('removes medication without affecting general orders', async () => {
    const user = userEvent.setup();
    const { medications, general, launchDrugOrderForm } = setupBasket();

    await user.click(
      screen.getByRole('button', { name: /remove from basket/i }),
    );

    expect(medications.current.orders).toHaveLength(0);
    expect(general.current.orders).toEqual([generalOrder]);

    expect(
      screen.queryByText('OT-37 Synthetic Medication'),
    ).not.toBeInTheDocument();

    expect(launchDrugOrderForm).not.toHaveBeenCalled();
  });
});
