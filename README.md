# Meet App

Meet App shows upcoming web developer events from a Google Calendar. You can filter them by city, open the details and explore charts by topic and location. It is a progressive web app (PWA) built with React, with a small serverless backend on AWS Lambda.

**[Open the live app](https://nastja4.github.io/meet/)** (the demo needs no login)

| Start page | Demo without login |
|---|---|
| ![Start page with the buttons "View the demo" and "Sign in with Google"](docs/start-page.jpg) | ![Demo with a ring chart of event topics and a chart of events per city](docs/demo.jpg) |

| Live events after the Google login | Event details |
|---|---|
| ![Live events from Google Calendar with 32 events, five topics and 16 cities](docs/live-events.jpg) | ![Event list with the details of one event open](docs/event-details.jpg) |

## Two ways to use the app

- **View the demo:** shows sample events (`src/demo-data.js`). No login needed.
- **Sign in with Google:** loads live events from a public Google Calendar. If they are unavailable, the app shows a message and the demo data instead.

All events, including those in the live calendar, are samples and not real meetups.

## Features

- Filter events by city, with suggestions while you type
- Show and hide event details
- Choose how many events are displayed
- Charts for event topics and events per city
- Works offline with the last loaded live events
- Can be installed on desktop and mobile

## How it works

```
React app (GitHub Pages)
   │  1. asks for the login page      →  getAuthURL
   │  2. user signs in at Google
   │  3. sends the login code         →  getAccessToken     →  Google OAuth2
   │  4. loads the events             →  getCalendarEvents  →  Google Calendar API
   ▼
Event list and charts
```

The three functions on the right run on AWS Lambda (`auth-server/handler.js`). They keep the Google client secret on the server, so it never reaches the browser.

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React 18, Recharts, Workbox (service worker), Create React App |
| Backend | AWS Lambda, API Gateway, Node.js 24, Serverless Framework |
| APIs | Google Calendar API, Google OAuth2 |
| Tests | Jest, React Testing Library, Cucumber (jest-cucumber), Puppeteer, Node.js test runner |
| Hosting | GitHub Pages |
| Monitoring | Atatus |

## Run it locally

```bash
git clone https://github.com/nastja4/meet.git
cd meet
npm install
npm start
```

The app opens at `http://localhost:3000/meet`. On localhost it always uses the demo data, so you need no Google or AWS account.

## Tests

The project was built test-first (TDD). The scenarios are written in Gherkin in `src/features`.

```bash
# Unit, integration and acceptance tests
npm test -- --testPathIgnorePatterns EndToEnd

# End-to-end tests: start the app with "npm start" first, then use a second terminal
npm test -- EndToEnd

# Backend tests (Node.js 24)
cd auth-server
npm test
```

<details>
<summary>User stories</summary>

- As a user, I would like to filter events by city, so that I can see the events that take place there.
- As a user, I would like to show and hide event details, so that I can see more or less information.
- As a user, I would like to choose the number of events, so that I can see more or fewer events at once.
- As a user, I would like to use the app offline, so that I can see the events I viewed last time.
- As a user, I would like to add the app to my home screen, so that I can open it faster.
- As a user, I would like to see charts, so that I know which topics and cities have events.

</details>

## Deployment

**Frontend:** `npm run deploy` builds the app and publishes it to the `gh-pages` branch.

**Backend:** the functions need three environment variables: `CLIENT_ID`, `CLIENT_SECRET` and `CALENDAR_ID`. For the Serverless Framework, put them in `auth-server/config.json`. This file is in `.gitignore` and must never be committed.

## What I would improve next

- Move the frontend from Create React App, which is deprecated, to Vite
- Send the access token in a request header instead of the URL
- Run the tests automatically with GitHub Actions
