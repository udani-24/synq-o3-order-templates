import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { mockPatient } from 'tools';
import { createEmptyOrder, prepOrderPostData } from '../resources';
import { OrderForm } from './general-order-form.component';

describe('OT-32 General Order Concept Retention', () => {
  const concept = {
    uuid: '12345678-1234-4234-8234-123456789012',
    display: 'OT-32 Synthetic Lab Concept',
  };

  // Verify that order initialization preserves concept data.
  it('retains the selected concept when creating an order', () => {
    const order = createEmptyOrder(concept, null);

    expect(order.concept.uuid).toBe(concept.uuid);
    expect(order.concept.display).toBe(concept.display);
    expect(order.action).toBe('NEW');
  });

  // Verify that the selected concept appears in the form.
  it('displays the selected concept in the general order form', () => {
    render(
      <OrderForm
        patient={mockPatient}
        initialOrder={createEmptyOrder(concept, null)}
        orderTypeUuid="test-order-type-uuid"
        closeWorkspace={vi.fn()}
        onCancel={vi.fn()}
        setHasUnsavedChanges={vi.fn()}
      />,
    );

    expect(screen.getByText(concept.display)).toBeTruthy();
  });

  // Verify that the submission payload preserves the concept UUID.
  it('retains the concept UUID in the submission payload', () => {
    const order = createEmptyOrder(concept, null);

    const payload = prepOrderPostData(
      order,
      'test-patient',
      'test-encounter',
      'test-provider',
    );

    expect(payload).toMatchObject({
      action: 'NEW',
      type: 'order',
      concept: concept.uuid,
    });
  });
});
