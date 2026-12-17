import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { getEvents } from '../api';
import mockData from '../mock-data';

jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  getEvents: jest.fn(),
}));

// every event has one "Show Details" button
const countEvents = () => screen.queryAllByText('Show Details').length;

const openWelcome = async () => {
  render(<App />);
  await userEvent.click(screen.getByText('About this app'));
};

describe('<Welcome /> screen', () => {
  beforeEach(() => {
    getEvents.mockReset();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => console.error.mockRestore());

  test('explains the app and offers both options', async () => {
    await openWelcome();
    expect(screen.getByText('View the demo')).toBeInTheDocument();
    expect(screen.getByText('Sign in with Google')).toBeInTheDocument();
    expect(countEvents()).toBe(0);
  });

  test('the demo shows sample events without calling the API', async () => {
    await openWelcome();
    await userEvent.click(screen.getByText('View the demo'));
    expect(countEvents()).toBe(32);
    expect(getEvents).not.toHaveBeenCalled();
  });

  test('falls back to demo data when live events fail', async () => {
    getEvents.mockRejectedValue(new Error('500'));
    await openWelcome();
    await userEvent.click(screen.getByText('Sign in with Google'));
    expect(await screen.findByText(/Live events could not be loaded/)).toBeInTheDocument();
    expect(countEvents()).toBe(32);
  });

  test('shows live events when they load', async () => {
    getEvents.mockResolvedValue(mockData.slice(0, 3));
    await openWelcome();
    await userEvent.click(screen.getByText('Sign in with Google'));
    expect(await screen.findByText(/You are viewing live events/)).toBeInTheDocument();
    expect(countEvents()).toBe(3);
  });
});
