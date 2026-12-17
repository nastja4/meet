import demoData from "./demo-data";

/* 
 * @param {*} events:
 * The following function should be in the “api.js” file.
 * This function takes an events array, then uses map to create a new array with only locations.
 * It will also remove all duplicates by creating another new array using the spread operator and spreading a Set.
 * The Set will remove all duplicates from the array.
 */
export const extractLocations = (events) => {
  const extractedLocations = events.map((event) => event.location);  
  // This spread operator ([...]) is used to convert the Set back into an array
  // The result is an array that contains all the unique elements from the original extractedLocations array, and any duplicates are removed
  const locations = [...new Set(extractedLocations)]; 
  return locations;
};


// Encodes the received code using encodeURIComponent and sends a request to get an access token. If an access token is received, it's stored in localStorage.
const getToken = async (code) => {
  const encodeCode = encodeURIComponent(code);
  const response = await fetch(
    'https://mrojxaeew5.execute-api.eu-central-1.amazonaws.com/dev/api/token' + '/' + encodeCode
  );
  const { access_token } = await response.json();
  access_token && localStorage.setItem("access_token", access_token);

  return access_token;
};


//  checks the validity of the access token by querying Google's OAuth2 token info endpoint. It returns the result
const checkToken = async (accessToken) => {
  const response = await fetch(
    `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${accessToken}`
  );
  const result = await response.json();
  return result;
};


//  removes the code from the URL once you’re finished with it
const removeQuery = () => {
  let newurl;
  if (window.history.pushState && window.location.pathname) {
    newurl =
      window.location.protocol +
      "//" +
      window.location.host +
      window.location.pathname;
    window.history.pushState("", "", newurl);
  } else {
    newurl = window.location.protocol + "//" + window.location.host;
    window.history.pushState("", "", newurl);
  }
};


/* 
This function attempts to retrieve an access token from localStorage. 
If it's not found or the token check has an error, it removes the token from localStorage 
and checks for a code query parameter in the URL. If the code is not found, 
it fetches an authorization URL and redirects the user to it. Otherwise, it calls 
the getToken function with the received code. 
*/
export const getAccessToken = async () => {  
  const accessToken = localStorage.getItem('access_token');  
  const tokenCheck = accessToken && (await checkToken(accessToken));

  if (!accessToken || tokenCheck.error) {
    await localStorage.removeItem("access_token");
    const searchParams = new URLSearchParams(window.location.search);
    const code = await searchParams.get("code");
    if (!code) {
      const response = await fetch(
        "https://mrojxaeew5.execute-api.eu-central-1.amazonaws.com/dev/api/get-auth-url"
      );
      const result = await response.json();
      const { authUrl } = result;
      window.location.href = authUrl;
      return null; // the browser is leaving the page
    }
    // removes the code from the URL first: it works only once, so a reload must not send it again
    removeQuery();
    const newToken = await getToken(code);
    if (!newToken) throw new Error("No access token received");
    return newToken;
  }
  return accessToken;
};


/*
 If the app is running on localhost, it returns demo data. Otherwise, it attempts to get an access token, removes the code from the URL, and then fetches events using the obtained access token.
 */
export const getEvents = async () => {
  if (window.location.href.startsWith('http://localhost')) {
    return demoData;
  }  

  if (!navigator.onLine) {
    const events = localStorage.getItem("lastEvents");
    return events?JSON.parse(events):[];
  }

  const token = await getAccessToken();

  if (token) {
    const url =  "https://mrojxaeew5.execute-api.eu-central-1.amazonaws.com/dev/api/get-events" + "/" + token;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error(`get-events failed with status ${response.status}`);
    const result = await response.json();
    if (result && result.events) {
      localStorage.setItem("lastEvents", JSON.stringify(result.events));
      return result.events;
    }
    throw new Error("No events in the response");
  }
  return null;
};
