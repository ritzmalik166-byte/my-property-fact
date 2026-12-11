# My Property Fact APIs: image upload, property posting, Excel upload and duplicate check

Dec 11, 2026 · Shavez Saifi

## Overview

My Property Fact has three API surfaces that post properties and images: the Property Automation gateway (Excel + image ZIP, used by Claude and ChatGPT), the admin panel APIs, and the user portal listing APIs. Duplicate checking is not a separate endpoint; it runs inside the validate and import calls.

| Surface | Base path | Runs on | Authentication |
| --- | --- | --- | --- |
| Property Automation gateway | `/api/property-automation` | Next.js (`my-property-fact`), forwards to Spring Boot | `X-Property-Automation-Gateway-Key` header + `Authorization: Bearer <backend JWT>` |
| ChatGPT Actions adapter | `/api/property-automation/gpt` | Next.js | Gateway key only; the server logs in to the backend itself |
| MCP server | `/api/property-automation/mcp/{key}` | Next.js | Secret key in the URL; a wrong key answers 404 |
| Backend integration API | `/api/v1/integrations/claude` | Spring Boot (`mpf-backend`, port 8005) | Admin JWT with exactly `MANAGE_PROJECTS`, allow-listed email |
| Admin panel APIs | `/api/v1/...` | Spring Boot | Admin JWT with the permission named per endpoint |
| User portal APIs | `/api/v1/user/...` | Spring Boot | Logged-in user JWT |

The gateway creates unpublished drafts only (`projects.status = false`). Gateway uploads are capped at 10 MB per request. The gateway JWT comes from `POST /api/v1/admin-portal/auth/login` and lasts 24 hours.

### All endpoints at a glance

| Group | Method | Endpoint |
| --- | --- | --- |
| Excel upload + duplicate check | POST | `/api/property-automation/properties/validate` |
| Property posting | POST | `/api/property-automation/properties/import` |
| Property posting | GET | `/api/property-automation/jobs/{jobId}` |
| Property posting | GET | `/api/property-automation/jobs/{jobId}/results` |
| Excel upload | GET | `/api/property-automation/template?format=xlsx\|json` |
| Image / Excel file upload | PUT | `/api/property-automation/uploads/{uploadId}` |
| Property posting | POST | `/api/v1/integrations/claude/projects/{projectId}/publish` |
| Excel upload (admin) | POST | `/api/v1/excel-upload/projects` and `/projects/async` |
| Excel upload (admin) | GET | `/api/v1/excel-upload/projects/jobs/{jobId}` |
| Property posting (admin) | POST | `/api/v1/projects/add-new` |
| Image posting (admin) | POST | `/api/v1/project-banner/add-banner` |
| Image posting (admin) | POST | `/api/v1/project-gallery/add-new` |
| Property + image posting (user) | POST | `/api/v1/user/property-listings` |

## Image posting APIs

Images reach a project in three ways: inside the `imagesZip` of the automation gateway, through a one-time upload slot (MCP), or through the admin and portal multipart endpoints.

| Method | Endpoint | Body | Permission |
| --- | --- | --- | --- |
| POST | `/api/property-automation/properties/validate` | multipart: `excelFile` (required), `imagesZip` (optional) | Gateway key + JWT |
| POST | `/api/property-automation/properties/import` | multipart: `excelFile`, `imagesZip`, plus options | Gateway key + JWT |
| PUT | `/api/property-automation/uploads/{uploadId}` | Raw file bytes (`.xlsx` or `.zip`); name in `X-File-Name` header or `?filename=` | The `uploadId` itself (from MCP tool `create_upload_session`) |
| POST | `/api/v1/project-banner/add-banner` | multipart form: `projectId`, `altTag`, `projectDesktopBannerImageList[]`, `projectMobileBannerImageList[]`, `deletedDesktopImageIds[]`, `deletedMobileImageIds[]` | `MANAGE_PROJECTS` |
| POST | `/api/v1/project-gallery/add-new` | multipart form: `projectId`, `galleryImageList[]`, `deletedImageIds[]` | `MANAGE_PROJECTS` |
| POST | `/api/v1/projects/add-new` | multipart: `projectLogo`, `locationMap`, `projectThumbnail` files + `addUpdateProjectDto` JSON part | `MANAGE_PROJECTS` |
| POST | `/api/v1/user/property-listings` | multipart: `images[]` files + `property` JSON string | Logged-in user |
| POST | `/api/v1/builder/upload-developer-media` | multipart: `builderId`, `logo`, `galleryZip` | `MANAGE_OPTIONS` |
| POST | `/api/v1/blog-image/post` | multipart form (blog content image) | `MANAGE_BLOGS` |

Stored images are served from `GET /api/v1/get/images/properties/{projectSlug}/{filename}` and `GET /api/v1/get/images/property-listings/{listingId}/{filename}`.

### Upload slot (`PUT /uploads/{uploadId}`)

- The slot is created by the MCP tool `create_upload_session`. It can be written once and expires after 30 minutes.
- Size caps: workbook 5 MB, image ZIP 9 MB.
- `201` returns `{uploaded, kind, filename, bytes, sha256, expiresAt}`.
- Errors: `404 NOT_FOUND` (unknown or expired id), `409 ALREADY_UPLOADED`, `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_FILE`, `429 RATE_LIMITED`.

### Image ZIP rules (gateway)

- File name: `<Project-Key>_<Type>[_<anything>].<jpg|jpeg|png|webp>`. The project key is PROJECT NAME with spaces replaced by `-`.
- Formats: JPEG, PNG, WEBP. The content must match the extension. Minimum side 100 px; at most 60 megapixels and 40 MB per image; at most 200 ZIP entries.
- Repeating types are numbered inside the token: `Gallery-1`, `Gallery-2`. Two files with the same token are rejected (`IMAGE_DUPLICATE_TYPE`).
- Through the MCP tools, images also need `imageSourcePermission: {confirmed: true, source}`.

| Type token | Stored as | MPF Image Studio size (px) |
| --- | --- | --- |
| `Desktop-1`, `Desktop-2` | Desktop banner (day, night) | 2225 × 1065 |
| `Mobile-1`, `Mobile-2` | Mobile banner (day, night) | 2700 × 2700 |
| `Location` | Location map | 815 × 815 |
| `Thumbnail` | Thumbnail | 400 × 400 |
| `Logo` | Logo strip | 390 × 100 |
| `Gallery-1`, `Gallery-2`, … | Gallery | Original size kept |

In the MCP tools, a size that differs from its spec is an ERROR in `strict` mode (the default) and a WARNING in `warn` mode.

## Property posting APIs

Bulk posting goes through the import endpoint, which is asynchronous: it returns a `jobId`, and the per-property outcome comes from the results endpoint.

### Import (automation gateway)

`POST /api/property-automation/properties/import` forwards to `POST /api/v1/integrations/claude/properties/import`.

| Field | Required | Default | Notes |
| --- | --- | --- | --- |
| `excelFile` | Yes |  | `.xlsx` or `.xls` workbook |
| `imagesZip` | No |  | `.zip` of images |
| `batchName` | No |  | Label, up to 200 characters |
| `dryRun` | No | `false` | `true` validates only and writes nothing |
| `allowPartial` | No | `false` | `true` imports the valid rows even if others are blocked or duplicates |
| `idempotencyKey` | No | SHA-256 of the files | Send one on every import so a retry cannot create a second job |

The four options may be sent as multipart fields or as query parameters.

| Status | Meaning |
| --- | --- |
| `202` | Queued. Body has `jobId`, `status: "QUEUED"` and the validation report |
| `200` | `dryRun=true` result |
| `409 DUPLICATE_BATCH` | Same files or same `idempotencyKey` already accepted; poll the returned `jobId` |
| `422 VALIDATION_FAILED` | Blocking errors, or blocked or duplicate rows without `allowPartial=true`; nothing imported |
| `503 QUEUE_FULL` | Backend queue (20 jobs) is full |

### Job status and results

| Method | Endpoint | Returns |
| --- | --- | --- |
| GET | `/api/property-automation/jobs/{jobId}` | `status` plus counts: `totalProperties`, `successfulProperties`, `failedProperties`, `duplicateProperties`, `skippedProperties`, `pendingProperties` |
| GET | `/api/property-automation/jobs/{jobId}/results` | `{job, results[]}`; each result has `projectId`, `slug`, `draft`, `verified`, `importStatus`, `imagesExpected`, `imagesImported`, `warnings`, `unappliedFields` |

- Job `status`: `RECEIVED`, `VALIDATING`, `QUEUED`, `PROCESSING` (in progress); `COMPLETED`, `PARTIALLY_COMPLETED`, `FAILED`, `VALIDATION_FAILED` (terminal).
- Row `importStatus`: `CREATED_DRAFT`, `DUPLICATE_REVIEW_REQUIRED`, `SKIPPED_VALIDATION`, `FAILED`, `PENDING`.
- A row succeeded only when `importStatus = CREATED_DRAFT`, `draft = true` and `verified = true`.
- `jobId` must be a UUID, otherwise `400 INVALID_JOB_ID`. Use only the `jobId` from responses; the `statusUrl` and `resultsUrl` values are backend paths.

### Publish a draft

`POST /api/v1/integrations/claude/projects/{projectId}/publish` with body `{"confirm": true}` publishes one draft that the same integration account imported. It changes only `projects.status`. This endpoint exists on the backend only; the Next.js gateway has no route for it.

Errors: `400 CONFIRMATION_REQUIRED`, `403 NOT_CREATED_BY_THIS_ACCOUNT`, `404 PROJECT_NOT_FOUND`, `409 ALREADY_PUBLISHED`, `422 PUBLISH_BLOCKED` (blockers such as `IMPORT_NOT_VERIFIED`, `SLUG_CONFLICT`, `MISSING_<COLUMN>`).

### ChatGPT Actions and MCP variants

| Channel | Endpoint | Difference |
| --- | --- | --- |
| ChatGPT Actions | `POST /api/property-automation/gpt/properties/validate` and `/gpt/properties/import` | JSON body `{openaiFileIdRefs, batchName?, dryRun?, allowPartial?, idempotencyKey?}`; the server downloads the files and builds the multipart request |
| ChatGPT Actions | `GET /api/property-automation/gpt/jobs/{jobId}`, `/gpt/jobs/{jobId}/results`, `/gpt/template`, `/gpt/openapi.json` | Same data as the gateway routes |
| MCP | `POST /api/property-automation/mcp/{key}` | JSON-RPC tools: `get_template`, `create_upload_session`, `validate_properties`, `import_properties`, `get_import_job`, `get_import_results`, `get_property_details` |

In `import_properties` (MCP) the `idempotencyKey` is required.

### Admin panel and user portal

| Method | Endpoint | Body | Permission |
| --- | --- | --- | --- |
| POST | `/api/v1/projects/add-new` | multipart: `addUpdateProjectDto` JSON part + `projectLogo`, `locationMap`, `projectThumbnail` | `MANAGE_PROJECTS` |
| DELETE | `/api/v1/projects/delete/{id}` |  | `MANAGE_PROJECTS` |
| POST | `/api/v1/user/property-listings` | multipart: `property` JSON string + `images[]`; returns `201 {success, message, property}` | Logged-in user |
| PUT | `/api/v1/user/property-listings/{id}` | Same parts as create | Logged-in user |
| DELETE | `/api/v1/user/property-listings/{id}` |  | Logged-in user |
| POST | `/api/v1/user/properties` | multipart: `property` JSON string + `images[]` | Logged-in user |
| PUT | `/api/v1/user/properties/{id}/submit` | Submits the property for approval | Logged-in user |
| POST | `/api/v1/admin/property-listings/{id}/approve` |  | `MANAGE_PROPERTY_APPROVALS` |
| POST | `/api/v1/admin/property-listings/{id}/reject` | Optional JSON body with the reason | `MANAGE_PROPERTY_APPROVALS` |

## Excel upload APIs

The Excel workbook is uploaded as the `excelFile` part on the gateway and as the `file` part on the admin endpoints.

| Method | Endpoint | Body | Permission |
| --- | --- | --- | --- |
| GET | `/api/property-automation/template?format=xlsx` | Downloads `mpf-claude-property-template.xlsx` | Gateway key + JWT |
| GET | `/api/property-automation/template?format=json` | Column specification: `columns[]`, `optionalExtraColumns[]`, `images{}` | Gateway key + JWT |
| POST | `/api/property-automation/properties/validate` | multipart: `excelFile`, optional `imagesZip`; writes nothing | Gateway key + JWT |
| POST | `/api/property-automation/properties/import` | multipart: `excelFile`, optional `imagesZip`, options | Gateway key + JWT |
| POST | `/api/v1/excel-upload/projects` | multipart: `file` (Excel), optional `imagesZip`; synchronous | `MANAGE_PROJECTS` |
| POST | `/api/v1/excel-upload/projects/async` | multipart: `file`, optional `imagesZip`; returns a job with `jobId` | `MANAGE_PROJECTS` |
| GET | `/api/v1/excel-upload/projects/jobs/{jobId}` | Progress of the async admin import | `MANAGE_PROJECTS` |
| POST | `/api/v1/excel-upload/city-zone-locality` | multipart: `file`, optional `defaultProjectTypeId` | `MANAGE_OPTIONS` |
| POST | `/api/v1/excel-upload/nearby-benefits` | multipart: `file`, optional `replaceExisting` (default `false`) | `MANAGE_NEARBY_BENEFITS` |
| GET | `/api/v1/projects/admin-export` | Project data for Excel export | `MANAGE_PROJECTS` |

The admin panel's bulk upload screen splits the Excel rows and images into small batches in the browser and sends each batch to `/api/v1/excel-upload/projects/async`.

### Workbook format (gateway)

- The first sheet is read. Row 1 holds the headers; one property per row from row 2; at most 500 rows.
- Headers are matched ignoring case and whitespace. Column order does not matter.
- Required on every row: `BUILDER NAME`, `PROJECT NAME`, `PROPERTY TYPE NAME`, `PROJECT STATUS NAME`, `CITY NAME`, `STATE NAME`, `COUNTRY NAME`.
- Other headers: `ID`, `PROJECT CONFIGURATION`, `PROJECT LOCALITY`, `RERA NO`, `RERA WEBSITE`, `IVR NO`, `PROJECT PRICE`, `META TITLE`, `META DESCRIPTION`, `META KEYWORD`, `AMENITY DESCRIPTION`, `LOCATION DESCRIPTION`, `FLOOR PLAN DESCRIPTION`, `BUILDER DESCRIPTION`, `PROJECT Amenities`, `LOCATION ADVANTAGE`, `PROJECT WALKTHROUGH DESCRIPTION`, `Question 1`–`Question 4`, `Answer 1`–`Answer 4`. Optional extra: `PROJECT ABOUT SHORT DESCRIPTION`.
- City, state, country, property type, project status and every amenity must already exist in master data, or the row is blocked (`UNKNOWN_CITY`, `UNKNOWN_AMENITY` and similar).
- An unknown builder is created as a new builder (warning `NEW_BUILDER`); an existing builder is never modified.
- `ID` is a reference only. It is returned as `sourceReference` and never used to find or update a project.

### Validate response

`200` returns a validation report. A `200` does not mean the data is valid; read `valid`.

| Field | Meaning |
| --- | --- |
| `valid` | `true` only with no ERRORs, no duplicate rows and at least one row |
| `totalRows`, `importableRows`, `blockedRows`, `duplicateRows` | Row counts |
| `errorCount`, `warningCount` | Issue totals |
| `workbook` | Sheet, header and column mapping details, including `missingRequiredHeaders[]` and `unknownHeaders[]` |
| `zip` | Present when a ZIP was sent: `entries`, `images`, `extractedBytes`, `issues[]` |
| `rows[]` | Per row: `excelRow`, `projectName`, `predictedSlug`, `status`, `existingProjectId`, `duplicateReasons[]`, `images[]`, `errors[]`, `warnings[]`, `unappliedFields{}` |

Upload errors: `400` (`MISSING_PARAMETER`, `EXCEL_REQUIRED`, `EXCEL_EXTENSION`, `ZIP_EXTENSION`, `ZIP_INVALID`), `413 PAYLOAD_TOO_LARGE` (over 10 MB), `415 UNSUPPORTED_MEDIA_TYPE` (body is not multipart), `429 RATE_LIMITED`.

### Example

```bash
curl -s -X POST "$BASE_URL/api/property-automation/properties/validate" \
  -H "X-Property-Automation-Gateway-Key: $GATEWAY_KEY" \
  -H "Authorization: Bearer $BACKEND_JWT" \
  -F "excelFile=@properties.xlsx" \
  -F "imagesZip=@properties_images.zip"
```

## Duplicacy check APIs

There is no standalone duplicate-check endpoint. The check runs inside `POST /api/property-automation/properties/validate` (read-only) and again inside `POST /api/property-automation/properties/import`. To check for duplicates without writing anything, call validate, or call import with `dryRun=true`.

| Check | Matched on | Result |
| --- | --- | --- |
| Existing project | Slug of PROJECT NAME | Row status `DUPLICATE_REVIEW_REQUIRED`, never written |
| Existing project | `RERA NO` | Row status `DUPLICATE_REVIEW_REQUIRED`, never written |
| Existing project | Project name + builder + city | Row status `DUPLICATE_REVIEW_REQUIRED`, never written |
| Earlier automation import | Project already claimed by a previous import job | Row status `DUPLICATE_REVIEW_REQUIRED` |
| Inside the workbook | Same project name, RERA NO, or name + builder + city as an earlier row | Error `DUPLICATE_IN_WORKBOOK`, row blocked |
| Whole batch | Same files or same `idempotencyKey` already submitted | `409 DUPLICATE_BATCH` with the existing `jobId` |
| Image ZIP | Same type token twice for one project | Error `IMAGE_DUPLICATE_TYPE` |
| Image ZIP | Same file name twice in the ZIP | Error `ZIP_DUPLICATE_FILE_NAME` |

Warnings that do not block: `DUPLICATE_AMENITY` (amenity listed twice) and `DUPLICATE_TEXT_ACROSS_ROWS` (same text in several rows). When `RERA NO` is blank, detection relies on slug and name + builder + city only.

### Where the result appears

| Response | Fields |
| --- | --- |
| Validate report | `duplicateRows` (count); per row `status`, `existingProjectId`, `duplicateReasons[]` |
| Job status | `duplicateProperties` (count) |
| Job results | Per row `importStatus: "DUPLICATE_REVIEW_REQUIRED"` and `existingProjectId` |

Without `allowPartial=true`, one duplicate row refuses the whole import with `422 VALIDATION_FAILED`. Existing projects are never updated through the gateway.

### Admin Excel upload behaves differently

`/api/v1/excel-upload/projects` and `/projects/async` match a row to an existing project by slug and update that project instead of rejecting the row. Images that already exist for the project are skipped.

## Source files

| API | File |
| --- | --- |
| Gateway routes | `my-property-fact/src/app/api/property-automation/**/route.js` |
| Gateway auth, rate limits, forwarding | `my-property-fact/src/lib/propertyAutomation/gateway.js` |
| Upload slots | `my-property-fact/src/lib/propertyAutomation/uploadStore.js` |
| MCP tools | `my-property-fact/src/lib/propertyAutomation/mcpServer.js` |
| ChatGPT Actions adapter | `my-property-fact/src/lib/propertyAutomation/gptActions.js` |
| Image specs and ZIP checks | `my-property-fact/src/lib/propertyAutomation/imageStudio.js` |
| Backend validate, import, jobs, template, publish | `mpf-backend/.../integration/claude/controller/ClaudeIntegrationController.java` |
| Duplicate rules | `mpf-backend/.../integration/claude/validator/ClaudeBatchValidator.java` |
| Admin Excel upload | `mpf-backend/.../controllers/ExcelUploadController.java`, `services/ProjectExcelUploadService.java` |
| Admin project, banner, gallery | `ProjectController.java`, `ProjectBannerController.java`, `ProjectGalleryController.java` |
| User listings | `PropertyListingController.java`, `UserPropertyController.java` |
| Admin bulk upload screen | `my-property-fact/src/app/(adminside)/admin/dashboard/manage-projects/bulkProjectImport.js` |

Full request and response examples for the five gateway routes are in `my-property-fact/CLAUDE_PROPERTY_AUTOMATION_API_REFERENCE.md` (verified against the code on 23 November 2026). The upload slot route, the MCP and ChatGPT routes and the publish endpoint were added after that file and are documented here from the current code.

Not verified in this document: the column layout of the admin Excel importer, and the JSON fields of `addUpdateProjectDto` and the `property` part of user listings.
