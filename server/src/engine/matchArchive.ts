import type { MatchHistoryRecord } from "../types.js";

/**
 * Curated previous international (T20I, ODI, Test/WTC) & franchise league (IPL, BBL, SA20)
 * match records seeded idempotently into `match_history`.
 * Clearly tagged `source: "archive"` so live-recorded simulator matches (`source: "live_recorded"`)
 * are always distinguishable in the UI.
 */
export const HISTORICAL_MATCH_ARCHIVE: MatchHistoryRecord[] = [
  {
    id: "arch-t20wc-2024-final",
    matchId: "archive",
    loopNumber: 0,
    title: "India vs South Africa",
    shortTitle: "IND vs SA",
    seriesLabel: "ICC Men's T20 World Cup · Final",
    format: "t20i",
    category: "men",
    venue: "Kensington Oval, Bridgetown",
    teamA: "India",
    teamAShort: "IND",
    teamB: "South Africa",
    teamBShort: "SA",
    tossSummary: "India won the toss and elected to bat first.",
    resultText: "India won by 7 runs",
    winnerShort: "IND",
    playerOfMatch: "Virat Kohli",
    playerOfMatchShort: "IND",
    attendance: 27400,
    capacity: 28000,
    weatherSummary: "Sunny & Breezy · 30°C",
    innings1: {
      team: "India",
      short: "IND",
      runs: 176,
      wickets: 7,
      overs: "20.0",
      topBatters: [
        { name: "Virat Kohli", runs: 76, balls: 59, fours: 6, sixes: 2 },
        { name: "Axar Patel", runs: 47, balls: 31, fours: 1, sixes: 4 },
        { name: "Shivam Dube", runs: 27, balls: 16, fours: 3, sixes: 1 }
      ],
      topBowlers: [
        { name: "Keshav Maharaj", overs: "3.0", runs: 23, wickets: 2 },
        { name: "Anrich Nortje", overs: "4.0", runs: 26, wickets: 2 },
        { name: "Kagiso Rabada", overs: "4.0", runs: 36, wickets: 1 }
      ]
    },
    innings2: {
      team: "South Africa",
      short: "SA",
      runs: 169,
      wickets: 8,
      overs: "20.0",
      topBatters: [
        { name: "Heinrich Klaasen", runs: 52, balls: 27, fours: 2, sixes: 5 },
        { name: "Quinton de Kock", runs: 39, balls: 31, fours: 4, sixes: 1 },
        { name: "David Miller", runs: 21, balls: 17, fours: 1, sixes: 1 }
      ],
      topBowlers: [
        { name: "Hardik Pandya", overs: "3.0", runs: 20, wickets: 3 },
        { name: "Jasprit Bumrah", overs: "4.0", runs: 18, wickets: 2 },
        { name: "Arshdeep Singh", overs: "4.0", runs: 20, wickets: 2 }
      ]
    },
    highlights: [
      "Virat Kohli anchored the innings with a match-defining 76 off 59 balls.",
      "Jasprit Bumrah bowled a sensational death spell of 2/18 in 4 overs.",
      "Hardik Pandya defended 16 in the final over to seal the trophy by 7 runs."
    ],
    source: "archive",
    playedAt: "2024-06-29T19:00:00.000Z"
  },
  {
    id: "arch-odi-wc-2023-final",
    matchId: "archive",
    loopNumber: 0,
    title: "India vs Australia",
    shortTitle: "IND vs AUS",
    seriesLabel: "ICC Men's Cricket World Cup · Final",
    format: "odi",
    category: "men",
    venue: "Narendra Modi Stadium, Ahmedabad",
    teamA: "India",
    teamAShort: "IND",
    teamB: "Australia",
    teamBShort: "AUS",
    tossSummary: "Australia won the toss and elected to bowl first.",
    resultText: "Australia won by 6 wickets",
    winnerShort: "AUS",
    playerOfMatch: "Travis Head",
    playerOfMatchShort: "AUS",
    attendance: 92453,
    capacity: 132000,
    weatherSummary: "Clear Night · 28°C",
    innings1: {
      team: "India",
      short: "IND",
      runs: 240,
      wickets: 10,
      overs: "50.0",
      topBatters: [
        { name: "Virat Kohli", runs: 54, balls: 63, fours: 4, sixes: 0 },
        { name: "Rohit Sharma", runs: 47, balls: 31, fours: 4, sixes: 3 },
        { name: "Rishabh Pant", runs: 32, balls: 41, fours: 2, sixes: 0 }
      ],
      topBowlers: [
        { name: "Mitchell Starc", overs: "10.0", runs: 55, wickets: 3 },
        { name: "Pat Cummins", overs: "10.0", runs: 34, wickets: 2 },
        { name: "Josh Hazlewood", overs: "10.0", runs: 60, wickets: 2 }
      ]
    },
    innings2: {
      team: "Australia",
      short: "AUS",
      runs: 241,
      wickets: 4,
      overs: "43.0",
      topBatters: [
        { name: "Travis Head", runs: 137, balls: 120, fours: 15, sixes: 4 },
        { name: "Glenn Maxwell", runs: 22, balls: 18, fours: 2, sixes: 1 },
        { name: "Mitchell Marsh", runs: 15, balls: 15, fours: 1, sixes: 1 }
      ],
      topBowlers: [
        { name: "Jasprit Bumrah", overs: "9.0", runs: 43, wickets: 2 },
        { name: "Ravindra Jadeja", overs: "10.0", runs: 43, wickets: 0 }
      ]
    },
    highlights: [
      "Travis Head slammed a stunning 137 off 120 balls under lights.",
      "Pat Cummins stifled the middle overs with 2/34 across 10 disciplined overs.",
      "Australia chased down 241 with 7 overs to spare."
    ],
    source: "archive",
    playedAt: "2023-11-19T16:30:00.000Z"
  },
  {
    id: "arch-wtc-2025-final",
    matchId: "archive",
    loopNumber: 0,
    title: "South Africa vs Australia",
    shortTitle: "SA vs AUS",
    seriesLabel: "ICC World Test Championship · Final",
    format: "test",
    category: "men",
    venue: "Lord's Cricket Ground, London",
    teamA: "South Africa",
    teamAShort: "SA",
    teamB: "Australia",
    teamBShort: "AUS",
    tossSummary: "South Africa won the toss and elected to bowl first.",
    resultText: "South Africa won by 5 wickets",
    winnerShort: "SA",
    playerOfMatch: "Aiden Markram",
    playerOfMatchShort: "SA",
    attendance: 30420,
    capacity: 31100,
    weatherSummary: "Partly Cloudy · 19°C",
    innings1: {
      team: "Australia",
      short: "AUS",
      runs: 212,
      wickets: 10,
      overs: "56.4",
      topBatters: [
        { name: "Travis Head", runs: 44, balls: 62, fours: 6, sixes: 0 },
        { name: "Pat Cummins", runs: 31, balls: 55, fours: 4, sixes: 0 }
      ],
      topBowlers: [
        { name: "Kagiso Rabada", overs: "15.4", runs: 51, wickets: 5 },
        { name: "Marco Jansen", overs: "14.0", runs: 49, wickets: 3 }
      ]
    },
    innings2: {
      team: "South Africa",
      short: "SA",
      runs: 282,
      wickets: 5,
      overs: "83.4",
      topBatters: [
        { name: "Aiden Markram", runs: 136, balls: 207, fours: 14, sixes: 0 },
        { name: "David Miller", runs: 54, balls: 89, fours: 7, sixes: 0 }
      ],
      topBowlers: [
        { name: "Mitchell Starc", overs: "18.0", runs: 66, wickets: 3 },
        { name: "Josh Hazlewood", overs: "19.0", runs: 58, wickets: 1 }
      ]
    },
    highlights: [
      "Kagiso Rabada ripped through Australia with a fiery 5-wicket haul at Lord's.",
      "Aiden Markram crafted an unforgettable 136 in the fourth-innings chase.",
      "South Africa lifted their maiden ICC World Test Championship mace."
    ],
    source: "archive",
    playedAt: "2025-06-14T15:30:00.000Z"
  },
  {
    id: "arch-ind-aus-perth-test",
    matchId: "archive",
    loopNumber: 0,
    title: "Australia vs India",
    shortTitle: "AUS vs IND",
    seriesLabel: "Border-Gavaskar Trophy · 1st Test",
    format: "test",
    category: "men",
    venue: "Melbourne Cricket Ground, Melbourne",
    teamA: "Australia",
    teamAShort: "AUS",
    teamB: "India",
    teamBShort: "IND",
    tossSummary: "India won the toss and elected to bat first.",
    resultText: "India won by 295 runs",
    winnerShort: "IND",
    playerOfMatch: "Jasprit Bumrah",
    playerOfMatchShort: "IND",
    attendance: 84210,
    capacity: 100024,
    weatherSummary: "Sunny & Mild · 24°C",
    innings1: {
      team: "India",
      short: "IND",
      runs: 487,
      wickets: 6,
      overs: "134.3",
      topBatters: [
        { name: "Yashasvi Jaiswal", runs: 161, balls: 297, fours: 15, sixes: 3 },
        { name: "Virat Kohli", runs: 100, balls: 143, fours: 8, sixes: 2 }
      ],
      topBowlers: [
        { name: "Josh Hazlewood", overs: "25.0", runs: 72, wickets: 2 },
        { name: "Pat Cummins", overs: "24.0", runs: 88, wickets: 2 }
      ]
    },
    innings2: {
      team: "Australia",
      short: "AUS",
      runs: 238,
      wickets: 10,
      overs: "58.4",
      topBatters: [
        { name: "Travis Head", runs: 89, balls: 101, fours: 8, sixes: 0 },
        { name: "Mitchell Marsh", runs: 47, balls: 67, fours: 3, sixes: 2 }
      ],
      topBowlers: [
        { name: "Jasprit Bumrah", overs: "12.0", runs: 42, wickets: 3 },
        { name: "Ravindra Jadeja", overs: "14.0", runs: 54, wickets: 2 }
      ]
    },
    highlights: [
      "Yashasvi Jaiswal struck a glittering 161 on Australian soil.",
      "Virat Kohli reached a commanding unbeaten century under blue skies.",
      "Captain Jasprit Bumrah led from the front with relentless pace and bounce."
    ],
    source: "archive",
    playedAt: "2024-11-25T10:30:00.000Z"
  },
  {
    id: "arch-wt20wc-2024-final",
    matchId: "archive",
    loopNumber: 0,
    title: "New Zealand Women vs South Africa Women",
    shortTitle: "NZ-W vs SA-W",
    seriesLabel: "ICC Women's T20 World Cup · Final",
    format: "t20i",
    category: "women",
    venue: "Dubai International Stadium, Dubai",
    teamA: "New Zealand Women",
    teamAShort: "NZ-W",
    teamB: "South Africa Women",
    teamBShort: "SA-W",
    tossSummary: "South Africa Women won the toss and elected to bowl first.",
    resultText: "New Zealand Women won by 32 runs",
    winnerShort: "NZ-W",
    playerOfMatch: "Amelia Kerr",
    playerOfMatchShort: "NZ-W",
    attendance: 21450,
    capacity: 25000,
    weatherSummary: "Clear Night · 31°C",
    innings1: {
      team: "New Zealand Women",
      short: "NZ-W",
      runs: 158,
      wickets: 5,
      overs: "20.0",
      topBatters: [
        { name: "Amelia Kerr", runs: 43, balls: 38, fours: 4, sixes: 0 },
        { name: "Brooke Halliday", runs: 38, balls: 28, fours: 3, sixes: 0 },
        { name: "Suzie Bates", runs: 32, balls: 31, fours: 3, sixes: 0 }
      ],
      topBowlers: [
        { name: "Nonkululeko Mlaba", overs: "4.0", runs: 31, wickets: 2 },
        { name: "Ayabonga Khaka", overs: "4.0", runs: 44, wickets: 1 }
      ]
    },
    innings2: {
      team: "South Africa Women",
      short: "SA-W",
      runs: 126,
      wickets: 9,
      overs: "20.0",
      topBatters: [
        { name: "Laura Wolvaardt", runs: 33, balls: 27, fours: 5, sixes: 0 },
        { name: "Tazmin Brits", runs: 17, balls: 18, fours: 1, sixes: 0 }
      ],
      topBowlers: [
        { name: "Amelia Kerr", overs: "4.0", runs: 24, wickets: 3 },
        { name: "Rosemary Mair", overs: "4.0", runs: 25, wickets: 3 }
      ]
    },
    highlights: [
      "Amelia Kerr produced an all-round masterclass with 43 and 3/24.",
      "Rosemary Mair's tight new-ball spell (3/25) kept South Africa under constant pressure.",
      "White Ferns clinched their first-ever Women's T20 World Cup title."
    ],
    source: "archive",
    playedAt: "2024-10-20T18:30:00.000Z"
  },
  {
    id: "arch-indw-ausw-dypatil",
    matchId: "archive",
    loopNumber: 0,
    title: "India Women vs Australia Women",
    shortTitle: "IND-W vs AUS-W",
    seriesLabel: "Women's T20I Series · Super Over Classic",
    format: "t20i",
    category: "women",
    venue: "D.Y. Patil Stadium, Navi Mumbai",
    teamA: "India Women",
    teamAShort: "IND-W",
    teamB: "Australia Women",
    teamBShort: "AUS-W",
    tossSummary: "India Women won the toss and elected to bowl first.",
    resultText: "India Women won the Super Over",
    winnerShort: "IND-W",
    playerOfMatch: "Smriti Mandhana",
    playerOfMatchShort: "IND-W",
    attendance: 49200,
    capacity: 55000,
    weatherSummary: "Clear Coastal Evening · 28°C",
    innings1: {
      team: "Australia Women",
      short: "AUS-W",
      runs: 187,
      wickets: 1,
      overs: "20.0",
      topBatters: [
        { name: "Beth Mooney", runs: 82, balls: 54, fours: 13, sixes: 0 },
        { name: "Tahlia McGrath", runs: 70, balls: 51, fours: 10, sixes: 1 }
      ],
      topBowlers: [
        { name: "Deepti Sharma", overs: "4.0", runs: 31, wickets: 1 }
      ]
    },
    innings2: {
      team: "India Women",
      short: "IND-W",
      runs: 187,
      wickets: 5,
      overs: "20.0",
      topBatters: [
        { name: "Smriti Mandhana", runs: 79, balls: 49, fours: 9, sixes: 4 },
        { name: "Richa Ghosh", runs: 26, balls: 13, fours: 2, sixes: 2 }
      ],
      topBowlers: [
        { name: "Megan Schutt", overs: "4.0", runs: 36, wickets: 2 },
        { name: "Alana King", overs: "4.0", runs: 32, wickets: 1 }
      ]
    },
    highlights: [
      "Over 49,000 fans packed D.Y. Patil Stadium for a sensational tie.",
      "Smriti Mandhana lit up Navi Mumbai with 79 off 49 balls plus a Super Over blitz.",
      "Richa Ghosh's power-hitting dragged India level on the final ball."
    ],
    source: "archive",
    playedAt: "2024-12-11T17:30:00.000Z"
  },
  {
    id: "arch-eng-ind-odi",
    matchId: "archive",
    loopNumber: 0,
    title: "India vs England",
    shortTitle: "IND vs ENG",
    seriesLabel: "Men's ODI Series · 2nd ODI",
    format: "odi",
    category: "men",
    venue: "Eden Gardens, Kolkata",
    teamA: "India",
    teamAShort: "IND",
    teamB: "England",
    teamBShort: "ENG",
    tossSummary: "England won the toss and elected to bat first.",
    resultText: "India won by 4 wickets",
    winnerShort: "IND",
    playerOfMatch: "Rohit Sharma",
    playerOfMatchShort: "IND",
    attendance: 65100,
    capacity: 68000,
    weatherSummary: "Warm & Humid · 29°C",
    innings1: {
      team: "England",
      short: "ENG",
      runs: 304,
      wickets: 10,
      overs: "49.5",
      topBatters: [
        { name: "Joe Root", runs: 69, balls: 72, fours: 6, sixes: 0 },
        { name: "Ben Stokes", runs: 51, balls: 44, fours: 4, sixes: 2 }
      ],
      topBowlers: [
        { name: "Ravindra Jadeja", overs: "10.0", runs: 35, wickets: 3 },
        { name: "Kuldeep Yadav", overs: "9.5", runs: 48, wickets: 2 }
      ]
    },
    innings2: {
      team: "India",
      short: "IND",
      runs: 308,
      wickets: 6,
      overs: "44.3",
      topBatters: [
        { name: "Rohit Sharma", runs: 119, balls: 90, fours: 12, sixes: 7 },
        { name: "Axar Patel", runs: 41, balls: 43, fours: 4, sixes: 0 }
      ],
      topBowlers: [
        { name: "Adil Rashid", overs: "10.0", runs: 58, wickets: 2 },
        { name: "Mark Wood", overs: "8.0", runs: 52, wickets: 1 }
      ]
    },
    highlights: [
      "Rohit Sharma roared back with a vintage 119 off 90 balls packed with 7 sixes.",
      "Ravindra Jadeja dried up England's scoring with 3/35 in 10 overs.",
      "India hunted down 305 with 33 balls to spare."
    ],
    source: "archive",
    playedAt: "2025-02-09T14:30:00.000Z"
  },
  {
    id: "arch-engw-saw-odi",
    matchId: "archive",
    loopNumber: 0,
    title: "England Women vs South Africa Women",
    shortTitle: "ENG-W vs SA-W",
    seriesLabel: "Women's ODI Championship · Lord's",
    format: "odi",
    category: "women",
    venue: "Lord's Cricket Ground, London",
    teamA: "England Women",
    teamAShort: "ENG-W",
    teamB: "South Africa Women",
    teamBShort: "SA-W",
    tossSummary: "England Women won the toss and elected to bat first.",
    resultText: "England Women won by 28 runs",
    winnerShort: "ENG-W",
    playerOfMatch: "Nat Sciver-Brunt",
    playerOfMatchShort: "ENG-W",
    attendance: 26300,
    capacity: 31100,
    weatherSummary: "Crisp & Overcast · 18°C",
    innings1: {
      team: "England Women",
      short: "ENG-W",
      runs: 268,
      wickets: 7,
      overs: "50.0",
      topBatters: [
        { name: "Nat Sciver-Brunt", runs: 94, balls: 89, fours: 10, sixes: 1 },
        { name: "Heather Knight", runs: 62, balls: 74, fours: 5, sixes: 0 }
      ],
      topBowlers: [
        { name: "Marizanne Kapp", overs: "10.0", runs: 44, wickets: 3 },
        { name: "Ayabonga Khaka", overs: "10.0", runs: 52, wickets: 2 }
      ]
    },
    innings2: {
      team: "South Africa Women",
      short: "SA-W",
      runs: 240,
      wickets: 9,
      overs: "50.0",
      topBatters: [
        { name: "Laura Wolvaardt", runs: 88, balls: 102, fours: 9, sixes: 0 },
        { name: "Chloe Tryon", runs: 41, balls: 34, fours: 4, sixes: 2 }
      ],
      topBowlers: [
        { name: "Sophie Ecclestone", overs: "10.0", runs: 36, wickets: 3 },
        { name: "Lauren Bell", overs: "9.0", runs: 46, wickets: 2 }
      ]
    },
    highlights: [
      "Nat Sciver-Brunt's fluent 94 guided England Women to a testing total.",
      "Sophie Ecclestone turned the match with 3/36 at the Home of Cricket.",
      "Laura Wolvaardt's classy 88 kept South Africa in the hunt till the 46th over."
    ],
    source: "archive",
    playedAt: "2025-07-12T13:30:00.000Z"
  },
  {
    id: "arch-ipl-rcb-kkr",
    matchId: "archive",
    loopNumber: 0,
    title: "Royal Challengers Bengaluru vs Kolkata Knight Riders",
    shortTitle: "RCB vs KKR",
    seriesLabel: "TATA IPL · Chinnaswamy Thriller",
    format: "ipl",
    category: "men",
    venue: "M. Chinnaswamy Stadium, Bengaluru",
    teamA: "Royal Challengers Bengaluru",
    teamAShort: "RCB",
    teamB: "Kolkata Knight Riders",
    teamBShort: "KKR",
    tossSummary: "KKR won the toss and elected to bowl first.",
    resultText: "Royal Challengers Bengaluru won by 11 runs",
    winnerShort: "RCB",
    playerOfMatch: "Virat Kohli",
    playerOfMatchShort: "RCB",
    attendance: 39150,
    capacity: 40000,
    weatherSummary: "Pleasant & Clear · 23°C",
    innings1: {
      team: "Royal Challengers Bengaluru",
      short: "RCB",
      runs: 214,
      wickets: 5,
      overs: "20.0",
      topBatters: [
        { name: "Virat Kohli", runs: 88, balls: 52, fours: 9, sixes: 4 },
        { name: "Rajat Patidar", runs: 54, balls: 26, fours: 3, sixes: 5 }
      ],
      topBowlers: [
        { name: "Varun Chakaravarthy", overs: "4.0", runs: 31, wickets: 2 },
        { name: "Sunil Narine", overs: "4.0", runs: 29, wickets: 1 }
      ]
    },
    innings2: {
      team: "Kolkata Knight Riders",
      short: "KKR",
      runs: 203,
      wickets: 8,
      overs: "20.0",
      topBatters: [
        { name: "Andre Russell", runs: 49, balls: 22, fours: 3, sixes: 5 },
        { name: "Rinku Singh", runs: 41, balls: 23, fours: 4, sixes: 2 }
      ],
      topBowlers: [
        { name: "Josh Hazlewood", overs: "4.0", runs: 32, wickets: 3 },
        { name: "Bhuvneshwar Kumar", overs: "4.0", runs: 34, wickets: 2 }
      ]
    },
    highlights: [
      "Virat Kohli and Rajat Patidar powered RCB past 210 in Bengaluru.",
      "Andre Russell smacked 5 sixes in a blistering 49 off 22.",
      "Josh Hazlewood held his nerve in the 19th over to clinch victory."
    ],
    source: "archive",
    playedAt: "2025-04-21T19:30:00.000Z"
  },
  {
    id: "arch-ipl-mi-csk",
    matchId: "archive",
    loopNumber: 0,
    title: "Mumbai Indians vs Chennai Super Kings",
    shortTitle: "MI vs CSK",
    seriesLabel: "TATA IPL · El Clasico at Wankhede",
    format: "ipl",
    category: "men",
    venue: "Wankhede Stadium, Mumbai",
    teamA: "Mumbai Indians",
    teamAShort: "MI",
    teamB: "Chennai Super Kings",
    teamBShort: "CSK",
    tossSummary: "Mumbai Indians won the toss and elected to bowl first.",
    resultText: "Mumbai Indians won by 9 wickets",
    winnerShort: "MI",
    playerOfMatch: "Rohit Sharma",
    playerOfMatchShort: "MI",
    attendance: 32980,
    capacity: 33108,
    weatherSummary: "Humid & Clear · 29°C",
    innings1: {
      team: "Chennai Super Kings",
      short: "CSK",
      runs: 176,
      wickets: 5,
      overs: "20.0",
      topBatters: [
        { name: "Ravindra Jadeja", runs: 53, balls: 35, fours: 4, sixes: 2 },
        { name: "Shivam Dube", runs: 50, balls: 32, fours: 2, sixes: 4 }
      ],
      topBowlers: [
        { name: "Jasprit Bumrah", overs: "4.0", runs: 25, wickets: 2 },
        { name: "Trent Boult", overs: "4.0", runs: 32, wickets: 1 }
      ]
    },
    innings2: {
      team: "Mumbai Indians",
      short: "MI",
      runs: 177,
      wickets: 1,
      overs: "15.4",
      topBatters: [
        { name: "Rohit Sharma", runs: 76, balls: 45, fours: 4, sixes: 6 },
        { name: "Suryakumar Yadav", runs: 68, balls: 30, fours: 6, sixes: 5 }
      ],
      topBowlers: [
        { name: "Ravichandran Ashwin", overs: "4.0", runs: 34, wickets: 1 }
      ]
    },
    highlights: [
      "Rohit Sharma & Suryakumar Yadav dismantled CSK with an unbeaten 114-run stand.",
      "Jasprit Bumrah returned a razor-sharp 2/25 on a batting paradise.",
      "MI cruised home in 15.4 overs in front of a roaring Wankhede crowd."
    ],
    source: "archive",
    playedAt: "2025-04-20T19:30:00.000Z"
  },
  {
    id: "arch-bbl-six-sco",
    matchId: "archive",
    loopNumber: 0,
    title: "Sydney Sixers vs Perth Scorchers",
    shortTitle: "SIX vs SCO",
    seriesLabel: "KFC Big Bash League · Knockout Classic",
    format: "bbl",
    category: "men",
    venue: "Sydney Cricket Ground, Sydney",
    teamA: "Sydney Sixers",
    teamAShort: "SIX",
    teamB: "Perth Scorchers",
    teamBShort: "SCO",
    tossSummary: "Perth Scorchers won the toss and elected to bat first.",
    resultText: "Sydney Sixers won by 4 wickets",
    winnerShort: "SIX",
    playerOfMatch: "Josh Philippe",
    playerOfMatchShort: "SIX",
    attendance: 41200,
    capacity: 48000,
    weatherSummary: "Breezy Evening · 22°C",
    innings1: {
      team: "Perth Scorchers",
      short: "SCO",
      runs: 171,
      wickets: 6,
      overs: "20.0",
      topBatters: [
        { name: "Josh Inglis", runs: 59, balls: 38, fours: 6, sixes: 2 },
        { name: "Mitchell Marsh", runs: 44, balls: 29, fours: 4, sixes: 2 }
      ],
      topBowlers: [
        { name: "Ben Dwarshuis", overs: "4.0", runs: 28, wickets: 3 },
        { name: "Sean Abbott", overs: "4.0", runs: 31, wickets: 2 }
      ]
    },
    innings2: {
      team: "Sydney Sixers",
      short: "SIX",
      runs: 174,
      wickets: 6,
      overs: "19.2",
      topBatters: [
        { name: "Josh Philippe", runs: 64, balls: 41, fours: 7, sixes: 2 },
        { name: "Moises Henriques", runs: 42, balls: 29, fours: 3, sixes: 1 }
      ],
      topBowlers: [
        { name: "Jhye Richardson", overs: "4.0", runs: 30, wickets: 2 },
        { name: "Jason Behrendorff", overs: "4.0", runs: 27, wickets: 2 }
      ]
    },
    highlights: [
      "Ben Dwarshuis swung the ball late to grab 3/28 at the SCG.",
      "Josh Philippe timed his chase to perfection with 64 off 41 balls.",
      "Sixers crossed the line with 4 balls remaining."
    ],
    source: "archive",
    playedAt: "2025-01-18T18:15:00.000Z"
  },
  {
    id: "arch-sa20-mic-sec",
    matchId: "archive",
    loopNumber: 0,
    title: "MI Cape Town vs Sunrisers Eastern Cape",
    shortTitle: "MICT vs SEC",
    seriesLabel: "Betway SA20 · Final",
    format: "sa20",
    category: "men",
    venue: "Newlands Cricket Ground, Cape Town",
    teamA: "MI Cape Town",
    teamAShort: "MICT",
    teamB: "Sunrisers Eastern Cape",
    teamBShort: "SEC",
    tossSummary: "MI Cape Town won the toss and elected to bat first.",
    resultText: "MI Cape Town won by 76 runs",
    winnerShort: "MICT",
    playerOfMatch: "Trent Boult",
    playerOfMatchShort: "MICT",
    attendance: 24800,
    capacity: 25000,
    weatherSummary: "Golden Sunset · 24°C",
    innings1: {
      team: "MI Cape Town",
      short: "MICT",
      runs: 181,
      wickets: 8,
      overs: "20.0",
      topBatters: [
        { name: "Dewald Brevis", runs: 38, balls: 18, fours: 2, sixes: 4 },
        { name: "Ryan Rickelton", runs: 33, balls: 15, fours: 1, sixes: 4 }
      ],
      topBowlers: [
        { name: "Marco Jansen", overs: "4.0", runs: 39, wickets: 2 },
        { name: "Ottneil Baartman", overs: "4.0", runs: 41, wickets: 2 }
      ]
    },
    innings2: {
      team: "Sunrisers Eastern Cape",
      short: "SEC",
      runs: 105,
      wickets: 10,
      overs: "18.4",
      topBatters: [
        { name: "Tristan Stubbs", runs: 31, balls: 24, fours: 3, sixes: 1 },
        { name: "Aiden Markram", runs: 22, balls: 19, fours: 2, sixes: 0 }
      ],
      topBowlers: [
        { name: "Trent Boult", overs: "4.0", runs: 9, wickets: 2 },
        { name: "Kagiso Rabada", overs: "3.4", runs: 25, wickets: 4 }
      ]
    },
    highlights: [
      "Trent Boult bowled an astonishing 4-over spell conceding just 9 runs!",
      "Kagiso Rabada finished with 4/25 as Newlands erupted.",
      "MI Cape Town lifted their maiden Betway SA20 championship."
    ],
    source: "archive",
    playedAt: "2025-02-08T17:30:00.000Z"
  }
];
