'use strict';

// Run with: npm test (uses the test runner built into Node.js)
const { test, beforeEach, mock } = require('node:test');
const assert = require('node:assert');

process.env.CLIENT_ID = 'test-id';
process.env.CLIENT_SECRET = 'test-secret';
process.env.CALENDAR_ID = 'test@group.calendar.google.com';
const { getAuthURL, getAccessToken, getCalendarEvents } = require('./handler');

const mockGoogle = (status, body) => {
  global.fetch = mock.fn(async () => Response.json(body, { status }));
};

beforeEach(() => mock.method(console, 'error', () => {}));

test('getAuthURL returns the Google login page', async () => {
  const { statusCode, body } = await getAuthURL();
  const url = new URL(JSON.parse(body).authUrl);
  assert.equal(statusCode, 200);
  assert.equal(url.searchParams.get('client_id'), 'test-id');
  assert.equal(url.searchParams.get('redirect_uri'), 'https://nastja4.github.io/meet/');
});

test('getAccessToken returns only the access token', async () => {
  mockGoogle(200, { access_token: 'token', refresh_token: 'refresh' });
  const { body } = await getAccessToken({ pathParameters: { code: '4%2Fabc' } });
  assert.deepEqual(JSON.parse(body), { access_token: 'token' });
  assert.equal(global.fetch.mock.calls[0].arguments[1].body.get('code'), '4/abc');
});

test('a failed login never exposes the client secret', async () => {
  mockGoogle(400, { error: 'invalid_grant' });
  const response = await getAccessToken({ pathParameters: { code: 'wrong' } });
  assert.equal(response.statusCode, 500);
  assert.ok(!JSON.stringify(response).includes('test-secret'));
  assert.ok(response.headers['Access-Control-Allow-Origin']);
});

test('a network error never exposes the client secret', async () => {
  global.fetch = async () => { throw new Error('network down'); };
  const response = await getAccessToken({ pathParameters: { code: 'abc' } });
  assert.equal(response.statusCode, 500);
  assert.ok(!JSON.stringify(response).includes('test-secret'));
});

test('getCalendarEvents returns events without the creator email', async () => {
  mockGoogle(200, { items: [{ id: '1', summary: 'React Meetup', creator: { email: 'me@example.com' } }] });
  const { statusCode, body } = await getCalendarEvents({ pathParameters: { access_token: 'token' } });
  assert.equal(statusCode, 200);
  assert.deepEqual(JSON.parse(body), { events: [{ id: '1', summary: 'React Meetup' }] });
});

test('getCalendarEvents hides the access token when Google refuses', async () => {
  mockGoogle(404, { error: { message: 'Not Found' } });
  const response = await getCalendarEvents({ pathParameters: { access_token: 'my-token' } });
  assert.equal(response.statusCode, 500);
  assert.ok(!JSON.stringify(response).includes('my-token'));
});
