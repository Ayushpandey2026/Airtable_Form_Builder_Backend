# Airtable Forms Backend

## Requirements
- Node 18+
- MongoDB running locally or cloud
- Airtable integration (Client ID and Client Secret) OR use mock endpoints

## Setup
1. Copy `.env.example` to `.env` and fill values.
2. Install:
3. Dev:

4. Backend will run at `http://localhost:5000`.

## OAuth flow
- Register Airtable integration with redirect URI: `http://localhost:5000/auth/airtable/callback`
- From frontend click: `GET http://localhost:5000/auth/airtable` -> redirects to Airtable auth page -> after authorize, redirect back and session saved.

## Endpoints (main)
- `GET /auth/airtable` -> start oauth
- `GET /auth/airtable/callback` -> callback (sets session)
- `GET /auth/me` -> get logged in user
- `POST /auth/logout` -> logout
- `GET /airtable/bases` -> list bases (requires auth)
- `GET /airtable/bases/:baseId/tables` -> list tables
- `GET /airtable/bases/:baseId/tables/:tableId/fields` -> list fields
- `POST /forms` -> create form schema
- `GET /forms` -> list forms
- `GET /forms/:id` -> get form
- `POST /forms/:id/submit` -> submit answers (saves to Airtable + Mongo)
- `GET /forms/:id/responses` -> list responses from DB
- `POST /webhooks/airtable` -> webhook handler (Airtable -> backend)

## Notes
- For dev without Airtable credentials, use `/mock/...` endpoints to test frontend.
- In production, store tokens securely, use HTTPS and secure cookies, implement proper CSRF state checks.
