# OT-27: Validate Order Template REST API Responses

## 1. Objective

Validate order template creation, retrieval, authentication,
HTTP response status codes and response data consistency
through the OpenMRS REST API.

## 2. Testing Environment

- Test date: 25 December 2026 (Sri Lanka time)
- Operating system: macOS
- Server: Local OpenMRS O3 SDK instance (o3-distro)
- Module: Order Templates 2.2.0
- Database: MySQL
- Testing tools: cURL and Python 3
- Base endpoint:
  http://localhost:8080/openmrs/ws/rest/v1/ordertemplates/orderTemplate

Testing was performed against the installed local module.
Validation of the integrated team repository build remains pending.

Only synthetic template data was used. No patient records
or authentication credentials are included in this report.

## 3. API Test Results

| ID | Test scenario | Expected | Actual | Result |
|---|---|---|---|---|
| TC01 | Unauthenticated GET | 401 | 401 | PASS |
| TC02 | Authenticated GET | 200 | 200 | PASS |
| TC03 | Retrieve nonexistent UUID | 404 | 404 | PASS |
| TC04 | Initial POST without description | 201 | 500 | FAIL |
| TC05 | POST with description | 201 | 201 | PASS |
| TC06 | Retrieve created template | 200 | 200 | PASS |
| TC07 | Validate response fields | All match | 7/7 match | PASS |

## 4. Successful Creation Payload

```json
{
  "name": "OT-27 Synthetic Test Template",
  "uuid": "b42e9751-9d24-4c2e-8a91-072627cc0031",
  "description": "Synthetic template for OT-27 REST API validation.",
  "concept": "70116AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  "drug": "fbf74fd6-b37c-4325-86cb-dcaf4aabed81",
  "template": {
    "dosingType": "org.openmrs.FreeTextDosingInstructions",
    "instructions": {
      "text": "Synthetic test only - not for clinical use."
    }
  }
}
```

The concept and drug identifiers were obtained from the
local OpenMRS drug search API.

The corrected POST request returned HTTP 201 Created.

## 5. Reproduction Steps

Set the REST endpoint:

```bash
API="http://localhost:8080/openmrs/ws/rest/v1/ordertemplates/orderTemplate"
```

Test authentication without credentials:

```bash
curl -sS -o /tmp/auth-error.json \
  -w "HTTP Status: %{http_code}\n" "$API"
```

Test authenticated retrieval:

```bash
curl -sS -u admin \
  -H "Accept: application/json" "$API"
```

Observed initial response:

```json
{"results":[]}
```

Test a nonexistent UUID:

```bash
curl -sS -u admin \
  -o /tmp/not-found.json \
  -w "HTTP Status: %{http_code}\n" \
  "$API/00000000-0000-0000-0000-000000000001"
```

Save the successful creation payload as payload.json.
For a new test run, use a fresh template UUID and verify
that the referenced concept and drug exist locally.

To reproduce the initial failure, first submit the payload
without the description property. Then restore the description
and retry using the corrected payload.

```bash
curl -sS -u admin -X POST \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  --data-binary @payload.json \
  -o created.json \
  -w "HTTP Status: %{http_code}\n" "$API"
```

Retrieve the created template using its UUID:

```bash
UUID=$(python3 -c 'import json; print(json.load(open("payload.json"))["uuid"])')

curl -sS -u admin \
  -H "Accept: application/json" \
  -o retrieved.json \
  -w "HTTP Status: %{http_code}\n" \
  "$API/$UUID?v=full"
```

Enter the local account password only when cURL prompts for it.

## 6. Response Data Validation

Python was used to compare the submitted payload with
the retrieved resource.

The template property returned as a JSON string was
deserialized before comparison.

```python
import json

with open("payload.json") as f:
    expected = json.load(f)

with open("retrieved.json") as f:
    actual = json.load(f)

template = actual["template"]

if isinstance(template, str):
    template = json.loads(template)

checks = {
    "UUID": actual["uuid"] == expected["uuid"],
    "Name": actual["name"] == expected["name"],
    "Description": actual["description"] == expected["description"],
    "Concept": actual["concept"]["uuid"] == expected["concept"],
    "Drug": actual["drug"]["uuid"] == expected["drug"],
    "Template JSON": template == expected["template"],
    "Retired status": actual["retired"] is False
}

for field, passed in checks.items():
    print(f"{field}: {'PASS' if passed else 'FAIL'}")

print(f"Total: {sum(checks.values())}/{len(checks)} passed")
```

Actual validation output:

```text
UUID: PASS
Name: PASS
Description: PASS
Concept: PASS
Drug: PASS
Template JSON: PASS
Retired status: PASS

Total: 7/7 passed
```

## 7. Identified Issue

The initial creation request omitted the description field.

Expected response: HTTP 201 Created.

Actual response: HTTP 500 Internal Server Error.

Database error:

```text
Column 'description' cannot be null
```

The server reported a Hibernate ConstraintViolationException.

Inspection of the REST resource source confirmed that
description is an accepted creatable property.

After adding a description to the payload, the POST request
successfully returned HTTP 201.

No Java source code or database schema changes were required
for the successful retry.

Recommendation:
Validate mandatory properties before persistence and return
an appropriate client error instead of HTTP 500 when required
request data is missing.

## 8. Limitations and Follow-up

- Results apply to the installed Order Templates 2.2.0 module.
- The integrated team build has not yet been validated.
- The missing-description error requires further investigation.
- The synthetic template should be retired after testing.
- Related pull requests require review and integration.

## 9. Conclusion

Authentication protection, template creation with the
corrected payload, UUID-based retrieval and response field
consistency were verified in the local testing environment.

All seven response field comparisons passed.

One creation failure was identified and documented.
Full acceptance remains subject to integrated build validation
and code review.

## 10. Related Work

- Jira: https://synq-openmrs.atlassian.net/browse/OT-27
- OT-16: https://github.com/udani-24/synq-o3-order-templates/pull/17
- OT-17: https://github.com/udani-24/synq-o3-order-templates/pull/20
- OT-26: https://github.com/udani-24/synq-o3-order-templates/pull/21
