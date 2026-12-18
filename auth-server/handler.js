'use strict';

// Three small AWS Lambda functions (Node.js 24). They use only built-in features,
// so there is nothing to install: fetch talks directly to the Google APIs.
const { CLIENT_ID, CLIENT_SECRET, CALENDAR_ID } = process.env;
const SCOPE = 'https://www.googleapis.com/auth/calendar.events.public.readonly';
const REDIRECT_URI = 'https://nastja4.github.io/meet/';

const respond = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': 'https://nastja4.github.io',
  },
  body: JSON.stringify(body),
});

// Details go only to the AWS logs. Never send an error from Google to the browser:
// it can contain the request, including the client secret.
const fail = (message, details) => {
  console.error(message, details);
  return respond(500, { error: message });
};


// Returns the address of the Google login page
module.exports.getAuthURL = async () => {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: SCOPE,
  });
  return respond(200, { authUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params}` });
};


// Exchanges the code from the Google login for an access token
module.exports.getAccessToken = async (event) => {
  try {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        code: decodeURIComponent(event.pathParameters.code),
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: 'authorization_code',
      }),
    });
    const result = await response.json();
    if (!response.ok) return fail('Login failed', result.error);
    return respond(200, { access_token: result.access_token });
  } catch (error) {
    return fail('Login failed', error.message);
  }
};


// Loads the upcoming events from the public calendar
module.exports.getCalendarEvents = async (event) => {
  try {
    const accessToken = decodeURIComponent(event.pathParameters.access_token);
    const params = new URLSearchParams({
      timeMin: new Date().toISOString(),
      singleEvents: 'true',
      orderBy: 'startTime',
    });
    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events?${params}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const result = await response.json();
    if (!response.ok) return fail('Events could not be loaded', result.error?.message);

    // Only the fields the app needs. This leaves out the email address of the event creator.
    const events = result.items.map(({ id, summary, location, description, status, start, end }) => (
      { id, summary, location, description, status, start, end }
    ));
    return respond(200, { events });
  } catch (error) {
    return fail('Events could not be loaded', error.message);
  }
};
