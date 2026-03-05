# Chaos Commander Frontend

This is the frontend application for the Chaos Commander project. It is built using React, Vite, TypeScript, and TailwindCSS.

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Install the dependencies:

```bash
npm install
```

### Available Commands

In the project directory, you can run:

#### `npm start`

Runs the app in development mode using Vite. Open [http://localhost:3000](http://localhost:3000) to view it in the browser. The page will automatically reload if you make changes.

#### `npm run build`

Compiles TypeScript and builds the app for production to the `build` folder.

#### `npm run lint`

Runs ESLint to find and report on problems in your TypeScript and TSX files.

#### `npm run format`

Runs Prettier to automatically format the code according to the rules defined in `.prettierrc`.

## API Integration

The frontend connects to the backend REST API using **Axios**. The integration is designed to be flexible across different environments.

### Environment Variables

The base URL for the API is controlled via environment variables. Create a `.env.development` or `.env.production` file in the root of the frontend project:

```env
VITE_API_BASE_URL
```

The Axios client (`src/api/axios.ts`) automatically picks up this URL, allowing transitions between local development and production deployments.

### CORS Configuration

To allow the frontend to communicate with the backend API, the backend must be configured with proper **CORS (Cross-Origin Resource Sharing)** settings.
The backend must allow the frontend's origin (e.g., `http://localhost:3000` or production domain) in its CORS configuration, which choses the allowed origins depending on the NODE_ENV env variable.

## Keycloak Authentication & RBAC

The frontend application uses **Keycloak** via the `keycloak-js` adapter to manage Single Sign-On (SSO), secure routing, and Role-Based Access Control (RBAC).

### Configuration Setup

Keycloak is initialized using environment variables to ensure compatibility across different environments

The configuration module (`src/config/keycloak.ts`) automatically injects these properties into the Keycloak client instances.

### AuthContext Provider

The application wraps the Router in an `AuthProvider` (`src/context/AuthContext.tsx`). This provider is responsible for:

1. **SSO Flow**: Intercepting the load event with `onLoad: 'check-sso'` and verifying user authentication seamlessly without forcing immediate logins unless protected pages are accessed.
2. **Access Token Management**: Setting up `keycloak.onTokenExpired` to automatically and silently renew tokens 30 seconds before expiration via the Refresh Token.
3. **Session State**: Exposing global functions (`login`, `logout`), the raw token, and role validation to child components.

### Role-Based Access Control (RBAC)

The UI dynamically adapts to the JWT user claims provided by Keycloak (`keycloak.realmAccess.roles`).

- The `AuthContext` provides a generic `hasRole([allowedRoles...])` validation function.
- UI elements (like executing a `POST /experiments` or `DELETE /agents`) map their permissions via the `requiredRoles` constant in `src/pages/MockPage/constants.ts` (e.g. `['viewer', 'attacker', 'admin']`).
- If a user possesses fewer privileges than required for an endpoint, action buttons will render as disabled (cursor-not-allowed) accompanied by a lock icon, preventing unprivileged actions locally.

## Global State Architecture

The application uses **React Context API** for global state management to handle two primary layers of data independently, keeping performance overhead low and code readability high.

### 1. Security & Identity (`AuthContext.tsx`)

This context strictly manages the OpenID Connect (OIDC) lifecycle through Keycloak. It is evaluated at the highest level of the component tree.

- Checks SSO automatically.
- Stores the raw token to be injected into `apiClient.ts` Axios interceptors.
- Automatically refreshes tokens in the background 30 seconds before expiration.
- Exposes user capabilities like `hasRole()`.

### 2. Application Data & Caching (`DataContext.tsx`)

This context layer handles frontend data, specifically the real-time Dashboard aggregations (`DashboardStats`).

- Uses the Singleton pattern to fetch API payloads.
- Implements frontend **caching**: `fetchDashboardStats()` will instantly return the memorized state if data is already loaded, eliminating unnecessary network loading screens between tab routing (e.g. going from `/mock-page` back to the `/` Dashboard). Optionally supports a `forceRefresh` flag for hard reloads.

Both Contexts are wrapped around the `<RouterProvider>` inside `src/index.tsx`, ensuring deeply nested routes (like `Dashboard.tsx`) have instantaneous, unprop-drilled access to caching and identities via their respective hooks (`useAuth` and `useData`).

### 3. Route Protection & UI Integration (`ProtectedRoute.tsx`)

### Experiments Data Table

The application features a modular, responsive `<DataTable />` designed specifically for navigating the history of attacks.

- **Pagination:** Allows configuring page sizes and provides smooth next/previous navigation.
- **Dynamic Filtering:** Includes a combination of text search (e.g., target container names) and dropdown selectors (e.g., `RUNNING` or `COMPLETED` statuses) that instantly update the view.
- **Column-Based Sorting:** Users can click on specific headers to toggle ascending and descending data ordering based on key properties like initialization times.
- **Responsive Design:** Ensures that data tracking and attack management remain fluid and accessible across both desktop monitors and smaller mobile viewports.

## Testing

This section outlines how to test the frontend application, including both manual and automated processes.

### Automated Tests Setup

The project implements a testing pipeline covering UI components, API clients, and Authentication flows using two tools:

- **Unit and Component Tests:** Fueled by **Vitest**, `jsdom`, and `@testing-library/react`.
- **End-to-End (E2E) Browser Tests:** Fueled by **Cypress**.

#### Executing Unit Tests

To run all unit tests, execute:

```bash
npm run test
```

To run all unit tests and generate a V8 coverage report:

```bash
npm run test:coverage
```

#### Executing E2E Tests

To run End-to-End system integrations or visualize Cypress browser testing flow:

```bash
npm run cypress:open
npm run e2e
```

### Testing Frontend Data Tables (Manual Execution)

The generic `<DataTable />` component implemented in `src/components/DataTable/DataTable.tsx` powers the **Experiments** history view. It natively supports configurable limits, column sorting hooks, and external tracking for filter text/comboboxes.
