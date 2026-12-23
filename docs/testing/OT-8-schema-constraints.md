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

Check how `order_template` assigns IDs, prevents duplicates, handles required
and optional fields, and applies defaults. Inspect its foreign keys and
check how MariaDB handles an invalid drug reference.

## 3. Testing Environment and Isolation

| Component          | Version / Details |
| ------------------ | ----------------- |
| Operating System   | Windows 11        |
| Database           | MariaDB 10.11.7   |
| Migration Tool     | Liquibase 4.31.1  |
| Container Platform | Docker 28.4.0     |
| Test Container     | ot8-schema-test   |
| Test Database      | ot8_test          |

A separate MariaDB container kept test inserts and deliberate errors away
from the existing OpenMRS database. Synthetic records in minimal supporting
tables provided known IDs without using real data.

## 4. Database Migration

Migration file `backend/api/src/main/resources/liquibase.xml`

| Property            | Result           |
| ------------------- | ---------------- |
| Changeset ID        | O3-1376-20220713 |
| Author              | UCSF             |
| Execution Status    | EXECUTED         |
| Changesets Executed | 1                |
| Validation Errors   | 0                |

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

### Data Type Justification

| Type | Use in `order_template` |
| --- | --- |
| `INT` | Stores the numeric primary key and matches the integer IDs in the referenced tables. |
| `CHAR(38)` | Reserves 38 character positions. The 36-character UUIDs in the tests fit with two positions to spare. The type alone does not validate UUID format. |
| `VARCHAR(255)` | Allows names, descriptions and retirement reasons to vary in length up to 255 characters. |
| `TEXT` | Holds serialized JSON that can exceed the 255-character limit used for descriptions. |
| `DATETIME` | Records both the date and time of creation, the last update and retirement. |
| `BOOLEAN` | Represents the two states of a template, active or retired. |

### Database Constraints

- **Primary key** identifies each row uniquely by `order_template_id`.
- **Auto-increment** lets MariaDB assign that ID when an insert omits it.
- **Unique constraints** prevent two rows from sharing a UUID or a name. Each field is checked separately.
- **Foreign keys** require each non-null reference to match a record in the table listed below.
- **NOT NULL** requires a concept even when no drug is specified. It also applies to the UUID, name, description, template content, creator, creation time, retirement flag and primary key.
- **Defaults** supply empty strings for omitted names and descriptions. New templates start with `retired` set to false (`0`).

## 6. Foreign Key Relationships

The following relationships were confirmed in the existing
OpenMRS database through `information_schema.KEY_COLUMN_USAGE`.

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

Running the tests in one transaction kept the TC01 row available for the
duplicate checks and allowed the test inserts to be undone together.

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

### Error Handling and Validation

| Test | MariaDB error | Why MariaDB rejected the insert |
| --- | --- | --- |
| TC02 | 1062 (23000) | The UUID already belonged to the TC01 row, even though the name was different. |
| TC03 | 1062 (23000) | The name `OT8 Test Template` was already in use, even with a different UUID. |
| TC04 | 1048 (23000) | The insert supplied `NULL` for the required `concept` column. |
| TC05 | 1452 (23000) | No drug had ID `99999`. The foreign key allows `NULL` but rejects an unknown ID. |

These errors show MariaDB enforcing constraints directly. OT-8 did not
test how the application catches errors or displays them to users.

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

## 11. Testing Limitations

The isolated database used minimal supporting tables and synthetic records.
All five foreign keys were inspected in the existing OpenMRS database,
but only `drug` was tested with an invalid reference. Full application
integration testing was outside the scope of OT-8.

## 12. Conclusion

Liquibase applied the changeset successfully in the isolated MariaDB
environment. All seven planned tests passed, covering ID generation,
UUID and name uniqueness, the required concept, optional and invalid
drug references, and the default retirement value.
