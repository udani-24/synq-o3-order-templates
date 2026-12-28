# OT-32: Analyze Existing Non-Drug Order Workflow

## 1. Objective

Analyze the existing OpenMRS O3 general order workflow,
identify potential integration points for future non-drug
order templates, and assess regression risks associated
with medication template integration.

Implementation of non-drug templates is outside the
current ticket scope.

## 2. Analysis and Testing Environment

- Date: 25 December 2026
- Operating system: macOS
- Frontend: OpenMRS O3 Patient Chart 13.0.1
- Package manager: Yarn 4.10.3
- Test framework: Vitest 4.1.6
- Upstream reference commit:
  590dadc8db5b415988031ec18c0cf289f1dad057

Upstream repository:
https://github.com/openmrs/openmrs-esm-patient-chart

The workflow was inspected and tested in the upstream
reference checkout using synthetic data and mocked services.

The team's develop branch does not yet contain the
general-order-type source directory. Integrated regression
testing therefore remains pending.

## 3. Reviewed Components

Base directory:
packages/esm-patient-orders-app/src/order-basket/general-order-type/

| File | Responsibility |
|---|---|
| add-general-order/add-general-order.component.tsx | Search input, selection state and form navigation |
| add-general-order/add-general-order.workspace.tsx | Patient, visit and workspace context |
| add-general-order/orderable-concept-search.scss | Workspace search layout |
| add-general-order/search-results.component.tsx | Concept results, selection and direct basket actions |
| add-general-order/search-results.scss | Search results, loading and empty-state styling |
| general-order-form/general-order-form.component.tsx | Form initialization, validation and saving |
| general-order-form/general-order-form.scss | Form presentation |
| general-order-form/general-order-form.test.tsx | Revised order error handling test |
| general-order-panel.component.tsx | General order basket grouping and navigation |
| general-order-panel.scss | General order panel layout |
| order-basket-item-tile.component.tsx | Order display, state and removal actions |
| order-basket-item-tile.scss | Basket item presentation |
| resources.ts | Order initialization and REST payload preparation |

Related shared resources:

- esm-patient-common-lib/src/orders/useOrderableConceptSets.ts
- esm-patient-common-lib/src/orders/useOrderBasket.ts
- esm-patient-common-lib/src/orders/store.ts
- esm-patient-common-lib/src/orders/postOrders.ts

## 4. Existing Workflow

```mermaid
flowchart TD
    A[General order search] --> B[Debounce search term]
    B --> C[Fetch and filter orderable concepts]
    C --> D[Display search results]
    D --> E[Select Order form]
    E --> F[createEmptyOrder]
    F --> G[openOrderForm]
    G --> H[Set currentOrder]
    H --> I[Initialize OrderForm]
    I --> J[Validate and save to basket]
    J --> K[Prepare order submission payload]
    D --> L[Add directly to basket]
    L --> M[Incomplete order]
    M --> I
```

### 4.1 Concept Search

The search term is stored in component state and debounced
for 300 milliseconds before being passed to the search
results component.

useOrderableConceptSets retrieves configured concept sets
using the REST concept resource. It filters concept names
against the search term, sorts the results and removes
adjacent duplicate UUIDs after sorting.

Search results provide loading, error and empty states.

### 4.2 Concept Selection

Selecting the Order form action calls:

```typescript
openOrderForm(createEmptyOrder(concept, visit))
```

createEmptyOrder preserves the selected concept and visit,
sets action to NEW, and initializes order urgency.

openOrderForm updates currentOrder. If an equivalent order
already exists in the basket, that order is reused.

The selected object is then passed into OrderForm through
the initialOrder property.

### 4.3 Form Initialization

The form uses React Hook Form and Zod validation.

Its default values are initialized from initialOrder.
The selected concept display name is rendered in the form.

On saving, the initial order and validated form data are
combined into a finalized order.

Existing basket items are updated rather than duplicated
when their action and concept match.

An incomplete order can be completed by saving the form.
Revised orders follow the existing direct submission path.

### 4.4 Basket Components

GeneralOrderPanel groups basket items into incomplete,
new, renewed, revised and discontinued orders.

OrderBasketItemTile displays the selected concept, action
status and available error messages. It supports opening
and removing basket items.

useOrderBasket maintains grouped order state and updates
items within an order grouping.

### 4.5 Order Submission

prepOrderPostData converts the general order object into
the REST submission payload.

General orders use type "order" and retain the selected
concept UUID. Other fields include patient, encounter,
provider, urgency, instructions and scheduling information,
depending on the action.

This is distinct from medication-specific dosing payloads.

## 5. Potential Future Template Integration Points

| Integration point | Proposed future responsibility |
|---|---|
| Concept search results | Retrieve compatible non-drug templates for a selected concept |
| createEmptyOrder | Initialize optional template-derived values |
| openOrderForm | Preserve selected concept and optional template identity |
| OrderForm | Apply compatible defaults while preserving form validation |
| Extension slot | Evaluate the existing top-of-lab-order-form-slot |
| General order basket | Preserve template-derived values without mixing order groups |
| Resources and API | Map supported template data to valid general order payloads |

No dedicated non-drug template selection or application
hook was identified in the reviewed general-order files.

The existing lab form extension slot is a possible extension
point, but it does not currently establish template support.

## 6. Regression Risks and Future Requirements

- Preserve the existing concept search and filtering flow.
- Preserve the selected concept UUID during navigation.
- Keep medication and general order state appropriately grouped.
- Preserve existing NEW, REVISE, RENEW and DISCONTINUE behavior.
- Avoid applying medication dosing fields to general orders.
- Define and validate an appropriate non-drug template schema.
- Define template compatibility and selection rules.
- Keep existing order validation and submission behavior intact.
- Add integration tests before enabling non-drug templates.

No production application source changes were introduced
as part of this analysis.

The team's shared useOrderBasket, useOrderableConceptSets,
postOrders and store files are not byte-identical to their
upstream counterparts. Their behavioral equivalence has
not been established by the upstream tests.

## 7. Automated Test Results

| ID | Test scenario | Result |
|---|---|---|
| TC01 | Revised order backend error message | PASS |
| TC02 | Fetch configured orderable concept sets | PASS |
| TC03 | Filter concepts by search term | PASS in isolated test copy |
| TC04 | Return orders for correct grouping | PASS |
| TC05 | Update one grouping without affecting another | PASS |
| TC06 | Preserve selected concept when initializing order | PASS |
| TC07 | Display selected concept in general order form | PASS |
| TC08 | Preserve concept UUID in submission payload | PASS |
| TC09 | Select a search result and open its order form | PASS |

Total distinct successful test cases: 9.

The original search filtering test was explicitly skipped
upstream. It passed when enabled and executed separately.

The first execution of the new interaction test failed
because its accessible-name selector did not account for
the mocked icon text. After correcting the selector, it passed.

These results represent upstream baseline and isolated
regression tests, not integrated team build verification.

## 8. Reproduction Instructions

Clone the upstream reference repository:

```bash
git clone https://github.com/openmrs/openmrs-esm-patient-chart.git
cd openmrs-esm-patient-chart
git switch --detach 590dadc8db5b415988031ec18c0cf289f1dad057
node .yarn/releases/yarn-4.10.3.cjs install --immutable
```

Prepare temporary Node.js local storage:

```bash
OT32_STORAGE=$(mktemp -d /tmp/ot32-storage.XXXXXX)
export NODE_OPTIONS="--localstorage-file=$OT32_STORAGE/storage"
```

Run the existing form test:

```bash
node .yarn/releases/yarn-4.10.3.cjs \
  workspace @openmrs/esm-patient-orders-app \
  run vitest run \
  src/order-basket/general-order-type/general-order-form/general-order-form.test.tsx
```

Run the existing shared tests:

```bash
node .yarn/releases/yarn-4.10.3.cjs \
  workspace @openmrs/esm-patient-common-lib \
  run vitest run \
  src/orders/useOrderableConceptSets.test.ts \
  src/orders/useOrderBasket.test.tsx
```

Reproduce the originally skipped filtering test using an
isolated copy without modifying the original test file:

```bash
python3 - <<'PY'
from pathlib import Path

base = Path("packages/esm-patient-common-lib/src/orders")
source = base / "useOrderableConceptSets.test.ts"
target = base / "ot32-search-regression.test.ts"

target.write_text(
    source.read_text().replace("it.skip(", "it(", 1)
)
PY

node .yarn/releases/yarn-4.10.3.cjs \
  workspace @openmrs/esm-patient-common-lib \
  run vitest run src/orders/ot32-search-regression.test.ts \
  -t "should filter through fetched concepts sets"
```

The isolated search test remains attributable to the
original OpenMRS upstream test implementation.

### Additional regression test evidence

The two additional tests created for OT-32 are stored in:

- ot32-evidence/ot32-concept-retention.test.tsx
- ot32-evidence/ot32-selection.test.tsx

Copy them into the corresponding directories in the
upstream checkout before executing them:

```bash
EVIDENCE="$HOME/Documents/synq-o3-order-templates/docs/testing/ot32-evidence"
BASE="packages/esm-patient-orders-app/src/order-basket/general-order-type"

cp "$EVIDENCE/ot32-concept-retention.test.tsx" \
  "$BASE/general-order-form/"

cp "$EVIDENCE/ot32-selection.test.tsx" \
  "$BASE/add-general-order/"
```

Run the additional tests:

```bash
node .yarn/releases/yarn-4.10.3.cjs \
  workspace @openmrs/esm-patient-orders-app \
  run vitest run \
  src/order-basket/general-order-type/general-order-form/ot32-concept-retention.test.tsx \
  src/order-basket/general-order-type/add-general-order/ot32-selection.test.tsx
```

## 9. Identified Testing Issues

### Local storage initialization

The initial three test suites failed during import with:

```text
TypeError: Cannot convert undefined or null to object
```

The Node.js runtime reported that localStorage was not
available because --localstorage-file was not provided.

Providing temporary local storage allowed the test suites
to execute without modifying application source code.

### Skipped search filter coverage

The upstream search filtering test was disabled using
it.skip(). A separate copy was enabled and executed
successfully in isolation.

### Interaction test selector

The mock button's accessible name was:

```text
Order form ArrowRightIcon
```

The original exact-name selector was therefore corrected
to match the beginning of the accessible name.

## 10. Acceptance Criteria Assessment

| Acceptance criterion | Status |
|---|---|
| General order concept search | Verified in isolated upstream tests |
| Concept selection opens order form | Verified in mocked component test |
| Selected concept retained | Verified in additional regression tests |
| Existing functionality unaffected by medication integration | Integrated verification pending |
| Relevant components and missing hooks documented | Completed |
| Future integration requirements documented | Completed |
| Relevant tests pass | Nine distinct cases passed in reference environment |
| Reviewed PR and evidence linked to ticket | Pending PR review and Jira update |

## 11. Limitations and Conclusion

The existing non-drug order workflow and future integration
points have been analyzed.

Nine distinct test cases passed across upstream reference
tests, an isolated re-enabled search test and additional
regression tests.

The tests used mocked services and synthetic data. They
do not demonstrate actual clinical order submission or
complete end-to-end behavior in the integrated team build.

Non-drug template implementation remains outside scope.
Full acceptance requires integrated regression testing
and review.

## 12. References

- Jira: https://synq-openmrs.atlassian.net/browse/OT-32
- Upstream reference: https://github.com/openmrs/openmrs-esm-patient-chart/tree/590dadc8db5b415988031ec18c0cf289f1dad057
- Related OT-26 PR: https://github.com/udani-24/synq-o3-order-templates/pull/21
- Related OT-27 PR: https://github.com/udani-24/synq-o3-order-templates/pull/24
- Related OT-33 PR: https://github.com/udani-24/synq-o3-order-templates/pull/22
