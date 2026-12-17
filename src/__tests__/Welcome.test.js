import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { getEvents } from '../api';

jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  getEvents: jest.fn(),
}));

describe('<Welcome /> screen', () => {
  let container;
  beforeEach(async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    container = render(<App />).container;
    await userEvent.click(screen.getByText('About this app'));
  });
  afterEach(() => console.error.mockRestore());

  test('explains the app and offers both options', () => {
    expect(screen.getByText('View the demo')).toBeInTheDocument();
    expect(screen.getByText('Sign in with Google')).toBeInTheDocument();
    expect(container.querySelector('#event-list')).toBeNull();
  });

  test('the demo shows sample events without calling the API', async () => {
    getEvents.mockClear();
    await userEvent.click(screen.getByText('View the demo'));
    expect(container.querySelectorAll('.event')).toHaveLength(32);
    expect(getEvents).not.toHaveBeenCalled();
  });

  test('falls back to demo data when live events fail', async () => {
    getEvents.mockRejectedValue(new Error('500'));
    await userEvent.click(screen.getByText('Sign in with Google'));
    await waitFor(() => expect(container.querySelectorAll('.event')).toHaveLength(32));
    expect(screen.getByText(/Live events could not be loaded/)).toBeInTheDocument();
  });

  test('shows live events when they load', async () => {
    const { default: mockData } = jest.requireActual('../mock-data');
    getEvents.mockResolvedValue(mockData.slice(0, 3));
    await userEvent.click(screen.getByText('Sign in with Google'));
    await waitFor(() => expect(container.querySelectorAll('.event')).toHaveLength(3));
    expect(screen.getByText(/You are viewing live events/)).toBeInTheDocument();
  });
});
