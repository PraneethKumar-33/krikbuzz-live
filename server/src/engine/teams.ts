export interface TeamSquad {
  name: string;
  shortName: string;
  batters: string[];
  bowlers: string[];
}

export const TEAM_A: TeamSquad = {
  name: "Mumbai Mavericks",
  shortName: "MUM",
  batters: [
    "Aarav Sharma",
    "Ishaan Verma",
    "Rohan Kulkarni",
    "Surya Nair",
    "Hardik Desai",
    "Tilak Menon",
    "Kunal Pandya",
    "Rishabh Iyer",
    "Deepak Chahar",
    "Jasprit Rao",
    "Varun Patel"
  ],
  bowlers: [
    "Jasprit Rao",
    "Deepak Chahar",
    "Hardik Desai",
    "Kunal Pandya",
    "Varun Patel"
  ]
};

export const TEAM_B: TeamSquad = {
  name: "Bengaluru Challengers",
  shortName: "BLR",
  batters: [
    "Virat Joshi",
    "Devika? No, Devdutt Rao",
    "Rajat Kapoor",
    "Glenn Maxwellson",
    "Dinesh Menon",
    "Shahbaz Khan",
    "Krunal Shetty",
    "Bhuvneshwar Roy",
    "Yash Thakur",
    "Harshal Gupta",
    "Yuzi Chawla"
  ].map((n) => n.replace("Devika? No, ", "")),
  bowlers: [
    "Bhuvneshwar Roy",
    "Harshal Gupta",
    "Yash Thakur",
    "Yuzi Chawla",
    "Shahbaz Khan"
  ]
};

export const DEMO_MATCH_META = {
  id: "demo",
  title: "Mumbai Mavericks vs Bengaluru Challengers",
  shortTitle: "MUM vs BLR",
  venue: "Wankhede Arena, Mumbai",
  teamA: TEAM_A.name,
  teamAShort: TEAM_A.shortName,
  teamB: TEAM_B.name,
  teamBShort: TEAM_B.shortName
};

export function getSquadForInnings(innings: number): { batting: TeamSquad; bowling: TeamSquad } {
  if (innings === 1) {
    return { batting: TEAM_A, bowling: TEAM_B };
  }
  return { batting: TEAM_B, bowling: TEAM_A };
}
