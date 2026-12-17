# Crowd Solutions

A web dashboard for monitoring site crowd activity, including footfall, occupancy, dwell time, demographics, entry and exit records, and notifications.

## Tech Stack

- Angular (standalone components and signals)
- NGXS for state management
- RxJS
- PrimeNG (UI components and charts)

## Prerequisites

- Node.js (a version supported by the project's Angular version)
- npm
- Access to the backend API and valid login credentials

## Local Setup

1. Clone the repository and open the project folder.

   ```bash
   git clone <repository-url>
   cd <project-folder>
   ```

2. Install the dependencies.

   ```bash
   npm install
   ```

3. Generate the environment files. Skip this step if `src/environments/` already exists.

   ```bash
   ng generate environments
   ```

   This creates `environment.ts` and `environment.development.ts` in `src/environments/`. Add the backend API URL to both files, keeping any other properties already present.

   ```ts
   export const environment = {
     apiUrl: '<backend-api-url>'
   };
   ```

4. Start the development server.

   ```bash
   npm start
   ```

5. Open `http://localhost:4200` in your browser and log in.

## Production Build

```bash
npm run build
```

## Data Refresh

| Screen | Refresh interval | Notes |
| --- | --- | --- |
| Notifications | Every 30 seconds | Fetches recent entry and exit activity |
| Crowd Entries | Every 30 seconds | Fetches the current page of entry records |
| Dashboard | Every 15 minutes | The API response provides hourly averages |

The notification and Crowd Entries intervals are set in `LIVE_DATA_CONFIG` (`live-data.config.ts`) through `notificationsRefreshMs` and `entriesRefreshMs`. The dashboard interval is set by `REFRESH_MS` in the dashboard component.

## Real-Time Updates (Socket.IO)

The requirement specifies Socket.IO for alert and live occupancy events. This is **not currently implemented**, because a working Socket.IO endpoint was not available: connection attempts with the provided URL were closed before updates could be received.

As an interim solution, the application polls the REST API using the RxJS `timer` operator, at the intervals listed above. As a result, updates may be delayed by up to one refresh interval.

Once a working endpoint and the event payload details are available, polling can be replaced with Socket.IO event listeners.
