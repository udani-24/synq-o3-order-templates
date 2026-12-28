import { type DrugOrderBasketItem } from '@openmrs/esm-patient-common-lib';

type DrugsOrOrders = Pick<DrugOrderBasketItem, 'action' | 'commonMedicationName'>;

/**
 * Checks whether two drug orders or basket items are equivalent
 * by comparing their action and common medication name.
 *
 * @param order1 - The first drug order item to compare.
 * @param order2 - The second drug order item to compare.
 * @returns True if both items share the same action and medication name; otherwise false.
 */

export function ordersEqual(order1: DrugsOrOrders, order2: DrugsOrOrders) {
  return order1.action === order2.action && order1.commonMedicationName === order2.commonMedicationName;
}
