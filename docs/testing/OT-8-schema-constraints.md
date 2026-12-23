# OT-8 – Database Keys and Constraints Validation

## 1. Overview

| Property       | Details                                    |
| -------------- | ------------------------------------------ |
| Project        | OpenMRS O3 Order Templates                 |
| Jira Ticket    | OT-8                                       |
| Related Ticket | OT-7                                       |
| Sprint         | Sprint 1 – Database Design and Persistence |
| Tested By      | M1 (udani-24)                              |
| Test Date      | 23 December 2026                           |
| Test Status    | 7/7 planned tests passed                   |

## 2. Objective

Validate the database schema, primary key, unique constraints,
foreign key relationships, mandatory fields, optional fields
and default values of the order_template table.

## 3. Testing Environment

| Component          | Version / Details |
| ------------------ | ----------------- |
| Operating System   | Windows 11        |
| Database           | MariaDB 10.11.7   |
| Migration Tool     | Liquibase 4.31.1  |
| Container Platform | Docker 28.4.0     |
| Test Container     | ot8-schema-test   |
| Test Database      | ot8_test          |

An isolated Docker database was used for constraint testing.
Minimal supporting tables were created using synthetic records.

## 4. Database Migration

Migration file:

`backend/api/src/main/resources/liquibase.xml`

| Property            | Result           |
| ------------------- | ---------------- |
| Changeset ID        | O3-1376-20220713 |
| Author              | UCSF             |
| Execution Status    | EXECUTED         |
| Changesets Executed | 1                |
| Validation Errors   | 0                |

Liquibase validation and migration execution completed successfully.

## 5. Schema Verification

The following SQL commands were executed to inspect the schema.

```sql
SHOW TABLES;
DESCRIBE order_template;
SHOW CREATE TABLE order_template;
```

| Validation                   | Result |
| ---------------------------- | ------ |
| All 15 columns present       | Passed |
| Primary key configuration    | Passed |
| Auto-increment configuration | Passed |
| UUID unique index            | Passed |
| Name unique index            | Passed |
| Column data types            | Passed |
| Nullable fields              | Passed |
| Retirement default value     | Passed |

## 6. Foreign Key Relationships

The following relationships were confirmed in the existing
OpenMRS database through information_schema.KEY_COLUMN_USAGE.

| Column     | Referenced Table | Referenced Column | Result |
| ---------- | ---------------- | ----------------- | ------ |
| drug       | drug             | drug_id           | Passed |
| concept    | concept          | concept_id        | Passed |
| creator    | users            | user_id           | Passed |
| changed_by | users            | user_id           | Passed |
| retired_by | users            | user_id           | Passed |

## 7. Test Data

The isolated test database contained the following synthetic
parent records.

| Table   | Column     | Value |
| ------- | ---------- | ----- |
| users   | user_id    | 1     |
| concept | concept_id | 1     |
| drug    | drug_id    | 1     |

Constraint tests were performed within a database transaction.

## 8. Test Cases

### TC01 – Valid Record Insertion

Objective: Verify that a valid order template can be inserted.

```sql
INSERT INTO order_template (
    uuid, name, description, concept,
    drug, template, creator, date_created
)
VALUES (
    '11111111-1111-4111-8111-111111111111',
    'OT8 Test Template',
    'Synthetic constraint testing record',
    1, 1, '{}', 1, NOW()
);
```

**Expected result:** Record inserted successfully.

**Actual result:** One row inserted with automatically generated ID 1.

**Status:** PASS

### TC02 – Duplicate UUID Rejection

Objective: Verify UUID uniqueness.

```sql
INSERT INTO order_template (
    uuid, name, description, concept,
    drug, template, creator, date_created
)
VALUES (
    '11111111-1111-4111-8111-111111111111',
    'Duplicate UUID Test',
    'Testing UUID uniqueness',
    1, 1, '{}', 1, NOW()
);
```

**Expected result:** Duplicate UUID rejected.

**Actual result:** ERROR 1062 (23000), duplicate entry for key uuid.

**Status:** PASS

### TC03 – Duplicate Name Rejection

Objective: Verify template name uniqueness.

```sql
INSERT INTO order_template (
    uuid, name, description, concept,
    drug, template, creator, date_created
)
VALUES (
    '22222222-2222-4222-8222-222222222222',
    'OT8 Test Template',
    'Testing name uniqueness',
    1, 1, '{}', 1, NOW()
);
```

**Expected result:** Duplicate template name rejected.

**Actual result:** ERROR 1062 (23000), duplicate entry for key name.

**Status:** PASS

### TC04 – NULL Concept Rejection

Objective: Verify that the concept field is mandatory.

```sql
INSERT INTO order_template (
    uuid, name, description, concept,
    drug, template, creator, date_created
)
VALUES (
    '33333333-3333-4333-8333-333333333333',
    'NULL Concept Test',
    'Testing mandatory concept constraint',
    NULL, 1, '{}', 1, NOW()
);
```

**Expected result:** NULL concept rejected.

**Actual result:** ERROR 1048 (23000), column concept cannot be null.

**Status:** PASS

### TC05 – Invalid Foreign Key Rejection

Objective: Verify that a nonexistent drug reference is rejected.

```sql
INSERT INTO order_template (
    uuid, name, description, concept,
    drug, template, creator, date_created
)
VALUES (
    '44444444-4444-4444-8444-444444444444',
    'Invalid Foreign Key Test',
    'Testing invalid drug reference',
    1, 99999, '{}', 1, NOW()
);
```

**Expected result:** Invalid drug reference rejected.

**Actual result:** ERROR 1452 (23000), foreign key constraint
order_template_drug_fk failed.

**Status:** PASS

### TC06 – Optional Drug Field

Objective: Verify that a template can exist without a drug reference.

```sql
INSERT INTO order_template (
    uuid, name, description, concept,
    drug, template, creator, date_created
)
VALUES (
    '55555555-5555-4555-8555-555555555555',
    'Optional Drug Test',
    'Testing nullable drug field',
    1, NULL, '{}', 1, NOW()
);
```

**Expected result:** Record inserted successfully.

**Actual result:** Record inserted with ID 5 and a NULL drug value.

**Status:** PASS

### TC07 – Default Retirement Value

Objective: Verify that newly created templates are active by default.

```sql
SELECT order_template_id, name, concept, drug, retired
FROM order_template;
```

**Expected result:** The retired field defaults to 0.

**Actual result:**

| ID  | Name               | Concept | Drug | Retired |
| --- | ------------------ | ------- | ---- | ------- |
| 1   | OT8 Test Template  | 1       | 1    | 0       |
| 5   | Optional Drug Test | 1       | NULL | 0       |

**Status:** PASS

## 9. Test Results Summary

| Test ID | Test Case                          | Result |
| ------- | ---------------------------------- | ------ |
| TC01    | Valid record insertion             | PASS   |
| TC02    | Duplicate UUID rejection           | PASS   |
| TC03    | Duplicate name rejection           | PASS   |
| TC04    | NULL concept rejection             | PASS   |
| TC05    | Invalid drug foreign key rejection | PASS   |
| TC06    | NULL drug acceptance               | PASS   |
| TC07    | Default retirement value           | PASS   |

| Metric       | Result |
| ------------ | ------ |
| Total Tests  | 7      |
| Passed       | 7      |
| Failed       | 0      |
| Success Rate | 100%   |

## 10. Test Cleanup

The test transaction was rolled back using the following command.

```sql
ROLLBACK;
```

The following query was used to check for remaining records.

```sql
SELECT COUNT(*) AS remaining_records
FROM order_template;
```

## 11. Conclusion

All seven planned database constraint tests passed successfully.

The Liquibase migration executed successfully against the isolated
MariaDB environment. The tests confirmed primary key generation,
UUID and name uniqueness, mandatory concept enforcement, drug
referential integrity, optional drug support and the default
retirement value.

All five foreign key relationships were inspected through database
metadata. Invalid-reference enforcement was explicitly tested
for the drug foreign key.

Testing used synthetic data and minimal supporting tables.
Full application integration testing remains a separate activity.
