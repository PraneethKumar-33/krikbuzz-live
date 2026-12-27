export interface SeriesMatchItem {
  id: string;
  label: string;
  teamA: string;
  teamAShort: string;
  teamB: string;
  teamBShort: string;
  date: string;
  time: string;
  venue: string;
  format: "T20I" | "ODI" | "Test" | "T20";
  status: "Live" | "Upcoming" | "Completed";
  liveMatchId?: string;
}

export interface SeriesEntry {
  id: string;
  title: string;
  shortTitle: string;
  month: string;
  dateRange: string;
  format: "T20I" | "ODI" | "Test" | "T20 League" | "Multi-Format";
  seriesType: "International" | "Women" | "T20 Leagues";
  featured?: boolean;
  posterKind: "split" | "league";
  teamAShort: string;
  teamBShort: string;
  accentA: string;
  accentB: string;
  badge?: string;
  subtitle: string;
  matches: SeriesMatchItem[];
}

export interface TeamDirectoryEntry {
  name: string;
  short: string;
  category: "International" | "Women" | "IPL" | "BBL" | "SA20" | "WPL";
  captain: string;
  homeGround: string;
  titles: string;
  squad: Array<{ name: string; role: string }>;
}

export type StatsTournamentKey =
  | "bbl-26"
  | "ipl-26"
  | "sa20-26"
  | "wpl-26"
  | "mens-test"
  | "mens-odi"
  | "mens-t20i"
  | "womens-t20i";

export type StatsCategoryKey = "runs" | "wickets" | "sr" | "sixes";

export interface BattingStatRow {
  rank: number;
  name: string;
  team: string;
  short: string;
  runs: number;
  mat: number;
  inns: number;
  hs: string;
  avg: string;
  sr: string;
  hundreds: number;
  fifties: number;
  fours: number;
  sixes: number;
}

export interface BowlingStatRow {
  rank: number;
  name: string;
  team: string;
  short: string;
  wickets: number;
  mat: number;
  inns: number;
  overs: string;
  econ: string;
  avg: string;
  bbf: string;
  fourW: number;
  fiveW: number;
}

export type NewsCategory =
  | "All"
  | "Latest"
  | "Cricket News"
  | "Cricket Records"
  | "Cricket Analysis"
  | "Cricket Prediction"
  | "Cricket Reactions"
  | "Cricket Listicles"
  | "Cricket Stories";

export interface NewsArticle {
  id: string;
  category: Exclude<NewsCategory, "All">;
  title: string;
  summary: string;
  body: string[];
  author: string;
  timeAgo: string;
  readTime: string;
  themeFrom: string;
  themeTo: string;
  accent: string;
  tagLabel: string;
  teams: [string, string?];
  hero?: boolean;
}

export const SERIES_LIST: SeriesEntry[] = [
  {
    id: "sl-ind-2026",
    title: "Sri Lanka tour of India 2026",
    shortTitle: "SL vs IND 2026",
    month: "December 2026",
    dateRange: "20 December - 3 January",
    format: "Multi-Format",
    seriesType: "International",
    featured: true,
    posterKind: "split",
    teamAShort: "SL",
    teamBShort: "IND",
    accentA: "#8D153A",
    accentB: "#0057FF",
    badge: "BILATERAL",
    subtitle: "3 T20Is · 3 ODIs",
    matches: [
      { id: "sl-ind-1", label: "1st T20I", teamA: "India", teamAShort: "IND", teamB: "Sri Lanka", teamBShort: "SL", date: "27 Dec 2026", time: "7:00 PM IST", venue: "Wankhede Stadium, Mumbai", format: "T20I", status: "Live", liveMatchId: "demo" },
      { id: "sl-ind-2", label: "2nd T20I", teamA: "India", teamAShort: "IND", teamB: "Sri Lanka", teamBShort: "SL", date: "29 Dec 2026", time: "7:00 PM IST", venue: "M. Chinnaswamy, Bengaluru", format: "T20I", status: "Upcoming" },
      { id: "sl-ind-3", label: "3rd T20I", teamA: "India", teamAShort: "IND", teamB: "Sri Lanka", teamBShort: "SL", date: "31 Dec 2026", time: "7:00 PM IST", venue: "Narendra Modi Stadium, Ahmedabad", format: "T20I", status: "Upcoming" }
    ]
  },
  {
    id: "nz-aus-2026",
    title: "New Zealand tour of Australia 2026-27",
    shortTitle: "NZ vs AUS 2026-27",
    month: "December 2026",
    dateRange: "10 December - 7 January",
    format: "Test",
    seriesType: "International",
    featured: true,
    posterKind: "split",
    teamAShort: "NZ",
    teamBShort: "AUS",
    accentA: "#1e293b",
    accentB: "#ca8a04",
    badge: "WTC 2025-27",
    subtitle: "3 Tests · Trans-Tasman Trophy",
    matches: [
      { id: "nz-aus-1", label: "2nd Test", teamA: "Australia", teamAShort: "AUS", teamB: "New Zealand", teamBShort: "NZ", date: "26 Dec 2026", time: "5:00 AM IST", venue: "MCG, Melbourne", format: "Test", status: "Live", liveMatchId: "ind-aus-test" },
      { id: "nz-aus-2", label: "3rd Test", teamA: "Australia", teamAShort: "AUS", teamB: "New Zealand", teamBShort: "NZ", date: "3 Jan 2027", time: "5:00 AM IST", venue: "SCG, Sydney", format: "Test", status: "Upcoming" }
    ]
  },
  {
    id: "bbl-2026-27",
    title: "Big Bash League 2026-27 (BBL|16)",
    shortTitle: "BBL 2026-27",
    month: "December 2026",
    dateRange: "14 December - 26 January",
    format: "T20 League",
    seriesType: "T20 Leagues",
    featured: true,
    posterKind: "league",
    teamAShort: "SIX",
    teamBShort: "SCO",
    accentA: "#db2777",
    accentB: "#00A260",
    badge: "T20 LEAGUE",
    subtitle: "44 Matches · 8 Teams",
    matches: [
      { id: "bbl-1", label: "14th T20", teamA: "Sydney Sixers", teamAShort: "SIX", teamB: "Perth Scorchers", teamBShort: "SCO", date: "27 Dec 2026", time: "1:45 PM IST", venue: "SCG, Sydney", format: "T20", status: "Live", liveMatchId: "bbl-six-sco" },
      { id: "bbl-2", label: "15th T20", teamA: "Hobart Hurricanes", teamAShort: "HUR", teamB: "Melbourne Stars", teamBShort: "STA", date: "28 Dec 2026", time: "1:45 PM IST", venue: "Bellerive Oval, Hobart", format: "T20", status: "Upcoming" }
    ]
  },
  {
    id: "indw-saw-2026",
    title: "India Women tour of South Africa 2026",
    shortTitle: "IND-W vs SA-W 2026",
    month: "December 2026",
    dateRange: "22 December - 4 January",
    format: "T20I",
    seriesType: "Women",
    featured: true,
    posterKind: "split",
    teamAShort: "IND-W",
    teamBShort: "SA-W",
    accentA: "#0284c7",
    accentB: "#007A4D",
    badge: "WOMEN",
    subtitle: "3 T20Is · 3 ODIs",
    matches: [
      { id: "indw-saw-1", label: "1st T20I", teamA: "India Women", teamAShort: "IND-W", teamB: "South Africa Women", teamBShort: "SA-W", date: "27 Dec 2026", time: "6:00 PM IST", venue: "Willowmoore Park, Benoni", format: "T20I", status: "Live", liveMatchId: "ind-w-aus-w" },
      { id: "indw-saw-2", label: "2nd T20I", teamA: "India Women", teamAShort: "IND-W", teamB: "South Africa Women", teamBShort: "SA-W", date: "30 Dec 2026", time: "6:00 PM IST", venue: "SuperSport Park, Centurion", format: "T20I", status: "Upcoming" }
    ]
  },
  {
    id: "eng-sa-2026",
    title: "England tour of South Africa 2026-27",
    shortTitle: "ENG vs SA 2026",
    month: "December 2026",
    dateRange: "17 December - 14 January",
    format: "Test",
    seriesType: "International",
    featured: true,
    posterKind: "split",
    teamAShort: "ENG",
    teamBShort: "SA",
    accentA: "#CF142B",
    accentB: "#007A4D",
    badge: "WTC 2025-27",
    subtitle: "3 Tests · 3 ODIs",
    matches: [
      { id: "eng-sa-1", label: "2nd Test", teamA: "South Africa", teamAShort: "SA", teamB: "England", teamBShort: "ENG", date: "26 Dec 2026", time: "1:30 PM IST", venue: "SuperSport Park, Centurion", format: "Test", status: "Upcoming" },
      { id: "eng-sa-2", label: "3rd Test", teamA: "South Africa", teamAShort: "SA", teamB: "England", teamBShort: "ENG", date: "4 Jan 2027", time: "2:00 PM IST", venue: "Newlands, Cape Town", format: "Test", status: "Upcoming" }
    ]
  },
  {
    id: "engw-saw-2026",
    title: "England Women vs South Africa Women ODI Series",
    shortTitle: "ENG-W vs SA-W",
    month: "December 2026",
    dateRange: "1 December - 21 December",
    format: "ODI",
    seriesType: "Women",
    posterKind: "split",
    teamAShort: "ENG-W",
    teamBShort: "SA-W",
    accentA: "#CF142B",
    accentB: "#007A4D",
    subtitle: "3 ODIs · Women's Championship",
    matches: [
      { id: "engw-saw-1", label: "3rd ODI", teamA: "England Women", teamAShort: "ENG-W", teamB: "South Africa Women", teamBShort: "SA-W", date: "21 Dec 2026", time: "5:30 PM IST", venue: "The Oval, London", format: "ODI", status: "Live", liveMatchId: "eng-w-sa-w-odi" }
    ]
  },
  {
    id: "sa20-2027",
    title: "Betway SA20 2027 (Season 5)",
    shortTitle: "SA20 2027",
    month: "January 2027",
    dateRange: "9 January - 8 February",
    format: "T20 League",
    seriesType: "T20 Leagues",
    featured: true,
    posterKind: "league",
    teamAShort: "MICT",
    teamBShort: "SEC",
    accentA: "#0369a1",
    accentB: "#f97316",
    badge: "UPCOMING",
    subtitle: "34 Matches · 6 Teams",
    matches: [
      { id: "sa20-1", label: "Match 1", teamA: "MI Cape Town", teamAShort: "MICT", teamB: "Sunrisers Eastern Cape", teamBShort: "SEC", date: "9 Jan 2027", time: "9:00 PM IST", venue: "Newlands, Cape Town", format: "T20", status: "Live", liveMatchId: "sa20-mic-sec" }
    ]
  },
  {
    id: "ind-eng-odi-2027",
    title: "England tour of India 2027 (ODIs & T20Is)",
    shortTitle: "IND vs ENG 2027",
    month: "January 2027",
    dateRange: "18 January - 6 February",
    format: "ODI",
    seriesType: "International",
    posterKind: "split",
    teamAShort: "IND",
    teamBShort: "ENG",
    accentA: "#0057FF",
    accentB: "#CF142B",
    subtitle: "5 T20Is · 3 ODIs",
    matches: [
      { id: "ind-eng-1", label: "1st ODI", teamA: "India", teamAShort: "IND", teamB: "England", teamBShort: "ENG", date: "18 Jan 2027", time: "1:30 PM IST", venue: "Eden Gardens, Kolkata", format: "ODI", status: "Live", liveMatchId: "ind-eng-odi" }
    ]
  },
  {
    id: "wpl-2027",
    title: "Women's Premier League 2027 (WPL S5)",
    shortTitle: "WPL 2027",
    month: "February 2027",
    dateRange: "12 February - 15 March",
    format: "T20 League",
    seriesType: "Women",
    posterKind: "league",
    teamAShort: "RCB",
    teamBShort: "MI",
    accentA: "#dc2626",
    accentB: "#0284c7",
    badge: "WPL S5",
    subtitle: "22 Matches · 5 Teams",
    matches: [
      { id: "wpl-1", label: "Opener", teamA: "Royal Challengers Bengaluru W", teamAShort: "RCB", teamB: "Delhi Capitals W", teamBShort: "DC", date: "12 Feb 2027", time: "7:30 PM IST", venue: "M. Chinnaswamy, Bengaluru", format: "T20", status: "Upcoming" }
    ]
  },
  {
    id: "ipl-2027",
    title: "TATA Indian Premier League 2027 (IPL 20)",
    shortTitle: "IPL 2027",
    month: "March 2027",
    dateRange: "21 March - 25 May",
    format: "T20 League",
    seriesType: "T20 Leagues",
    posterKind: "league",
    teamAShort: "MI",
    teamBShort: "CSK",
    accentA: "#0057FF",
    accentB: "#EDD500",
    badge: "SEASON 20",
    subtitle: "74 Matches · 10 Teams",
    matches: [
      { id: "ipl-1", label: "Match 1", teamA: "Mumbai Indians", teamAShort: "MI", teamB: "Chennai Super Kings", teamBShort: "CSK", date: "21 Mar 2027", time: "7:30 PM IST", venue: "Wankhede Stadium, Mumbai", format: "T20", status: "Live", liveMatchId: "ipl-mi-csk" },
      { id: "ipl-2", label: "Match 2", teamA: "Royal Challengers Bengaluru", teamAShort: "RCB", teamB: "Kolkata Knight Riders", teamBShort: "KKR", date: "22 Mar 2027", time: "7:30 PM IST", venue: "M. Chinnaswamy, Bengaluru", format: "T20", status: "Live", liveMatchId: "ipl-rcb-kkr" }
    ]
  }
];

export const TEAMS_DIRECTORY: TeamDirectoryEntry[] = [
  // International Men
  { name: "India", short: "IND", category: "International", captain: "Suryakumar Yadav / Rohit Sharma", homeGround: "Wankhede Stadium, Mumbai", titles: "2× ODI WC · 2× T20 WC · 3× CT", squad: [{ name: "Rohit Sharma", role: "Opener" }, { name: "Virat Kohli", role: "Batter" }, { name: "Suryakumar Yadav", role: "Batter" }, { name: "Yashasvi Jaiswal", role: "Opener" }, { name: "Rishabh Pant", role: "WK-Batter" }, { name: "Hardik Pandya", role: "All-Rounder" }, { name: "Ravindra Jadeja", role: "All-Rounder" }, { name: "Jasprit Bumrah", role: "Fast Bowler" }, { name: "Arshdeep Singh", role: "Fast Bowler" }] },
  { name: "Australia", short: "AUS", category: "International", captain: "Pat Cummins / Mitchell Marsh", homeGround: "Melbourne Cricket Ground", titles: "6× ODI WC · 1× T20 WC · 1× WTC", squad: [{ name: "Travis Head", role: "Opener" }, { name: "Mitchell Marsh", role: "All-Rounder" }, { name: "Steve Smith", role: "Batter" }, { name: "Glenn Maxwell", role: "All-Rounder" }, { name: "Pat Cummins", role: "Fast Bowler" }, { name: "Mitchell Starc", role: "Fast Bowler" }, { name: "Josh Hazlewood", role: "Fast Bowler" }, { name: "Adam Zampa", role: "Spinner" }] },
  { name: "South Africa", short: "SA", category: "International", captain: "Temba Bavuma / Aiden Markram", homeGround: "Newlands, Cape Town", titles: "1× WTC (2023–25) · 1× CT", squad: [{ name: "Aiden Markram", role: "Batter" }, { name: "Temba Bavuma", role: "Batter" }, { name: "Heinrich Klaasen", role: "WK-Batter" }, { name: "David Miller", role: "Finisher" }, { name: "Marco Jansen", role: "All-Rounder" }, { name: "Kagiso Rabada", role: "Fast Bowler" }, { name: "Keshav Maharaj", role: "Spinner" }] },
  { name: "England", short: "ENG", category: "International", captain: "Ben Stokes / Jos Buttler", homeGround: "Lord's, London", titles: "1× ODI WC · 2× T20 WC", squad: [{ name: "Joe Root", role: "Batter" }, { name: "Harry Brook", role: "Batter" }, { name: "Jos Buttler", role: "WK-Batter" }, { name: "Phil Salt", role: "Opener" }, { name: "Ben Stokes", role: "All-Rounder" }, { name: "Jofra Archer", role: "Fast Bowler" }, { name: "Adil Rashid", role: "Spinner" }] },
  { name: "New Zealand", short: "NZ", category: "International", captain: "Tom Latham / Mitchell Santner", homeGround: "Eden Park, Auckland", titles: "1× WTC (2019–21) · 1× CT", squad: [{ name: "Kane Williamson", role: "Batter" }, { name: "Daryl Mitchell", role: "All-Rounder" }, { name: "Glenn Phillips", role: "All-Rounder" }, { name: "Mitchell Santner", role: "Spinner" }, { name: "Trent Boult", role: "Fast Bowler" }] },
  { name: "Sri Lanka", short: "SL", category: "International", captain: "Charith Asalanka", homeGround: "R. Premadasa, Colombo", titles: "1× ODI WC · 1× T20 WC", squad: [{ name: "Pathum Nissanka", role: "Opener" }, { name: "Kusal Mendis", role: "WK-Batter" }, { name: "Charith Asalanka", role: "Batter" }, { name: "Wanindu Hasaranga", role: "All-Rounder" }] },
  { name: "Pakistan", short: "PAK", category: "International", captain: "Mohammad Rizwan", homeGround: "Gaddafi Stadium, Lahore", titles: "1× ODI WC · 1× T20 WC · 1× CT", squad: [{ name: "Babar Azam", role: "Batter" }, { name: "Mohammad Rizwan", role: "WK-Batter" }, { name: "Shaheen Afridi", role: "Fast Bowler" }, { name: "Naseem Shah", role: "Fast Bowler" }] },
  { name: "West Indies", short: "WI", category: "International", captain: "Shai Hope / Rovman Powell", homeGround: "Kensington Oval, Barbados", titles: "2× ODI WC · 2× T20 WC", squad: [{ name: "Shai Hope", role: "WK-Batter" }, { name: "Nicholas Pooran", role: "WK-Batter" }, { name: "Rovman Powell", role: "Batter" }, { name: "Alzarri Joseph", role: "Fast Bowler" }] },
  { name: "Bangladesh", short: "BAN", category: "International", captain: "Najmul Hossain Shanto", homeGround: "Shere Bangla, Dhaka", titles: "—", squad: [{ name: "Najmul Shanto", role: "Batter" }, { name: "Litton Das", role: "WK-Batter" }, { name: "Mehidy Hasan Miraz", role: "All-Rounder" }, { name: "Taskin Ahmed", role: "Fast Bowler" }] },
  { name: "Afghanistan", short: "AFG", category: "International", captain: "Rashid Khan", homeGround: "Sharjah Cricket Stadium", titles: "T20 WC Semi-Finalists (2024)", squad: [{ name: "Rahmanullah Gurbaz", role: "WK-Batter" }, { name: "Ibrahim Zadran", role: "Opener" }, { name: "Rashid Khan", role: "All-Rounder" }, { name: "Fazalhaq Farooqi", role: "Fast Bowler" }] },

  // Women's International
  { name: "India Women", short: "IND-W", category: "Women", captain: "Harmanpreet Kaur", homeGround: "DY Patil Stadium, Navi Mumbai", titles: "Asian Games Gold · 8× Asia Cup", squad: [{ name: "Smriti Mandhana", role: "Opener" }, { name: "Shafali Verma", role: "Opener" }, { name: "Harmanpreet Kaur", role: "All-Rounder" }, { name: "Deepti Sharma", role: "All-Rounder" }, { name: "Renuka Singh", role: "Fast Bowler" }] },
  { name: "Australia Women", short: "AUS-W", category: "Women", captain: "Alyssa Healy", homeGround: "North Sydney Oval", titles: "7× ODI WC · 6× T20 WC", squad: [{ name: "Beth Mooney", role: "WK-Batter" }, { name: "Ellyse Perry", role: "All-Rounder" }, { name: "Tahlia McGrath", role: "All-Rounder" }, { name: "Ashleigh Gardner", role: "All-Rounder" }, { name: "Megan Schutt", role: "Fast Bowler" }] },
  { name: "England Women", short: "ENG-W", category: "Women", captain: "Heather Knight", homeGround: "Lord's, London", titles: "4× ODI WC · 1× T20 WC", squad: [{ name: "Nat Sciver-Brunt", role: "All-Rounder" }, { name: "Danni Wyatt-Hodge", role: "Opener" }, { name: "Sophie Ecclestone", role: "Spinner" }] },
  { name: "South Africa Women", short: "SA-W", category: "Women", captain: "Laura Wolvaardt", homeGround: "Willowmoore Park, Benoni", titles: "2× T20 WC Finalists", squad: [{ name: "Laura Wolvaardt", role: "Opener" }, { name: "Marizanne Kapp", role: "All-Rounder" }, { name: "Nonkululeko Mlaba", role: "Spinner" }] },
  { name: "New Zealand Women", short: "NZ-W", category: "Women", captain: "Sophie Devine", homeGround: "Basin Reserve, Wellington", titles: "1× ODI WC · 1× T20 WC (2024)", squad: [{ name: "Amelia Kerr", role: "All-Rounder" }, { name: "Sophie Devine", role: "All-Rounder" }, { name: "Suzie Bates", role: "Batter" }] },

  // IPL Franchises
  { name: "Mumbai Indians", short: "MI", category: "IPL", captain: "Hardik Pandya", homeGround: "Wankhede Stadium, Mumbai", titles: "5× IPL Champions", squad: [{ name: "Rohit Sharma", role: "Opener" }, { name: "Suryakumar Yadav", role: "Batter" }, { name: "Hardik Pandya", role: "All-Rounder" }, { name: "Jasprit Bumrah", role: "Fast Bowler" }] },
  { name: "Chennai Super Kings", short: "CSK", category: "IPL", captain: "Ruturaj Gaikwad", homeGround: "MA Chidambaram Stadium, Chennai", titles: "5× IPL Champions", squad: [{ name: "MS Dhoni", role: "WK-Batter" }, { name: "Ruturaj Gaikwad", role: "Opener" }, { name: "Ravindra Jadeja", role: "All-Rounder" }, { name: "Matheesha Pathirana", role: "Fast Bowler" }] },
  { name: "Royal Challengers Bengaluru", short: "RCB", category: "IPL", captain: "Rajat Patidar", homeGround: "M. Chinnaswamy, Bengaluru", titles: "2× IPL (2025, 2026) · 2× WPL", squad: [{ name: "Virat Kohli", role: "Opener" }, { name: "Rajat Patidar", role: "Batter" }, { name: "Phil Salt", role: "WK-Batter" }, { name: "Josh Hazlewood", role: "Fast Bowler" }] },
  { name: "Kolkata Knight Riders", short: "KKR", category: "IPL", captain: "Ajinkya Rahane", homeGround: "Eden Gardens, Kolkata", titles: "3× IPL Champions", squad: [{ name: "Sunil Narine", role: "All-Rounder" }, { name: "Andre Russell", role: "All-Rounder" }, { name: "Rinku Singh", role: "Finisher" }, { name: "Varun Chakaravarthy", role: "Spinner" }] },
  { name: "Sunrisers Hyderabad", short: "SRH", category: "IPL", captain: "Pat Cummins", homeGround: "Rajiv Gandhi Stadium, Hyderabad", titles: "1× IPL (2016)", squad: [{ name: "Travis Head", role: "Opener" }, { name: "Abhishek Sharma", role: "Opener" }, { name: "Heinrich Klaasen", role: "WK-Batter" }, { name: "Pat Cummins", role: "Fast Bowler" }] },
  { name: "Gujarat Titans", short: "GT", category: "IPL", captain: "Shubman Gill", homeGround: "Narendra Modi Stadium, Ahmedabad", titles: "1× IPL (2022)", squad: [{ name: "Shubman Gill", role: "Opener" }, { name: "Jos Buttler", role: "WK-Batter" }, { name: "Rashid Khan", role: "All-Rounder" }, { name: "Kagiso Rabada", role: "Fast Bowler" }] },
  { name: "Rajasthan Royals", short: "RR", category: "IPL", captain: "Sanju Samson", homeGround: "Sawai Mansingh Stadium, Jaipur", titles: "1× IPL (2008)", squad: [{ name: "Yashasvi Jaiswal", role: "Opener" }, { name: "Sanju Samson", role: "WK-Batter" }, { name: "Riyan Parag", role: "All-Rounder" }, { name: "Jofra Archer", role: "Fast Bowler" }] },
  { name: "Punjab Kings", short: "PBKS", category: "IPL", captain: "Shreyas Iyer", homeGround: "Mullanpur Stadium, Chandigarh", titles: "2× Runners-up", squad: [{ name: "Shreyas Iyer", role: "Batter" }, { name: "Arshdeep Singh", role: "Fast Bowler" }, { name: "Marcus Stoinis", role: "All-Rounder" }] },
  { name: "Delhi Capitals", short: "DC", category: "IPL", captain: "Axar Patel", homeGround: "Arun Jaitley Stadium, Delhi", titles: "Runners-up (2020)", squad: [{ name: "KL Rahul", role: "WK-Batter" }, { name: "Axar Patel", role: "All-Rounder" }, { name: "Kuldeep Yadav", role: "Spinner" }, { name: "Mitchell Starc", role: "Fast Bowler" }] },
  { name: "Lucknow Super Giants", short: "LSG", category: "IPL", captain: "Rishabh Pant", homeGround: "Ekana Stadium, Lucknow", titles: "2× Playoffs", squad: [{ name: "Rishabh Pant", role: "WK-Batter" }, { name: "Nicholas Pooran", role: "Batter" }, { name: "Mayank Yadav", role: "Fast Bowler" }] },

  // BBL Franchises
  { name: "Perth Scorchers", short: "SCO", category: "BBL", captain: "Ashton Turner", homeGround: "Optus Stadium, Perth", titles: "6× BBL Champions", squad: [{ name: "Mitchell Marsh", role: "All-Rounder" }, { name: "Josh Inglis", role: "WK-Batter" }, { name: "Ashton Turner", role: "Batter" }] },
  { name: "Sydney Sixers", short: "SIX", category: "BBL", captain: "Moises Henriques", homeGround: "SCG, Sydney", titles: "3× BBL Champions", squad: [{ name: "Josh Philippe", role: "WK-Batter" }, { name: "Steve Smith", role: "Batter" }, { name: "Sean Abbott", role: "Bowler" }] },
  { name: "Brisbane Heat", short: "HEA", category: "BBL", captain: "Usman Khawaja", homeGround: "The Gabba, Brisbane", titles: "2× BBL Champions", squad: [{ name: "Usman Khawaja", role: "Opener" }, { name: "Colin Munro", role: "Batter" }, { name: "Xavier Bartlett", role: "Fast Bowler" }] },
  { name: "Hobart Hurricanes", short: "HUR", category: "BBL", captain: "Nathan Ellis", homeGround: "Bellerive Oval, Hobart", titles: "1× BBL (BBL|14)", squad: [{ name: "Shai Hope", role: "WK-Batter" }, { name: "Tim David", role: "Finisher" }, { name: "Nathan Ellis", role: "Fast Bowler" }] },
  { name: "Sydney Thunder", short: "THU", category: "BBL", captain: "David Warner", homeGround: "ENGIE Stadium, Sydney", titles: "1× BBL (BBL|05)", squad: [{ name: "David Warner", role: "Opener" }, { name: "Sam Billings", role: "WK-Batter" }] },
  { name: "Melbourne Stars", short: "STA", category: "BBL", captain: "Marcus Stoinis", homeGround: "MCG, Melbourne", titles: "3× Runners-up", squad: [{ name: "Glenn Maxwell", role: "All-Rounder" }, { name: "Marcus Stoinis", role: "All-Rounder" }] },
  { name: "Melbourne Renegades", short: "REN", category: "BBL", captain: "Will Sutherland", homeGround: "Marvel Stadium, Melbourne", titles: "1× BBL (BBL|08)", squad: [{ name: "Jake Fraser-McGurk", role: "Opener" }, { name: "Adam Zampa", role: "Spinner" }] },
  { name: "Adelaide Strikers", short: "STR", category: "BBL", captain: "Matthew Short", homeGround: "Adelaide Oval", titles: "1× BBL (BBL|07)", squad: [{ name: "Matthew Short", role: "Opener" }, { name: "Alex Carey", role: "WK-Batter" }] },

  // SA20 Franchises
  { name: "Sunrisers Eastern Cape", short: "SEC", category: "SA20", captain: "Aiden Markram", homeGround: "St George's Park, Gqeberha", titles: "3× SA20 Champions", squad: [{ name: "Aiden Markram", role: "All-Rounder" }, { name: "Marco Jansen", role: "All-Rounder" }] },
  { name: "MI Cape Town", short: "MICT", category: "SA20", captain: "Rashid Khan", homeGround: "Newlands, Cape Town", titles: "1× SA20 (2025)", squad: [{ name: "Rashid Khan", role: "All-Rounder" }, { name: "Kagiso Rabada", role: "Fast Bowler" }] },
  { name: "Pretoria Capitals", short: "PC", category: "SA20", captain: "Rilee Rossouw", homeGround: "SuperSport Park, Centurion", titles: "2× Runners-up", squad: [{ name: "Will Jacks", role: "All-Rounder" }, { name: "Anrich Nortje", role: "Fast Bowler" }] },
  { name: "Paarl Royals", short: "PR", category: "SA20", captain: "David Miller", homeGround: "Boland Park, Paarl", titles: "3× Playoffs", squad: [{ name: "David Miller", role: "Finisher" }, { name: "Joe Root", role: "Batter" }] },
  { name: "Joburg Super Kings", short: "JSK", category: "SA20", captain: "Faf du Plessis", homeGround: "Wanderers, Johannesburg", titles: "3× Playoffs", squad: [{ name: "Faf du Plessis", role: "Opener" }, { name: "Gerald Coetzee", role: "Fast Bowler" }] },
  { name: "Durban's Super Giants", short: "DSG", category: "SA20", captain: "Keshav Maharaj", homeGround: "Kingsmead, Durban", titles: "Runners-up (2024)", squad: [{ name: "Heinrich Klaasen", role: "WK-Batter" }, { name: "Keshav Maharaj", role: "Spinner" }] },

  // WPL Franchises
  { name: "Royal Challengers Bengaluru W", short: "RCB", category: "WPL", captain: "Smriti Mandhana", homeGround: "M. Chinnaswamy, Bengaluru", titles: "2× WPL (2024, 2026)", squad: [{ name: "Smriti Mandhana", role: "Opener" }, { name: "Ellyse Perry", role: "All-Rounder" }] },
  { name: "Mumbai Indians W", short: "MI", category: "WPL", captain: "Harmanpreet Kaur", homeGround: "Brabourne Stadium, Mumbai", titles: "2× WPL (2023, 2025)", squad: [{ name: "Harmanpreet Kaur", role: "Batter" }, { name: "Nat Sciver-Brunt", role: "All-Rounder" }] },
  { name: "Delhi Capitals W", short: "DC", category: "WPL", captain: "Meg Lanning", homeGround: "Arun Jaitley Stadium, Delhi", titles: "4× Runners-up", squad: [{ name: "Shafali Verma", role: "Opener" }, { name: "Marizanne Kapp", role: "All-Rounder" }] },
  { name: "Gujarat Giants W", short: "GG", category: "WPL", captain: "Ashleigh Gardner", homeGround: "Kotambi Stadium, Vadodara", titles: "Playoffs (2025, 2026)", squad: [{ name: "Ashleigh Gardner", role: "All-Rounder" }, { name: "Beth Mooney", role: "WK-Batter" }] },
  { name: "UP Warriorz", short: "UPW", category: "WPL", captain: "Deepti Sharma", homeGround: "Ekana Stadium, Lucknow", titles: "Playoffs (2023)", squad: [{ name: "Deepti Sharma", role: "All-Rounder" }, { name: "Sophie Ecclestone", role: "Spinner" }] }
];

export const STATS_TOURNAMENTS: Array<{ key: StatsTournamentKey; label: string }> = [
  { key: "bbl-26", label: "BBL 2026-27" },
  { key: "ipl-26", label: "IPL 2026" },
  { key: "sa20-26", label: "SA20 2026" },
  { key: "wpl-26", label: "WPL 2026" },
  { key: "mens-test", label: "Men's Test" },
  { key: "mens-odi", label: "Men's ODI" },
  { key: "mens-t20i", label: "Men's T20I" },
  { key: "womens-t20i", label: "Women's T20I" }
];

export const STATS_CATEGORIES: Array<{ key: StatsCategoryKey; label: string; titlePrefix: string }> = [
  { key: "runs", label: "Most Runs", titlePrefix: "Most Runs in" },
  { key: "wickets", label: "Most Wickets", titlePrefix: "Most Wickets in" },
  { key: "sr", label: "Highest Strike Rate", titlePrefix: "Highest Strike Rate in" },
  { key: "sixes", label: "Most Sixes", titlePrefix: "Most Sixes in" }
];

export const BATTING_STATS: Record<StatsTournamentKey, BattingStatRow[]> = {
  "bbl-26": [
    { rank: 1, name: "Josh Philippe", team: "Sydney Sixers", short: "SIX", runs: 204, mat: 4, inns: 4, hs: "94", avg: "68.00", sr: "158.14", hundreds: 0, fifties: 1, fours: 23, sixes: 5 },
    { rank: 2, name: "Jake Fraser-McGurk", team: "Melbourne Renegades", short: "REN", runs: 179, mat: 4, inns: 3, hs: "136", avg: "59.67", sr: "259.42", hundreds: 1, fifties: 0, fours: 15, sixes: 15 },
    { rank: 3, name: "Shai Hope", team: "Hobart Hurricanes", short: "HUR", runs: 136, mat: 3, inns: 3, hs: "74", avg: "45.33", sr: "154.55", hundreds: 0, fifties: 1, fours: 8, sixes: 10 },
    { rank: 4, name: "David Warner", team: "Sydney Thunder", short: "THU", runs: 111, mat: 4, inns: 4, hs: "76", avg: "37.00", sr: "138.75", hundreds: 0, fifties: 1, fours: 11, sixes: 4 },
    { rank: 5, name: "Matthew Short", team: "Adelaide Strikers", short: "STR", runs: 107, mat: 3, inns: 3, hs: "78", avg: "35.67", sr: "137.18", hundreds: 0, fifties: 1, fours: 9, sixes: 6 },
    { rank: 6, name: "Glenn Maxwell", team: "Melbourne Stars", short: "STA", runs: 98, mat: 3, inns: 3, hs: "55", avg: "32.67", sr: "178.18", hundreds: 0, fifties: 1, fours: 7, sixes: 7 }
  ],
  "ipl-26": [
    { rank: 1, name: "Virat Kohli", team: "Royal Challengers Bengaluru", short: "RCB", runs: 684, mat: 14, inns: 14, hs: "108*", avg: "57.00", sr: "154.22", hundreds: 1, fifties: 6, fours: 61, sixes: 28 },
    { rank: 2, name: "Shubman Gill", team: "Gujarat Titans", short: "GT", runs: 642, mat: 14, inns: 14, hs: "99*", avg: "49.38", sr: "148.95", hundreds: 0, fifties: 6, fours: 58, sixes: 22 },
    { rank: 3, name: "Travis Head", team: "Sunrisers Hyderabad", short: "SRH", runs: 611, mat: 14, inns: 14, hs: "102", avg: "46.99", sr: "189.75", hundreds: 1, fifties: 4, fours: 64, sixes: 36 },
    { rank: 4, name: "Yashasvi Jaiswal", team: "Rajasthan Royals", short: "RR", runs: 579, mat: 14, inns: 14, hs: "104*", avg: "44.54", sr: "162.18", hundreds: 1, fifties: 4, fours: 54, sixes: 24 },
    { rank: 5, name: "Suryakumar Yadav", team: "Mumbai Indians", short: "MI", runs: 534, mat: 14, inns: 14, hs: "88", avg: "41.07", sr: "174.51", hundreds: 0, fifties: 5, fours: 47, sixes: 30 },
    { rank: 6, name: "Heinrich Klaasen", team: "Sunrisers Hyderabad", short: "SRH", runs: 508, mat: 14, inns: 14, hs: "81*", avg: "46.18", sr: "181.43", hundreds: 0, fifties: 3, fours: 32, sixes: 35 }
  ],
  "sa20-26": [
    { rank: 1, name: "Aiden Markram", team: "Sunrisers Eastern Cape", short: "SEC", runs: 368, mat: 10, inns: 10, hs: "86*", avg: "46.00", sr: "148.38", hundreds: 0, fifties: 3, fours: 31, sixes: 17 },
    { rank: 2, name: "David Miller", team: "Paarl Royals", short: "PR", runs: 334, mat: 10, inns: 10, hs: "79*", avg: "47.71", sr: "156.07", hundreds: 0, fifties: 2, fours: 26, sixes: 18 },
    { rank: 3, name: "Faf du Plessis", team: "Joburg Super Kings", short: "JSK", runs: 312, mat: 10, inns: 9, hs: "91", avg: "39.00", sr: "143.12", hundreds: 0, fifties: 3, fours: 29, sixes: 13 },
    { rank: 4, name: "Heinrich Klaasen", team: "Durban's Super Giants", short: "DSG", runs: 289, mat: 10, inns: 9, hs: "72", avg: "36.13", sr: "176.22", hundreds: 0, fifties: 2, fours: 21, sixes: 19 },
    { rank: 5, name: "Joe Root", team: "Paarl Royals", short: "PR", runs: 261, mat: 9, inns: 8, hs: "68*", avg: "43.50", sr: "134.54", hundreds: 0, fifties: 2, fours: 25, sixes: 7 }
  ],
  "wpl-26": [
    { rank: 1, name: "Smriti Mandhana", team: "Royal Challengers Bengaluru", short: "RCB", runs: 356, mat: 8, inns: 8, hs: "87", avg: "50.85", sr: "146.50", hundreds: 0, fifties: 3, fours: 42, sixes: 11 },
    { rank: 2, name: "Ellyse Perry", team: "Royal Challengers Bengaluru", short: "RCB", runs: 318, mat: 8, inns: 8, hs: "74*", avg: "53.00", sr: "139.47", hundreds: 0, fifties: 3, fours: 34, sixes: 9 },
    { rank: 3, name: "Nat Sciver-Brunt", team: "Mumbai Indians", short: "MI", runs: 294, mat: 8, inns: 8, hs: "71", avg: "42.00", sr: "141.35", hundreds: 0, fifties: 2, fours: 31, sixes: 8 },
    { rank: 4, name: "Shafali Verma", team: "Delhi Capitals", short: "DC", runs: 271, mat: 8, inns: 8, hs: "69", avg: "33.88", sr: "163.25", hundreds: 0, fifties: 2, fours: 28, sixes: 16 },
    { rank: 5, name: "Ashleigh Gardner", team: "Gujarat Giants", short: "GG", runs: 242, mat: 8, inns: 8, hs: "62*", avg: "40.33", sr: "152.20", hundreds: 0, fifties: 2, fours: 22, sixes: 12 }
  ],
  "mens-test": [
    { rank: 1, name: "Joe Root", team: "England", short: "ENG", runs: 1384, mat: 14, inns: 26, hs: "262", avg: "57.66", sr: "58.40", hundreds: 5, fifties: 6, fours: 134, sixes: 8 },
    { rank: 2, name: "Yashasvi Jaiswal", team: "India", short: "IND", runs: 1218, mat: 13, inns: 24, hs: "214*", avg: "52.95", sr: "66.12", hundreds: 4, fifties: 6, fours: 128, sixes: 26 },
    { rank: 3, name: "Harry Brook", team: "England", short: "ENG", runs: 1146, mat: 13, inns: 23, hs: "171", avg: "54.57", sr: "84.20", hundreds: 4, fifties: 4, fours: 116, sixes: 19 },
    { rank: 4, name: "Kane Williamson", team: "New Zealand", short: "NZ", runs: 1022, mat: 10, inns: 18, hs: "156", avg: "60.12", sr: "53.78", hundreds: 4, fifties: 5, fours: 98, sixes: 4 },
    { rank: 5, name: "Travis Head", team: "Australia", short: "AUS", runs: 964, mat: 12, inns: 21, hs: "152", avg: "48.20", sr: "79.34", hundreds: 3, fifties: 4, fours: 104, sixes: 14 }
  ],
  "mens-odi": [
    { rank: 1, name: "Rohit Sharma", team: "India", short: "IND", runs: 892, mat: 15, inns: 15, hs: "131", avg: "59.46", sr: "114.21", hundreds: 3, fifties: 5, fours: 86, sixes: 34 },
    { rank: 2, name: "Virat Kohli", team: "India", short: "IND", runs: 845, mat: 15, inns: 14, hs: "118*", avg: "65.00", sr: "96.46", hundreds: 3, fifties: 4, fours: 74, sixes: 12 },
    { rank: 3, name: "Daryl Mitchell", team: "New Zealand", short: "NZ", runs: 764, mat: 14, inns: 14, hs: "129", avg: "54.57", sr: "99.35", hundreds: 2, fifties: 5, fours: 68, sixes: 15 },
    { rank: 4, name: "Travis Head", team: "Australia", short: "AUS", runs: 718, mat: 13, inns: 13, hs: "154*", avg: "59.83", sr: "118.67", hundreds: 2, fifties: 4, fours: 71, sixes: 27 },
    { rank: 5, name: "Heinrich Klaasen", team: "South Africa", short: "SA", runs: 691, mat: 13, inns: 12, hs: "109", avg: "62.82", sr: "124.50", hundreds: 2, fifties: 3, fours: 53, sixes: 29 }
  ],
  "mens-t20i": [
    { rank: 1, name: "Travis Head", team: "Australia", short: "AUS", runs: 742, mat: 18, inns: 18, hs: "108", avg: "43.64", sr: "178.36", hundreds: 1, fifties: 6, fours: 76, sixes: 41 },
    { rank: 2, name: "Suryakumar Yadav", team: "India", short: "IND", runs: 698, mat: 18, inns: 17, hs: "104*", avg: "46.53", sr: "169.42", hundreds: 1, fifties: 5, fours: 64, sixes: 36 },
    { rank: 3, name: "Phil Salt", team: "England", short: "ENG", runs: 664, mat: 16, inns: 16, hs: "109*", avg: "44.27", sr: "172.02", hundreds: 2, fifties: 3, fours: 61, sixes: 38 },
    { rank: 4, name: "Jos Buttler", team: "England", short: "ENG", runs: 612, mat: 16, inns: 16, hs: "89*", avg: "43.71", sr: "154.54", hundreds: 0, fifties: 5, fours: 53, sixes: 29 },
    { rank: 5, name: "Yashasvi Jaiswal", team: "India", short: "IND", runs: 584, mat: 16, inns: 16, hs: "100", avg: "38.93", sr: "164.51", hundreds: 1, fifties: 4, fours: 59, sixes: 26 }
  ],
  "womens-t20i": [
    { rank: 1, name: "Smriti Mandhana", team: "India Women", short: "IND-W", runs: 688, mat: 18, inns: 18, hs: "84", avg: "43.00", sr: "136.51", hundreds: 0, fifties: 6, fours: 78, sixes: 18 },
    { rank: 2, name: "Beth Mooney", team: "Australia Women", short: "AUS-W", runs: 654, mat: 17, inns: 16, hs: "91*", avg: "46.71", sr: "129.76", hundreds: 0, fifties: 5, fours: 69, sixes: 9 },
    { rank: 3, name: "Laura Wolvaardt", team: "South Africa Women", short: "SA-W", runs: 612, mat: 16, inns: 16, hs: "77", avg: "43.71", sr: "124.89", hundreds: 0, fifties: 5, fours: 65, sixes: 11 },
    { rank: 4, name: "Tahlia McGrath", team: "Australia Women", short: "AUS-W", runs: 528, mat: 16, inns: 15, hs: "72*", avg: "44.00", sr: "141.18", hundreds: 0, fifties: 4, fours: 51, sixes: 15 },
    { rank: 5, name: "Shafali Verma", team: "India Women", short: "IND-W", runs: 496, mat: 17, inns: 17, hs: "68", avg: "31.00", sr: "154.04", hundreds: 0, fifties: 3, fours: 54, sixes: 22 }
  ]
};

export const BOWLING_STATS: Record<StatsTournamentKey, BowlingStatRow[]> = {
  "bbl-26": [
    { rank: 1, name: "Sean Abbott", team: "Sydney Sixers", short: "SIX", wickets: 11, mat: 4, inns: 4, overs: "15.2", econ: "7.12", avg: "9.90", bbf: "4/21", fourW: 1, fiveW: 0 },
    { rank: 2, name: "Xavier Bartlett", team: "Brisbane Heat", short: "HEA", wickets: 9, mat: 4, inns: 4, overs: "15.0", econ: "6.80", avg: "11.33", bbf: "3/18", fourW: 0, fiveW: 0 },
    { rank: 3, name: "Nathan Ellis", team: "Hobart Hurricanes", short: "HUR", wickets: 8, mat: 3, inns: 3, overs: "12.0", econ: "7.41", avg: "11.12", bbf: "3/24", fourW: 0, fiveW: 0 },
    { rank: 4, name: "Adam Zampa", team: "Melbourne Renegades", short: "REN", wickets: 7, mat: 4, inns: 4, overs: "16.0", econ: "6.93", avg: "15.85", bbf: "3/26", fourW: 0, fiveW: 0 }
  ],
  "ipl-26": [
    { rank: 1, name: "Jasprit Bumrah", team: "Mumbai Indians", short: "MI", wickets: 24, mat: 14, inns: 14, overs: "55.0", econ: "6.42", avg: "14.71", bbf: "5/21", fourW: 1, fiveW: 1 },
    { rank: 2, name: "Josh Hazlewood", team: "Royal Challengers Bengaluru", short: "RCB", wickets: 22, mat: 14, inns: 14, overs: "52.3", econ: "7.38", avg: "17.61", bbf: "4/29", fourW: 1, fiveW: 0 },
    { rank: 3, name: "Rashid Khan", team: "Gujarat Titans", short: "GT", wickets: 21, mat: 14, inns: 14, overs: "56.0", econ: "6.95", avg: "18.52", bbf: "4/24", fourW: 2, fiveW: 0 },
    { rank: 4, name: "Varun Chakaravarthy", team: "Kolkata Knight Riders", short: "KKR", wickets: 20, mat: 14, inns: 14, overs: "54.0", econ: "7.61", avg: "20.55", bbf: "3/19", fourW: 0, fiveW: 0 }
  ],
  "sa20-26": [
    { rank: 1, name: "Marco Jansen", team: "Sunrisers Eastern Cape", short: "SEC", wickets: 19, mat: 10, inns: 10, overs: "36.2", econ: "6.88", avg: "13.15", bbf: "4/16", fourW: 1, fiveW: 0 },
    { rank: 2, name: "Kagiso Rabada", team: "MI Cape Town", short: "MICT", wickets: 16, mat: 10, inns: 10, overs: "38.0", econ: "7.45", avg: "17.69", bbf: "3/22", fourW: 0, fiveW: 0 },
    { rank: 3, name: "Rashid Khan", team: "MI Cape Town", short: "MICT", wickets: 15, mat: 10, inns: 10, overs: "40.0", econ: "6.12", avg: "16.33", bbf: "3/19", fourW: 0, fiveW: 0 }
  ],
  "wpl-26": [
    { rank: 1, name: "Sophie Ecclestone", team: "UP Warriorz", short: "UPW", wickets: 14, mat: 8, inns: 8, overs: "31.0", econ: "6.32", avg: "14.00", bbf: "4/18", fourW: 1, fiveW: 0 },
    { rank: 2, name: "Ashleigh Gardner", team: "Gujarat Giants", short: "GG", wickets: 13, mat: 8, inns: 8, overs: "30.0", econ: "6.77", avg: "15.61", bbf: "3/21", fourW: 0, fiveW: 0 },
    { rank: 3, name: "Ellyse Perry", team: "Royal Challengers Bengaluru", short: "RCB", wickets: 12, mat: 8, inns: 8, overs: "26.0", econ: "6.92", avg: "15.00", bbf: "4/15", fourW: 1, fiveW: 0 }
  ],
  "mens-test": [
    { rank: 1, name: "Jasprit Bumrah", team: "India", short: "IND", wickets: 62, mat: 12, inns: 23, overs: "368.4", econ: "2.74", avg: "16.29", bbf: "6/45", fourW: 3, fiveW: 4 },
    { rank: 2, name: "Kagiso Rabada", team: "South Africa", short: "SA", wickets: 54, mat: 11, inns: 21, overs: "321.0", econ: "3.12", avg: "18.54", bbf: "6/46", fourW: 2, fiveW: 3 },
    { rank: 3, name: "Pat Cummins", team: "Australia", short: "AUS", wickets: 49, mat: 12, inns: 23, overs: "389.2", econ: "3.04", avg: "24.16", bbf: "5/48", fourW: 2, fiveW: 2 }
  ],
  "mens-odi": [
    { rank: 1, name: "Kuldeep Yadav", team: "India", short: "IND", wickets: 28, mat: 14, inns: 14, overs: "128.0", econ: "4.68", avg: "21.39", bbf: "5/25", fourW: 1, fiveW: 1 },
    { rank: 2, name: "Mitchell Starc", team: "Australia", short: "AUS", wickets: 26, mat: 13, inns: 13, overs: "112.4", econ: "5.22", avg: "22.61", bbf: "4/38", fourW: 2, fiveW: 0 },
    { rank: 3, name: "Keshav Maharaj", team: "South Africa", short: "SA", wickets: 23, mat: 12, inns: 12, overs: "116.0", econ: "4.51", avg: "22.74", bbf: "4/33", fourW: 1, fiveW: 0 }
  ],
  "mens-t20i": [
    { rank: 1, name: "Arshdeep Singh", team: "India", short: "IND", wickets: 32, mat: 18, inns: 18, overs: "66.2", econ: "7.62", avg: "15.81", bbf: "4/16", fourW: 1, fiveW: 0 },
    { rank: 2, name: "Adil Rashid", team: "England", short: "ENG", wickets: 26, mat: 16, inns: 16, overs: "62.0", econ: "6.84", avg: "16.31", bbf: "3/18", fourW: 0, fiveW: 0 },
    { rank: 3, name: "Varun Chakaravarthy", team: "India", short: "IND", wickets: 25, mat: 14, inns: 14, overs: "54.0", econ: "7.18", avg: "15.52", bbf: "5/17", fourW: 1, fiveW: 1 }
  ],
  "womens-t20i": [
    { rank: 1, name: "Sophie Ecclestone", team: "England Women", short: "ENG-W", wickets: 29, mat: 16, inns: 16, overs: "61.0", econ: "5.34", avg: "11.24", bbf: "4/14", fourW: 2, fiveW: 0 },
    { rank: 2, name: "Deepti Sharma", team: "India Women", short: "IND-W", wickets: 26, mat: 18, inns: 18, overs: "68.0", econ: "5.91", avg: "15.46", bbf: "3/17", fourW: 0, fiveW: 0 },
    { rank: 3, name: "Megan Schutt", team: "Australia Women", short: "AUS-W", wickets: 24, mat: 16, inns: 16, overs: "58.2", econ: "6.02", avg: "14.62", bbf: "3/15", fourW: 0, fiveW: 0 }
  ]
};

export const NEWS_CATEGORIES: NewsCategory[] = [
  "All",
  "Latest",
  "Cricket News",
  "Cricket Records",
  "Cricket Analysis",
  "Cricket Prediction",
  "Cricket Reactions",
  "Cricket Listicles",
  "Cricket Stories"
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: "news-1",
    category: "Cricket News",
    title: "BCCI Announces New Domestic White-Ball Knockout Tournament For 2027",
    summary: "A fast-paced inter-zonal T20 and List-A cup designed to spotlight emerging finishers and death-over bowlers ahead of the 2027 ODI World Cup cycle.",
    body: [
      "The Board has unveiled a brand-new mid-season white-ball knockout tournament featuring six regional squads packed with uncapped IPL stars and domestic veterans.",
      "With high-scoring pitches and mandatory powerplay rule trials, the competition is expected to serve as a direct scouting platform for India's white-ball bench strength heading into 2027.",
      "Matches will be hosted across Bengaluru, Ahmedabad, and Mumbai with full ball-by-ball analytics and player tracking."
    ],
    author: "AAKASH",
    timeAgo: "2 HRS AGO",
    readTime: "3 min read",
    themeFrom: "#0057FF",
    themeTo: "#0f172a",
    accent: "#EDD500",
    tagLabel: "INDIA CRICKET",
    teams: ["IND"],
    hero: true
  },
  {
    id: "news-2",
    category: "Cricket Analysis",
    title: "Willowmoore Park Pitch Report & Weather Forecast For IND-W vs SA-W 1st T20I",
    summary: "Clear skies at Benoni with early swing under lights — why captains winning the toss may prefer chasing.",
    body: [
      "Willowmoore Park traditionally offers true bounce for aggressive openers while rewarding pace-on lengths during the first six overs.",
      "With temperatures cooling down rapidly in the second innings and light evening breeze across the square, chasing teams have won 6 of the last 8 T20Is at the venue.",
      "Spinners operating into the longer leg-side boundary are likely to decide the middle overs battle between Smriti Mandhana and Nonkululeko Mlaba."
    ],
    author: "MAYANK",
    timeAgo: "5 HRS AGO",
    readTime: "4 min read",
    themeFrom: "#00A260",
    themeTo: "#0F141A",
    accent: "#B6FF2E",
    tagLabel: "PITCH REPORT",
    teams: ["IND-W", "SA-W"],
    hero: true
  },
  {
    id: "news-3",
    category: "Cricket Records",
    title: "How RCB's Back-to-Back IPL Titles (2025 & 2026) Redefined Death-Over Batting",
    summary: "Inside the data behind Royal Challengers Bengaluru's historic consecutive championships.",
    body: [
      "After breaking their trophy drought in 2025, Royal Challengers Bengaluru returned in 2026 with even sharper tactical clarity — topping the league table before beating Gujarat Titans by 5 wickets in Ahmedabad.",
      "Their middle-order struck at over 174 in overs 16–20 while maintaining a sub-8.9 economy rate at Chinnaswamy through disciplined hard-length bowling.",
      "Only Chennai Super Kings and Mumbai Indians had previously defended the IPL crown before RCB joined the elite club."
    ],
    author: "RITAM",
    timeAgo: "9 HRS AGO",
    readTime: "5 min read",
    themeFrom: "#dc2626",
    themeTo: "#18202A",
    accent: "#EDD500",
    tagLabel: "RECORDS",
    teams: ["RCB", "GT"],
    hero: true
  },
  {
    id: "news-4",
    category: "Latest",
    title: "WTC 2025-27 Race Heats Up As New Zealand Jump To 2nd Place Behind South Africa",
    summary: "Defending champions South Africa lead at 70.00% PCT while NZ surge ahead of Australia with a famous Adelaide win.",
    body: [
      "The race for the 2027 World Test Championship Final at Lord's tightened dramatically this week after New Zealand stunned Australia to leapfrog into second place.",
      "South Africa remain on top with 70.00% PCT, followed closely by New Zealand (63.33%) and Australia (62.22%), with India lurking at fourth.",
      "Every single remaining Test series now carries decisive qualification stakes."
    ],
    author: "PRIYA",
    timeAgo: "11 HRS AGO",
    readTime: "3 min read",
    themeFrom: "#007A4D",
    themeTo: "#0f172a",
    accent: "#B6FF2E",
    tagLabel: "WTC RACE",
    teams: ["SA", "NZ"]
  },
  {
    id: "news-5",
    category: "Cricket Prediction",
    title: "BBL 2026-27 Power Rankings: Why Sixers & Scorchers Are Early Final Favourites",
    summary: "Breaking down powerplay strike rates, death bowling economy, and squad depth across all 8 BBL franchises.",
    body: [
      "With Josh Philippe in red-hot touch and Sean Abbott leading the wicket charts, Sydney Sixers have stormed out of the gates alongside defending champions Perth Scorchers.",
      "Both franchises boast multiple match-winners inside the top four and strong home fortress records at the SCG and Optus Stadium."
    ],
    author: "DEV",
    timeAgo: "14 HRS AGO",
    readTime: "4 min read",
    themeFrom: "#db2777",
    themeTo: "#18202A",
    accent: "#EDD500",
    tagLabel: "PREDICTION",
    teams: ["SIX", "SCO"]
  },
  {
    id: "news-6",
    category: "Cricket Reactions",
    title: "Fans Erupt As Jake Fraser-McGurk Blasts 136* At 259 Strike Rate In Big Bash",
    summary: "Social media lights up after one of the cleanest boundary-hitting displays in BBL history.",
    body: [
      "Melbourne Renegades' explosive opener tore apart the attack with 15 fours and 15 towering sixes, sending cricket Twitter and stadium stands into disbelief.",
      "Teammates and former greats hailed the innings as a fearless blueprint for modern T20 batting."
    ],
    author: "KABIR",
    timeAgo: "18 HRS AGO",
    readTime: "2 min read",
    themeFrom: "#FF3B30",
    themeTo: "#0F141A",
    accent: "#FFFFFF",
    tagLabel: "REACTIONS",
    teams: ["REN"]
  },
  {
    id: "news-7",
    category: "Cricket Listicles",
    title: "5 Iconic Last-Over Chases That Defined Modern T20 Franchise Cricket",
    summary: "From helicopter-shot finishes to miracle final-ball DLS thrillers — reliving unforgettable finales.",
    body: [
      "1. CSK vs GT (IPL 2023 Final) — Ten needed off two balls, a six and a boundary on the final delivery.",
      "2. MI vs CSK (IPL 2019 Final) — One run separating two giants on the very last ball in Hyderabad.",
      "3. Sunrisers Eastern Cape's relentless knockout runs across SA20 seasons.",
      "4. WPL's nail-biting Eliminator finishes under lights in Mumbai and Delhi.",
      "5. Perth Scorchers' ruthless BBL|12 Grand Final chase."
    ],
    author: "ANANYA",
    timeAgo: "1 DAY AGO",
    readTime: "4 min read",
    themeFrom: "#ca8a04",
    themeTo: "#0F141A",
    accent: "#B6FF2E",
    tagLabel: "TOP 5",
    teams: ["CSK", "MI"]
  },
  {
    id: "news-8",
    category: "Cricket Stories",
    title: "From Ranchi To Eternity: Why The Helicopter Shot Remains Cricket's Ultimate Symbol",
    summary: "How one fearless wrist-whip turned yorkers into launch pads and inspired a generation of finishers.",
    body: [
      "Few shots in cricket carry the instant recognition of MS Dhoni's helicopter shot. Born on tennis-ball grounds in Ranchi, it solved cricket's toughest delivery — the toe-crushing yorker.",
      "Decades later, batters across IPL, BBL, SA20, and international cricket still study the bottom-hand leverage and balance behind that unforgettable silhouette."
    ],
    author: "SIDDHARTH",
    timeAgo: "2 DAYS AGO",
    readTime: "6 min read",
    themeFrom: "#00A260",
    themeTo: "#0057FF",
    accent: "#EDD500",
    tagLabel: "FEATURE",
    teams: ["IND", "CSK"]
  }
];
