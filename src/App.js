import CitySearch from './components/CitySearch';
import EventList from './components/EventList';
import NumberOfEvents from './components/NumberOfEvents';
import CityEventsChart from './components/CityEventsChart';
import EventGenresChart from './components/EventGenresChart';
import { useState, useEffect } from 'react';
import Welcome from './components/Welcome';
import { getEvents, extractLocations } from './api';
import demoData from './demo-data';
import { ErrorAlert, InfoAlert, WarningAlert } from './components/Alert';

import './App.css';

// null = welcome screen, "demo" = sample data, "live" = Google Calendar
const getInitialMode = () => {
  if (window.location.href.startsWith('http://localhost')) return "demo";
  // Google sends the user back with a "code" parameter after the login
  return new URLSearchParams(window.location.search).has("code") ? "live" : null;
};

const App = () => {
  const [mode, setMode] = useState(getInitialMode);
  const [liveError, setLiveError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [currentNOE, setCurrentNOE] = useState(32);
  const [allLocations, setAllLocations] = useState([]);
  const [currentCity, setCurrentCity] = useState("See all cities");
  const [infoAlert, setInfoAlert] = useState("");
  const [errorAlert, setErrorAlert] = useState("");
  const [warningAlert, setWarningAlert] = useState("");  

  // back to the welcome screen, with the filters reset
  const showWelcome = () => {
    setMode(null);
    setLiveError(false);
    setEvents([]);
    setAllLocations([]);
    setCurrentCity("See all cities");
    setCurrentNOE(32);
    setInfoAlert("");
    setErrorAlert("");
  }


  useEffect(() => {
    if (navigator.onLine) {
      setWarningAlert("");      
    } else {
      setWarningAlert("You are currently offline. Some features may not be available")
    }
    let current = true; // ignore a slow response if the user has moved on

    const fetchData = async () => {
      let allEvents = demoData;
      if (mode === "live") {
        setIsLoading(true);
        try {
          allEvents = await getEvents(); // getEvents() is the function from api.js
        } catch (error) {
          if (!current) return;
          console.error("Live events could not be loaded:", error);
          setIsLoading(false);
          setLiveError(true);
          setMode("demo"); // show the sample data instead of an empty page
          return;
        }
        if (!allEvents || !current) return; // the browser is being redirected to the Google login
        setIsLoading(false);
      }
      const filteredEvents = currentCity === "See all cities" ?
        allEvents :
        allEvents.filter(event => event.location === currentCity)
      setEvents(filteredEvents.slice(0, currentNOE));
      setAllLocations(extractLocations(allEvents));
    }

    if (mode) fetchData();
    return () => { current = false; };
  }, [mode, currentCity, currentNOE]); // fetchData() is called whenever there’s a change in the mode, currentCity, currentNOE state
  
  
  if (!mode) {
    return (
      <div className="App">
        <h1 className='main-title'><span>Meet</span> App </h1>
        <Welcome onDemo={() => setMode("demo")} onSignIn={() => setMode("live")} />
      </div>
    );
  }

  return (  
    <div className="App">
      <h1 className='main-title'><span>Meet</span> App </h1>
      <div className="alerts-container">
        {infoAlert.length ? <InfoAlert text={infoAlert} /> : null}
        {errorAlert.length ? <ErrorAlert text={errorAlert} /> : null}
        {warningAlert.length ? <WarningAlert text={warningAlert} /> : null}
      </div>      
      <p className="data-notice" role="status">
        {liveError ? "Live events could not be loaded, so you are seeing demo data. " : null}
        {mode === "demo" && !liveError ? "You are viewing demo data. " : null}
        {mode === "live" && isLoading ? "Loading live events… " : null}
        {mode === "live" && !isLoading && allLocations.length === 0 ? "There are no upcoming events in the calendar. " : null}
        {mode === "live" && !isLoading && allLocations.length > 0 ? "You are viewing live events from Google Calendar. " : null}
        <button className="link-btn" onClick={showWelcome}>About this app</button>
      </p>
      <CitySearch 
        allLocations={allLocations} 
        setCurrentCity={setCurrentCity}
        setInfoAlert={setInfoAlert} />  {/* passing a new state "allLocations", setInfoAlert to the CitySearch component */}      
      <NumberOfEvents 
        setCurrentNOE={setCurrentNOE}
        setErrorAlert={setErrorAlert} 
      />      
      <div className='charts-container'>
        <EventGenresChart events={events}></EventGenresChart>
        <CityEventsChart allLocations={allLocations} events={events} />  
      </div>
      <p>
        *The pie chart visualizes the different event topics and their popularity.        
      </p>
      <p>
        The scatterplot displays data about the number of events in each location
      </p>
      <br/>
      <EventList events={events} />
    </div>
  );
}

export default App;
