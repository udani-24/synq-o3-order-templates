import { describe, expect, it } from 'vitest';
import * as orders from './index';

describe('orders barrel exports', () => {
  it('exports expected order helpers and hooks', () => {
    expect(orders.postOrders).toBeDefined();
    expect(orders.showOrderSuccessToast).toBeDefined();
    expect(orders.useMutatePatientOrders).toBeDefined();
    expect(orders.useOrderBasket).toBeDefined();
    expect(orders.useOrderableConceptSets).toBeDefined();
    expect(orders.usePatientOrders).toBeDefined();
    expect(orders.getDrugOrderByUuid).toBeDefined();
    expect(orders.useDrugOrderByUuid).toBeDefined();
    expect(orders.useOrderType).toBeDefined();
    expect(orders.useOrderTypes).toBeDefined();
  });
});