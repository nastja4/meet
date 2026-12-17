const Welcome = ({ onDemo, onSignIn }) => {
  return (
    <section className="welcome">
      <h2>Find upcoming web developer events</h2>
      <p>
        Meet loads events from a shared Google Calendar. You can filter them by city,
        open the details and see charts by topic and location.
      </p>
      <p>
        Live events need a Google login, because the app reads them through the
        Google Calendar API. To just look around, open the demo. It uses sample data
        and needs no login.
      </p>
      <div className="welcome-actions">
        <button className="primary-btn" onClick={onDemo}>View the demo</button>
        <button className="secondary-btn" onClick={onSignIn}>Sign in with Google</button>
      </div>
      <p className="welcome-note">
        Google will ask you for read-only access to public calendar events.
        If live events are unavailable, you will see the demo data instead.
      </p>
    </section>
  );
}

export default Welcome;
