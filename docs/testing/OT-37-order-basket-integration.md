# OT-37: Order Basket Integration Verification

## 1. Objective

Verify that template-based medication orders can be displayed,
modified and removed within the order basket while maintaining
compatibility with existing general orders.

## 2. Test Environment

- Test date: 26 December 2026
- Operating system: macOS
- Node.js: 26.8.1
- Yarn: 4.10.3
- Vitest: 4.1.6
- Upstream repository: OpenMRS Patient Chart
- Reference commit: 590dadc8db5b415988031ec18c0cf289f1dad057
- Test data: Synthetic patients and medications

The required order basket source directories were unavailable
in the group repository at the inspected develop commit 9aa1327.

Therefore, validation was performed against the pinned upstream
reference checkout. Full group integration validation remains pending.

## 3. Source Components Reviewed

| Component | Responsibility |
| --- | --- |
| order-basket-action-button.component.tsx | Provides basket access and item count |
| order-basket.component.tsx | Renders the main basket and order panels |
| order-basket.workspace.tsx | Connects order forms and the basket workspace |
| drug-order-basket-panel.extension.tsx | Displays and removes medication items |
| order-basket-item-tile.component.tsx | Displays medication and dosing details |
| drug-search.resource.tsx | Converts medication templates into basket items |
| add-drug-order.component.tsx | Saves new and edited medication orders |
| useOrderBasket.ts | Maintains patient-specific basket state |
| store.ts | Stores pending orders by patient and grouping |

## 4. Medication Template Data Flow

1. A medication template provides predefined dosing instructions.
2. getTemplateOrderBasketItem converts the template into a basket item.
3. The medication workspace stores the item using useOrderBasket.
4. The medication basket panel reads the medications grouping.
5. OrderBasketItemTile displays medication and dosing information.
6. Selecting an item invokes the medication form launcher.
7. Updated orders can replace existing pending basket items.
8. Removing an item updates the medications grouping.

General orders are maintained using separate basket groupings.

## 5. Automated Test Results

| Test suite | Passed | Failed |
| --- | ---: | ---: |
| Order basket action button | 5 | 0 |
| Order basket component | 2 | 0 |
| General order panel filtering | 3 | 0 |
| Medication basket panel | 2 | 0 |
| Shared basket state | 2 | 0 |
| OT-37 template basket regression | 4 | 0 |
| Add-drug-order workspace | 10 | 0 |
| Total | 28 | 0 |

Seven test suites completed successfully.

Twenty-four existing upstream tests and four additional OT-37
regression tests passed.

## 6. Additional Regression Tests

### TC-01: Medication Details and Dosing

Verify that a synthetic medication template is converted into
a basket item and rendered with its dosage, unit, route and
frequency. Verify that the original template payload is retained.

Result: PASS

### TC-02: Edit Form Launcher

Select the medication tile and verify that the corresponding
medication item is passed to the drug order form launcher.

Result: PASS

### TC-03: Updated Dosage Retention

Simulate updating a pending medication item and verify that
the new dosage is displayed without creating a duplicate item
or modifying the general order grouping.

Result: PASS

### TC-04: Medication Removal

Remove the selected medication using the basket UI.

Verify that:

- The medication is removed from the basket state.
- The medication tile disappears.
- The general order remains unchanged.
- The removal does not invoke the medication edit launcher.

Result: PASS

## 7. Acceptance Criteria Evaluation

| Acceptance criterion | Validation result |
| --- | --- |
| Basket accessibility | Action button and basket rendering tests passed |
| Medication template display | Passed against upstream reference |
| Medication details and dosing retention | Passed for tested synthetic fixture |
| Editing existing items | Edit launcher and simulated state update passed |
| Medication removal | Passed |
| General order compatibility | Panel filtering and grouping isolation passed |
| Synthetic patient testing | Passed |
| Future non-drug template support | Documented |
| Original source credits | Preserved through upstream attribution |
| Reviewed PR and test evidence | Evidence included; PR review pending |

The entire existing-item edit form save workflow and live
workspace opening were not independently exercised.

The existing medication workspace tests verified creation of
a new pending order through the medication form.

## 8. Test Reproduction

Use the upstream OpenMRS Patient Chart checkout pinned at:

590dadc8db5b415988031ec18c0cf289f1dad057

Install the repository dependencies using the pinned Yarn version.

Copy the additional regression test from:

docs/testing/ot37-evidence/ot37-template-basket.test.tsx

To:

packages/esm-patient-medications-app/src/drug-order-basket-panel/

Create a temporary local storage location:

    OT37_STORAGE=$(mktemp -d /tmp/ot37-storage.XXXXXX)
    export NODE_OPTIONS="--localstorage-file=$OT37_STORAGE/storage"

Run the following commands from the upstream repository root:

    node .yarn/releases/yarn-4.10.3.cjs workspace @openmrs/esm-patient-orders-app run vitest run src/order-basket-action-button/order-basket-action-button.test.tsx

    node .yarn/releases/yarn-4.10.3.cjs workspace @openmrs/esm-patient-orders-app run vitest run src/order-basket/order-basket.component.test.tsx

    node .yarn/releases/yarn-4.10.3.cjs workspace @openmrs/esm-patient-orders-app run vitest run src/order-basket/order-basket.test.tsx

    node .yarn/releases/yarn-4.10.3.cjs workspace @openmrs/esm-patient-medications-app run vitest run src/drug-order-basket-panel/drug-order-basket-panel.test.tsx

    node .yarn/releases/yarn-4.10.3.cjs workspace @openmrs/esm-patient-common-lib run vitest run src/orders/useOrderBasket.test.tsx

    node .yarn/releases/yarn-4.10.3.cjs workspace @openmrs/esm-patient-medications-app run vitest run src/drug-order-basket-panel/ot37-template-basket.test.tsx

    node .yarn/releases/yarn-4.10.3.cjs workspace @openmrs/esm-patient-medications-app run vitest run src/add-drug-order/add-drug-order.test.tsx

## 9. Observations and Limitations

- Carbon feature flag informational messages were generated.
- React child rendering and component ref warnings appeared
  in existing test suites.
- These warnings did not cause test failures.
- The synthetic dosage unit matched the drug dosage form.
  Different template units require separate validation.
- Full existing-item edit form submission remains unverified.
- Complete group repository integration remains pending.
- No real patients were used.
- No clinical orders were submitted to a live server.

## 10. Future Enhancements

Future non-drug order template support should include:

- Concept-based template retrieval.
- Laboratory and general order template selection.
- Order-type-specific template payloads.
- Template-driven general order form initialization.
- Validation of laboratory-specific fields.
- Independent regression tests for non-drug templates.

These enhancements are outside the current OT-37 scope.

## 11. Conclusion

All 28 executed frontend tests passed against the upstream
reference checkout.

The additional regression tests verified medication template
display, dosing retention, edit form launch, basket state
updates, removal and isolation between medication and general
order groupings.

These results provide baseline integration evidence. Final
verification against the complete group implementation is still required.

## 12. References and Attribution

- Upstream source:
  https://github.com/openmrs/openmrs-esm-patient-chart/tree/590dadc8db5b415988031ec18c0cf289f1dad057

- Jira OT-37:
  https://synq-openmrs.atlassian.net/browse/OT-37

- OT-33 basket data flow (merged):
  https://github.com/udani-24/synq-o3-order-templates/pull/22

- OT-35 workspace integration (merged):
  https://github.com/udani-24/synq-o3-order-templates/pull/13

- OT-35 mock data correction (merged):
  https://github.com/udani-24/synq-o3-order-templates/pull/23

- OT-32 general order workflow analysis (review pending):
  https://github.com/udani-24/synq-o3-order-templates/pull/25

Existing OpenMRS source and tests are attributed to their
original contributors. The OT-37 regression tests and validation
report are additional project testing contributions.
