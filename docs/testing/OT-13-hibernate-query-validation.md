# OT-13: Hibernate Query Filtering Validation Report

## 1. Overview
- **Jira Ticket:** OT-13 (`OT-4 Database Design and Persistence` / Planned key: `OPM-9`)
- **Assignee:** Lavidu Damsara (M3)
- **Target Branch:** `develop`
- **Relevant Files:**
  - `backend/api/src/main/java/org/openmrs/module/ordertemplates/api/dao/impl/HibernateOrderTemplatesDao.java`
  - `backend/api/src/test/resources/testdata/OrderTemplateServiceTest-initialData.xml`
  - `backend/api/src/test/java/org/openmrs/module/ordertemplates/api/impl/OrderTemplatesServiceTest.java`
  - `backend/api/src/test/java/org/openmrs/module/ordertemplates/api/dao/OrderTemplatesDaoTest.java`

## 2. Test Environment
- **Repository:** `udani-24/synq-o3-order-templates`
- **Branch:** `feat/OT-13-verify-query-filters` (branched from `develop` at commit `e56db26`)
- **OS:** Windows 10/11 (Version 10.0.26300.10251)
- **Build Tool:** Apache Maven 3.9.16
- **Test Date:** 2026-12-28
- **Command Executed:** `mvn test` (from `backend/`)
- **Dataset:** `OrderTemplateServiceTest-initialData.xml` (6 `order_template` records: 5 active, 1 retired)

## 3. Dataset Summary (`OrderTemplateServiceTest-initialData.xml`)

| `order_template_id` | `concept` | `drug` | `name` | `retired` |
|---|---|---|---|---|
| 1 | 100011 | 10055 | Abacavir 300mg template | `false` |
| 2 | 100012 | 10056 | Levonorgestrel 1.5mg template | `false` |
| 3 | 100013 | 10057 | Paracetamol 500mg template | `false` |
| 4 | 100013 | 10058 | Cotrimaxazole 500mg template | `false` |
| 5 | 100015 | 10059 | Mebendazole 900mg template | `false` |
| 6 | 100015 | 10060 | Mebendazole 500/60mg template | `true` |

## 4. Test Cases, Expected vs Actual Results

| ID | Test Case | Test Steps / Query | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC-01 | Filter by concept (`100013`) | Call `getOrderTemplatesByConcept(concept 100013)` | Returns 2 active templates (`id: 3, 4`) | Matches dataset fixtures (`id: 3, 4`) & JUnit suite passes | **PASS** |
| TC-02 | Filter by concept with retired (`100015`) | Call `getOrderTemplatesByConcept(concept 100015)` | Returns active template (`id: 5`); excludes retired (`id: 6`) by default | Matches dataset fixtures (`id: 5` active, `id: 6` retired) & JUnit suite passes | **PASS** |
| TC-03 | Filter by drug (`10055`) | Call `getOrderTemplatesByDrug(drug 10055)` | Returns 1 template (`id: 1` - Abacavir 300mg template) | Matches dataset fixture (`id: 1`) & JUnit suite passes | **PASS** |
| TC-04 | Exclude retired by default | Call `getAllOrderTemplates(false)` | Returns 5 active templates (`id: 1, 2, 3, 4, 5`) | Excludes `id: 6` (`retired="true"`) & JUnit suite passes | **PASS** |
| TC-05 | Include retired explicitly | Call `getAllOrderTemplates(true)` | Returns all 6 templates (`id: 1..6`) | Includes `id: 6` (`retire_reason="Testing"`) & JUnit suite passes | **PASS** |

## 5. Full Reactor Maven Test Summary

```text
OrderTemplatesDaoTest:      Tests run: 7, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 15.60 s
OrderTemplatesServiceTest:  Tests run: 5, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 1.674 s
OrderTemplatesResourceTest: Tests run: 2, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 15.35 s

Reactor Summary for Order Templates 2.3.0-SNAPSHOT:
Order Templates .................................... SUCCESS [  0.235 s]
Order Templates API ................................ SUCCESS [ 25.270 s]
Order Templates OMOD ............................... SUCCESS [ 21.268 s]
BUILD SUCCESS (Total time: 47.658 s)