# Future API Contract Draft

These routes are provisional design contracts for Angular service planning. Backend route names, payloads, pagination, and error format must be agreed before API integration.

## Conventions
- Versioned routes: `/api/v1/...`
- JSON DTOs, not domain entities.
- Pagination/filter/sort query parameters standardized.
- Authorization checked on backend for every operation.
- Consistent validation/error response.
- Frontend mock services should mimic these shapes.

## Auth / permissions
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout` (if server-managed session/token revocation)
- `GET /api/v1/auth/me`
- `GET /api/v1/auth/permissions` (or permissions included in login/me response)

Example permission response:
```json
{
  "userId": "sample-user",
  "displayName": "Coordinator Name",
  "roles": ["Coordinator"],
  "permissions": ["Dashboard.View", "MemberAssignment.Create"]
}
```

## Trips
- `GET /api/v1/trips?search=&year=&status=&page=&pageSize=&sort=`
- `GET /api/v1/trips/{id}`
- `POST /api/v1/trips`
- `PUT /api/v1/trips/{id}`
- `POST /api/v1/trips/{id}/open`
- `POST /api/v1/trips/{id}/close`
- `DELETE /api/v1/trips/{id}` (only if deletion approved)

## Trip departments
- `GET /api/v1/trips/{tripId}/departments`
- `POST /api/v1/trips/{tripId}/departments`
- `PUT /api/v1/trip-departments/{id}`
- `DELETE /api/v1/trip-departments/{id}` (policy TBD)
- `PUT /api/v1/trip-departments/{id}/coordinator`

## Search
- `GET /api/v1/trips/search?query=`
- `GET /api/v1/users/search?query=&eligibleForCoordinator=`
- `GET /api/v1/departments/search?query=`
- `GET /api/v1/coordinators/{userId}/trip-departments`

## Member assignments
- `GET /api/v1/trip-departments/{tripDepartmentId}/assignments`
- `GET /api/v1/member-assignments/{id}`
- `POST /api/v1/member-assignments`
- `PUT /api/v1/member-assignments/{id}`
- `DELETE /api/v1/member-assignments/{id}` (withdraw/delete policy TBD)

Example create DTO (draft):
```json
{
  "tripDepartmentId": "sample-id",
  "memberUserId": "sample-member-id",
  "companions": [
    {
      "fullName": "Companion Name",
      "relationship": "Spouse"
    }
  ],
  "document": {
    "fileName": "registration.pdf",
    "contentType": "application/pdf"
  }
}
```
Actual upload strategy may use multipart upload, a separate upload endpoint, or signed storage URL. Decide before integration.

## Companions
- `GET /api/v1/member-assignments/{assignmentId}/companions`
- `POST /api/v1/member-assignments/{assignmentId}/companions`
- `PUT /api/v1/companions/{id}`
- `DELETE /api/v1/companions/{id}`

## Documents
- `POST /api/v1/member-assignments/{assignmentId}/documents`
- `GET /api/v1/assignment-documents/{id}/download`
- `DELETE /api/v1/assignment-documents/{id}`

## Trip details/dashboard
- `GET /api/v1/dashboard/statistics`
- `GET /api/v1/trips/{id}/summary`
- `GET /api/v1/trips/{id}/departments`
- `GET /api/v1/trips/{id}/progress`

## Reports
- `GET /api/v1/reports/trips/{tripId}/summary`
- `GET /api/v1/reports/trips/{tripId}/departments`
- `GET /api/v1/reports/trips/{tripId}/members`
- `GET /api/v1/reports/trips/{tripId}/companions`
- `GET /api/v1/reports/trips/{tripId}/full`
- Export endpoints may return file responses; finalize naming/content type later.

## API integration TODO
- Confirm API route naming.
- Confirm ID type (int/Guid).
- Confirm paged response envelope.
- Confirm standard error format.
- Confirm auth method/token/session.
- Confirm document upload strategy and storage.
- Confirm permission delivery.
- Confirm filters/sorting.
