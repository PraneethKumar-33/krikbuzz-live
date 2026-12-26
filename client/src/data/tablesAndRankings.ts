export interface WtcStanding {
  rank: number;
  team: string;
  short: string;
  matches: number;
  won: number;
  lost: number;
  drawn: number;
  points: number;
  pct: number;
  form: Array<"W" | "L" | "D">;
}

export interface LeagueStanding {
  rank: number;
  team: string;
  short: string;
  matches: number;
  won: number;
  lost: number;
  nr: number;
  points: number;
  nrr: string;
  form: Array<"W" | "L">;
  qualified?: boolean;
}

export interface PlayerRankingEntry {
  rank: number;
  name: string;
  team: string;
  short: string;
  rating: number;
  delta: number; // +1 up, -1 down, 0 unchanged
}

export type StandingKey = "wtc" | "ipl" | "bbl" | "sa20" | "wpl";
export type RankingFormat = "test" | "odi" | "t20i";
export type RankingCategory = "batting" | "bowling" | "allrounder";
export type RankingGender = "men" | "women";

export const WTC_TABLE: WtcStanding[] = [
  { rank: 1, team: "South Africa", short: "SA", matches: 12, won: 8, lost: 3, drawn: 1, points: 100, pct: 69.44, form: ["W", "W", "W", "W", "W"] },
  { rank: 2, team: "Australia", short: "AUS", matches: 16, won: 10, lost: 4, drawn: 2, points: 122, pct: 63.54, form: ["W", "W", "D", "W", "L"] },
  { rank: 3, team: "India", short: "IND", matches: 17, won: 9, lost: 6, drawn: 2, points: 114, pct: 55.88, form: ["L", "W", "D", "L", "W"] },
  { rank: 4, team: "New Zealand", short: "NZ", matches: 14, won: 7, lost: 7, drawn: 0, points: 81, pct: 48.21, form: ["W", "W", "W", "L", "L"] },
  { rank: 5, team: "England", short: "ENG", matches: 19, won: 9, lost: 9, drawn: 1, points: 105, pct: 46.05, form: ["W", "L", "W", "L", "W"] },
  { rank: 6, team: "Sri Lanka", short: "SL", matches: 11, won: 5, lost: 6, drawn: 0, points: 60, pct: 45.45, form: ["W", "W", "L", "L", "W"] },
  { rank: 7, team: "Bangladesh", short: "BAN", matches: 12, won: 4, lost: 8, drawn: 0, points: 45, pct: 31.25, form: ["L", "W", "L", "L", "L"] },
  { rank: 8, team: "Pakistan", short: "PAK", matches: 12, won: 4, lost: 8, drawn: 0, points: 44, pct: 30.56, form: ["L", "W", "W", "L", "L"] },
  { rank: 9, team: "West Indies", short: "WI", matches: 11, won: 2, lost: 7, drawn: 2, points: 28, pct: 21.21, form: ["L", "L", "D", "L", "W"] }
];

export const LEAGUE_TABLES: Record<"ipl" | "bbl" | "sa20" | "wpl", { title: string; subtitle: string; qualifyTop: number; rows: LeagueStanding[] }> = {
  ipl: {
    title: "TATA IPL Points Table",
    subtitle: "Top 4 qualify for Playoffs · Demo snapshot",
    qualifyTop: 4,
    rows: [
      { rank: 1, team: "Royal Challengers Bengaluru", short: "RCB", matches: 12, won: 9, lost: 3, nr: 0, points: 18, nrr: "+1.182", form: ["W", "W", "L", "W", "W"], qualified: true },
      { rank: 2, team: "Mumbai Indians", short: "MI", matches: 12, won: 8, lost: 4, nr: 0, points: 16, nrr: "+0.944", form: ["W", "W", "W", "W", "L"], qualified: true },
      { rank: 3, team: "Kolkata Knight Riders", short: "KKR", matches: 12, won: 8, lost: 4, nr: 0, points: 16, nrr: "+0.625", form: ["W", "L", "W", "W", "W"], qualified: true },
      { rank: 4, team: "Gujarat Titans", short: "GT", matches: 12, won: 7, lost: 5, nr: 0, points: 14, nrr: "+0.391", form: ["L", "W", "W", "L", "W"] },
      { rank: 5, team: "Punjab Kings", short: "PBKS", matches: 12, won: 7, lost: 5, nr: 0, points: 14, nrr: "+0.184", form: ["W", "L", "W", "W", "L"] },
      { rank: 6, team: "Delhi Capitals", short: "DC", matches: 12, won: 6, lost: 6, nr: 0, points: 12, nrr: "-0.042", form: ["L", "W", "L", "W", "L"] },
      { rank: 7, team: "Chennai Super Kings", short: "CSK", matches: 12, won: 5, lost: 7, nr: 0, points: 10, nrr: "-0.195", form: ["L", "L", "W", "L", "W"] },
      { rank: 8, team: "Sunrisers Hyderabad", short: "SRH", matches: 12, won: 5, lost: 7, nr: 0, points: 10, nrr: "-0.340", form: ["W", "L", "L", "W", "L"] },
      { rank: 9, team: "Lucknow Super Giants", short: "LSG", matches: 12, won: 4, lost: 8, nr: 0, points: 8, nrr: "-0.618", form: ["L", "L", "W", "L", "L"] },
      { rank: 10, team: "Rajasthan Royals", short: "RR", matches: 12, won: 3, lost: 9, nr: 0, points: 6, nrr: "-0.885", form: ["L", "L", "L", "W", "L"] }
    ]
  },
  bbl: {
    title: "KFC Big Bash League Table",
    subtitle: "Top 4 advance to Finals · Demo snapshot",
    qualifyTop: 4,
    rows: [
      { rank: 1, team: "Hobart Hurricanes", short: "HUR", matches: 10, won: 7, lost: 2, nr: 1, points: 15, nrr: "+0.822", form: ["W", "W", "W", "W", "L"], qualified: true },
      { rank: 2, team: "Sydney Sixers", short: "SIX", matches: 10, won: 6, lost: 3, nr: 1, points: 13, nrr: "+0.495", form: ["W", "L", "W", "W", "W"], qualified: true },
      { rank: 3, team: "Sydney Thunder", short: "THU", matches: 10, won: 5, lost: 4, nr: 1, points: 11, nrr: "+0.214", form: ["L", "W", "W", "L", "W"] },
      { rank: 4, team: "Perth Scorchers", short: "SCO", matches: 10, won: 5, lost: 5, nr: 0, points: 10, nrr: "+0.105", form: ["W", "L", "L", "W", "W"] },
      { rank: 5, team: "Melbourne Stars", short: "STA", matches: 10, won: 5, lost: 5, nr: 0, points: 10, nrr: "-0.088", form: ["W", "W", "L", "W", "L"] },
      { rank: 6, team: "Brisbane Heat", short: "HEA", matches: 10, won: 4, lost: 5, nr: 1, points: 9, nrr: "-0.264", form: ["L", "W", "L", "L", "W"] },
      { rank: 7, team: "Melbourne Renegades", short: "REN", matches: 10, won: 4, lost: 6, nr: 0, points: 8, nrr: "-0.412", form: ["L", "L", "W", "L", "W"] },
      { rank: 8, team: "Adelaide Strikers", short: "STR", matches: 10, won: 3, lost: 7, nr: 0, points: 6, nrr: "-0.655", form: ["L", "W", "L", "L", "L"] }
    ]
  },
  sa20: {
    title: "Betway SA20 Points Table",
    subtitle: "Top 4 reach Playoffs · Demo snapshot",
    qualifyTop: 4,
    rows: [
      { rank: 1, team: "MI Cape Town", short: "MICT", matches: 10, won: 7, lost: 2, nr: 1, points: 35, nrr: "+1.340", form: ["W", "W", "W", "W", "L"], qualified: true },
      { rank: 2, team: "Paarl Royals", short: "PR", matches: 10, won: 7, lost: 3, nr: 0, points: 28, nrr: "+0.542", form: ["W", "W", "L", "W", "W"], qualified: true },
      { rank: 3, team: "Sunrisers Eastern Cape", short: "SEC", matches: 10, won: 5, lost: 5, nr: 0, points: 24, nrr: "+0.285", form: ["L", "W", "W", "L", "W"] },
      { rank: 4, team: "Joburg Super Kings", short: "JSK", matches: 10, won: 4, lost: 5, nr: 1, points: 19, nrr: "-0.068", form: ["W", "L", "W", "L", "L"] },
      { rank: 5, team: "Pretoria Capitals", short: "PC", matches: 10, won: 3, lost: 6, nr: 1, points: 14, nrr: "-0.481", form: ["L", "L", "W", "L", "L"] },
      { rank: 6, team: "Durban's Super Giants", short: "DSG", matches: 10, won: 2, lost: 7, nr: 1, points: 11, nrr: "-0.912", form: ["L", "L", "L", "W", "L"] }
    ]
  },
  wpl: {
    title: "WPL Standings (Women's Premier League)",
    subtitle: "Top 3 reach Knockouts · Demo snapshot",
    qualifyTop: 3,
    rows: [
      { rank: 1, team: "Mumbai Indians Women", short: "MI", matches: 8, won: 6, lost: 2, nr: 0, points: 12, nrr: "+0.892", form: ["W", "W", "L", "W", "W"], qualified: true },
      { rank: 2, team: "Delhi Capitals Women", short: "DC", matches: 8, won: 5, lost: 3, nr: 0, points: 10, nrr: "+0.448", form: ["W", "L", "W", "W", "L"], qualified: true },
      { rank: 3, team: "Royal Challengers Bengaluru W", short: "RCB", matches: 8, won: 5, lost: 3, nr: 0, points: 10, nrr: "+0.291", form: ["L", "W", "W", "W", "L"] },
      { rank: 4, team: "UP Warriorz", short: "UPW", matches: 8, won: 2, lost: 6, nr: 0, points: 4, nrr: "-0.514", form: ["L", "L", "W", "L", "L"] },
      { rank: 5, team: "Gujarat Giants", short: "GG", matches: 8, won: 2, lost: 6, nr: 0, points: 4, nrr: "-0.785", form: ["W", "L", "L", "L", "L"] }
    ]
  }
};

export const PLAYER_RANKINGS: Record<RankingGender, Record<RankingFormat, Record<RankingCategory, PlayerRankingEntry[]>>> = {
  men: {
    test: {
      batting: [
        { rank: 1, name: "Joe Root", team: "England", short: "ENG", rating: 895, delta: 0 },
        { rank: 2, name: "Harry Brook", team: "England", short: "ENG", rating: 876, delta: 1 },
        { rank: 3, name: "Kane Williamson", team: "New Zealand", short: "NZ", rating: 867, delta: -1 },
        { rank: 4, name: "Yashasvi Jaiswal", team: "India", short: "IND", rating: 847, delta: 1 },
        { rank: 5, name: "Travis Head", team: "Australia", short: "AUS", rating: 825, delta: 2 },
        { rank: 6, name: "Rishabh Pant", team: "India", short: "IND", rating: 789, delta: -1 },
        { rank: 7, name: "Daryl Mitchell", team: "New Zealand", short: "NZ", rating: 758, delta: 0 }
      ],
      bowling: [
        { rank: 1, name: "Jasprit Bumrah", team: "India", short: "IND", rating: 908, delta: 0 },
        { rank: 2, name: "Kagiso Rabada", team: "South Africa", short: "SA", rating: 856, delta: 0 },
        { rank: 3, name: "Pat Cummins", team: "Australia", short: "AUS", rating: 841, delta: 1 },
        { rank: 4, name: "Josh Hazlewood", team: "Australia", short: "AUS", rating: 829, delta: -1 },
        { rank: 5, name: "Ravindra Jadeja", team: "India", short: "IND", rating: 784, delta: 0 },
        { rank: 6, name: "Mitchell Starc", team: "Australia", short: "AUS", rating: 762, delta: 1 },
        { rank: 7, name: "Marco Jansen", team: "South Africa", short: "SA", rating: 749, delta: 2 }
      ],
      allrounder: [
        { rank: 1, name: "Ravindra Jadeja", team: "India", short: "IND", rating: 400, delta: 0 },
        { rank: 2, name: "Marco Jansen", team: "South Africa", short: "SA", rating: 326, delta: 1 },
        { rank: 3, name: "Ben Stokes", team: "England", short: "ENG", rating: 312, delta: -1 },
        { rank: 4, name: "Pat Cummins", team: "Australia", short: "AUS", rating: 294, delta: 0 },
        { rank: 5, name: "Axar Patel", team: "India", short: "IND", rating: 281, delta: 1 }
      ]
    },
    odi: {
      batting: [
        { rank: 1, name: "Rohit Sharma", team: "India", short: "IND", rating: 765, delta: 1 },
        { rank: 2, name: "Virat Kohli", team: "India", short: "IND", rating: 752, delta: 0 },
        { rank: 3, name: "Harry Brook", team: "England", short: "ENG", rating: 738, delta: 2 },
        { rank: 4, name: "Daryl Mitchell", team: "New Zealand", short: "NZ", rating: 721, delta: -1 },
        { rank: 5, name: "Heinrich Klaasen", team: "South Africa", short: "SA", rating: 714, delta: 0 },
        { rank: 6, name: "Travis Head", team: "Australia", short: "AUS", rating: 702, delta: 1 },
        { rank: 7, name: "Jos Buttler", team: "England", short: "ENG", rating: 689, delta: -1 }
      ],
      bowling: [
        { rank: 1, name: "Kuldeep Yadav", team: "India", short: "IND", rating: 712, delta: 1 },
        { rank: 2, name: "Jasprit Bumrah", team: "India", short: "IND", rating: 704, delta: 0 },
        { rank: 3, name: "Keshav Maharaj", team: "South Africa", short: "SA", rating: 688, delta: -1 },
        { rank: 4, name: "Mitchell Starc", team: "Australia", short: "AUS", rating: 672, delta: 2 },
        { rank: 5, name: "Josh Hazlewood", team: "Australia", short: "AUS", rating: 661, delta: 0 },
        { rank: 6, name: "Adam Zampa", team: "Australia", short: "AUS", rating: 649, delta: -1 },
        { rank: 7, name: "Trent Boult", team: "New Zealand", short: "NZ", rating: 634, delta: 0 }
      ],
      allrounder: [
        { rank: 1, name: "Ravindra Jadeja", team: "India", short: "IND", rating: 318, delta: 0 },
        { rank: 2, name: "Glenn Maxwell", team: "Australia", short: "AUS", rating: 292, delta: 1 },
        { rank: 3, name: "Mitchell Santner", team: "New Zealand", short: "NZ", rating: 279, delta: -1 },
        { rank: 4, name: "Hardik Pandya", team: "India", short: "IND", rating: 271, delta: 2 },
        { rank: 5, name: "Marco Jansen", team: "South Africa", short: "SA", rating: 256, delta: 0 }
      ]
    },
    t20i: {
      batting: [
        { rank: 1, name: "Travis Head", team: "Australia", short: "AUS", rating: 856, delta: 0 },
        { rank: 2, name: "Phil Salt", team: "England", short: "ENG", rating: 829, delta: 1 },
        { rank: 3, name: "Suryakumar Yadav", team: "India", short: "IND", rating: 804, delta: -1 },
        { rank: 4, name: "Jos Buttler", team: "England", short: "ENG", rating: 782, delta: 0 },
        { rank: 5, name: "Yashasvi Jaiswal", team: "India", short: "IND", rating: 749, delta: 2 },
        { rank: 6, name: "Heinrich Klaasen", team: "South Africa", short: "SA", rating: 724, delta: 0 },
        { rank: 7, name: "Glenn Phillips", team: "New Zealand", short: "NZ", rating: 701, delta: -1 }
      ],
      bowling: [
        { rank: 1, name: "Adil Rashid", team: "England", short: "ENG", rating: 718, delta: 0 },
        { rank: 2, name: "Arshdeep Singh", team: "India", short: "IND", rating: 702, delta: 2 },
        { rank: 3, name: "Adam Zampa", team: "Australia", short: "AUS", rating: 691, delta: -1 },
        { rank: 4, name: "Varun Chakaravarthy", team: "India", short: "IND", rating: 678, delta: 3 },
        { rank: 5, name: "Axar Patel", team: "India", short: "IND", rating: 662, delta: 0 },
        { rank: 6, name: "Kagiso Rabada", team: "South Africa", short: "SA", rating: 644, delta: -1 },
        { rank: 7, name: "Jofra Archer", team: "England", short: "ENG", rating: 632, delta: 1 }
      ],
      allrounder: [
        { rank: 1, name: "Hardik Pandya", team: "India", short: "IND", rating: 255, delta: 0 },
        { rank: 2, name: "Marcus Stoinis", team: "Australia", short: "AUS", rating: 234, delta: 1 },
        { rank: 3, name: "Liam Livingstone", team: "England", short: "ENG", rating: 221, delta: -1 },
        { rank: 4, name: "Axar Patel", team: "India", short: "IND", rating: 212, delta: 2 },
        { rank: 5, name: "Aiden Markram", team: "South Africa", short: "SA", rating: 198, delta: 0 }
      ]
    }
  },
  women: {
    test: {
      batting: [
        { rank: 1, name: "Nat Sciver-Brunt", team: "England Women", short: "ENG-W", rating: 778, delta: 0 },
        { rank: 2, name: "Laura Wolvaardt", team: "South Africa Women", short: "SA-W", rating: 742, delta: 1 },
        { rank: 3, name: "Ellyse Perry", team: "Australia Women", short: "AUS-W", rating: 729, delta: -1 },
        { rank: 4, name: "Smriti Mandhana", team: "India Women", short: "IND-W", rating: 711, delta: 2 },
        { rank: 5, name: "Beth Mooney", team: "Australia Women", short: "AUS-W", rating: 695, delta: 0 }
      ],
      bowling: [
        { rank: 1, name: "Sophie Ecclestone", team: "England Women", short: "ENG-W", rating: 814, delta: 0 },
        { rank: 2, name: "Ashleigh Gardner", team: "Australia Women", short: "AUS-W", rating: 772, delta: 1 },
        { rank: 3, name: "Deepti Sharma", team: "India Women", short: "IND-W", rating: 746, delta: 0 },
        { rank: 4, name: "Marizanne Kapp", team: "South Africa Women", short: "SA-W", rating: 721, delta: -1 },
        { rank: 5, name: "Megan Schutt", team: "Australia Women", short: "AUS-W", rating: 698, delta: 0 }
      ],
      allrounder: [
        { rank: 1, name: "Ashleigh Gardner", team: "Australia Women", short: "AUS-W", rating: 412, delta: 0 },
        { rank: 2, name: "Marizanne Kapp", team: "South Africa Women", short: "SA-W", rating: 391, delta: 0 },
        { rank: 3, name: "Nat Sciver-Brunt", team: "England Women", short: "ENG-W", rating: 378, delta: 1 },
        { rank: 4, name: "Deepti Sharma", team: "India Women", short: "IND-W", rating: 364, delta: -1 }
      ]
    },
    odi: {
      batting: [
        { rank: 1, name: "Laura Wolvaardt", team: "South Africa Women", short: "SA-W", rating: 786, delta: 0 },
        { rank: 2, name: "Smriti Mandhana", team: "India Women", short: "IND-W", rating: 769, delta: 1 },
        { rank: 3, name: "Nat Sciver-Brunt", team: "England Women", short: "ENG-W", rating: 754, delta: -1 },
        { rank: 4, name: "Beth Mooney", team: "Australia Women", short: "AUS-W", rating: 731, delta: 0 },
        { rank: 5, name: "Harmanpreet Kaur", team: "India Women", short: "IND-W", rating: 698, delta: 2 },
        { rank: 6, name: "Ellyse Perry", team: "Australia Women", short: "AUS-W", rating: 684, delta: 0 }
      ],
      bowling: [
        { rank: 1, name: "Sophie Ecclestone", team: "England Women", short: "ENG-W", rating: 782, delta: 0 },
        { rank: 2, name: "Megan Schutt", team: "Australia Women", short: "AUS-W", rating: 724, delta: 1 },
        { rank: 3, name: "Ashleigh Gardner", team: "Australia Women", short: "AUS-W", rating: 709, delta: -1 },
        { rank: 4, name: "Deepti Sharma", team: "India Women", short: "IND-W", rating: 692, delta: 0 },
        { rank: 5, name: "Marizanne Kapp", team: "South Africa Women", short: "SA-W", rating: 681, delta: 1 }
      ],
      allrounder: [
        { rank: 1, name: "Marizanne Kapp", team: "South Africa Women", short: "SA-W", rating: 398, delta: 0 },
        { rank: 2, name: "Ashleigh Gardner", team: "Australia Women", short: "AUS-W", rating: 382, delta: 1 },
        { rank: 3, name: "Nat Sciver-Brunt", team: "England Women", short: "ENG-W", rating: 369, delta: -1 },
        { rank: 4, name: "Deepti Sharma", team: "India Women", short: "IND-W", rating: 356, delta: 0 }
      ]
    },
    t20i: {
      batting: [
        { rank: 1, name: "Beth Mooney", team: "Australia Women", short: "AUS-W", rating: 764, delta: 0 },
        { rank: 2, name: "Smriti Mandhana", team: "India Women", short: "IND-W", rating: 749, delta: 1 },
        { rank: 3, name: "Tahlia McGrath", team: "Australia Women", short: "AUS-W", rating: 728, delta: -1 },
        { rank: 4, name: "Laura Wolvaardt", team: "South Africa Women", short: "SA-W", rating: 716, delta: 0 },
        { rank: 5, name: "Danni Wyatt-Hodge", team: "England Women", short: "ENG-W", rating: 698, delta: 1 },
        { rank: 6, name: "Shafali Verma", team: "India Women", short: "IND-W", rating: 681, delta: 0 }
      ],
      bowling: [
        { rank: 1, name: "Sophie Ecclestone", team: "England Women", short: "ENG-W", rating: 768, delta: 0 },
        { rank: 2, name: "Deepti Sharma", team: "India Women", short: "IND-W", rating: 742, delta: 1 },
        { rank: 3, name: "Nonkululeko Mlaba", team: "South Africa Women", short: "SA-W", rating: 721, delta: 2 },
        { rank: 4, name: "Megan Schutt", team: "Australia Women", short: "AUS-W", rating: 705, delta: -1 },
        { rank: 5, name: "Renuka Singh", team: "India Women", short: "IND-W", rating: 694, delta: 0 }
      ],
      allrounder: [
        { rank: 1, name: "Ashleigh Gardner", team: "Australia Women", short: "AUS-W", rating: 392, delta: 0 },
        { rank: 2, name: "Deepti Sharma", team: "India Women", short: "IND-W", rating: 374, delta: 1 },
        { rank: 3, name: "Amelia Kerr", team: "New Zealand Women", short: "NZ-W", rating: 358, delta: -1 },
        { rank: 4, name: "Nat Sciver-Brunt", team: "England Women", short: "ENG-W", rating: 344, delta: 0 }
      ]
    }
  }
};
