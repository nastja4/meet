// Sample events for the demo. They are invented, not real meetups.
// Each row: title, location, days from today, start hour (UTC)
const rows = [
  ["React for Beginners", "Tokyo, Japan", 2, 9],
  ["JavaScript Basics", "Mumbai, Maharashtra, India", 3, 12],
  ["Angular Meetup", "London, UK", 4, 18],
  ["jQuery Workshop", "Nairobi, Kenya", 5, 15],
  ["React Hooks Evening", "Santiago, Santiago Metropolitan Region, Chile", 6, 21],
  ["Angular Forms in Practice", "California, USA", 8, 19],
  ["JavaScript Testing Night", "Bangkok, Thailand", 9, 11],
  ["React Meetup", "Berlin, Germany", 10, 17],
  ["Angular for Beginners", "Cape Town, South Africa", 11, 16],
  ["jQuery Plugins", "New York, NY, USA", 12, 22],
  ["Node API Workshop", "Amsterdam, Netherlands", 13, 17],
  ["React State Management", "Dubai - United Arab Emirates", 15, 14],
  ["Angular Routing", "Toronto, ON, Canada", 16, 22],
  ["JavaScript Async Patterns", "Sydney NSW, Australia", 17, 8],
  ["jQuery Basics", "Moscow, Russia", 18, 15],
  ["Angular Testing", "Tokyo, Japan", 20, 9],
  ["React Performance", "Mumbai, Maharashtra, India", 22, 12],
  ["JavaScript Study Group", "London, UK", 23, 18],
  ["Angular Components", "Nairobi, Kenya", 24, 15],
  ["jQuery Animations", "Santiago, Santiago Metropolitan Region, Chile", 25, 21],
  ["React Native Intro", "California, USA", 27, 19],
  ["Angular Signals", "Bangkok, Thailand", 29, 11],
  ["JavaScript Modules", "Berlin, Germany", 30, 17],
  ["React Testing Workshop", "Cape Town, South Africa", 32, 16],
  ["Node Streams Explained", "New York, NY, USA", 34, 22],
  ["jQuery Events", "Amsterdam, Netherlands", 36, 17],
  ["JavaScript Code Review", "Dubai - United Arab Emirates", 38, 14],
  ["Angular and TypeScript", "Mumbai, Maharashtra, India", 40, 12],
  ["React Community Evening", "London, UK", 43, 18],
  ["JavaScript Data Structures", "Santiago, Santiago Metropolitan Region, Chile", 45, 21],
  ["Node for Beginners", "Berlin, Germany", 47, 17],
  ["jQuery to Modern Code", "Cape Town, South Africa", 50, 16],
];

// One description per topic. The topic is found in the event title.
const descriptions = {
  React: "Build user interfaces from small, reusable components. We write a little app together and look at state, props and hooks. Basic JavaScript knowledge is enough to join.",
  JavaScript: "Practise the language behind every modern website. We solve short exercises in pairs and discuss the solutions as a group. Beginners are welcome.",
  Node: "Use JavaScript on the server. We build a small API step by step and test it together. Please bring a laptop with Node.js installed.",
  jQuery: "Many existing websites still use jQuery. We learn how to read and extend such code, and when plain JavaScript is the better choice.",
  Angular: "Get to know the structure of an Angular app: components, services and routing. We work with TypeScript and share tips from real projects.",
};

const getDescription = (summary) => {
  const topic = Object.keys(descriptions).find((name) => summary.includes(name));
  return `${descriptions[topic]} (Sample event for the demo, not a real meetup.)`;
};

// The dates are counted from today, so the demo events are always upcoming
const getDate = (days, hour) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString();
};

const demoData = rows.map(([summary, location, days, hour], index) => ({
  id: `demo-${index + 1}`,
  summary,
  location,
  status: "confirmed",
  description: getDescription(summary),
  start: { dateTime: getDate(days, hour) },
  end: { dateTime: getDate(days, hour + 1) },
}));

export default demoData;
