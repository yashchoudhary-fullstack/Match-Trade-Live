export interface Team {
  name: string;
  shortName: string;
  flag: string;
}

export interface BatsmanScore {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissal?: string;
}

export interface BowlerScore {
  name: string;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
}

export interface Innings {
  team: Team;
  score: number;
  wickets: number;
  overs: number;
  runRate: number;
  batsmen: BatsmanScore[];
  bowlers: BowlerScore[];
}

export interface Match {
  id: string;
  status: "live" | "upcoming" | "completed";
  matchType: string;
  venue: string;
  teamA: Team;
  teamB: Team;
  currentInnings: number;
  innings: Innings[];
  toss?: string;
  result?: string;
  startTime: string;
  lastBall?: string;
  recentBalls?: string[];
}

export interface TradeOption {
  id: string;
  matchId: string;
  question: string;
  category: string;
  yesPrice: number;
  noPrice: number;
  yesQty: number;
  noQty: number;
  expiresAt: string;
  isResolved: boolean;
  result?: "yes" | "no";
}

export const sampleMatches: Match[] = [
  {
    id: "m1",
    status: "live",
    matchType: "T20I",
    venue: "Wankhede Stadium, Mumbai",
    teamA: { name: "India", shortName: "IND", flag: "IN" },
    teamB: { name: "Australia", shortName: "AUS", flag: "AU" },
    currentInnings: 1,
    toss: "India won the toss and elected to bat",
    startTime: new Date().toISOString(),
    lastBall: "4",
    recentBalls: ["1", "0", "4", "6", "W", "2", "1", "4", "0", "1", "6", "2"],
    innings: [
      {
        team: { name: "India", shortName: "IND", flag: "IN" },
        score: 142,
        wickets: 3,
        overs: 14.2,
        runRate: 9.91,
        batsmen: [
          { name: "V Kohli", runs: 67, balls: 42, fours: 6, sixes: 3, isOut: false },
          { name: "S Iyer", runs: 28, balls: 19, fours: 2, sixes: 1, isOut: false },
          { name: "R Sharma", runs: 34, balls: 22, fours: 4, sixes: 2, isOut: true, dismissal: "c Smith b Starc" },
          { name: "S Gill", runs: 8, balls: 11, fours: 1, sixes: 0, isOut: true, dismissal: "b Zampa" },
          { name: "KL Rahul", runs: 2, balls: 5, fours: 0, sixes: 0, isOut: true, dismissal: "lbw b Hazlewood" },
        ],
        bowlers: [
          { name: "M Starc", overs: 3, maidens: 0, runs: 32, wickets: 1 },
          { name: "J Hazlewood", overs: 3, maidens: 0, runs: 28, wickets: 1 },
          { name: "A Zampa", overs: 4, maidens: 0, runs: 38, wickets: 1 },
          { name: "P Cummins", overs: 2.2, maidens: 0, runs: 22, wickets: 0 },
          { name: "M Marsh", overs: 2, maidens: 0, runs: 20, wickets: 0 },
        ],
      },
    ],
  },
  {
    id: "m2",
    status: "live",
    matchType: "ODI",
    venue: "Lord's, London",
    teamA: { name: "England", shortName: "ENG", flag: "GB" },
    teamB: { name: "South Africa", shortName: "SA", flag: "ZA" },
    currentInnings: 2,
    toss: "England won the toss and elected to bat",
    startTime: new Date().toISOString(),
    lastBall: "1",
    recentBalls: ["0", "1", "2", "0", "4", "1", "0", "1", "W", "0", "1", "2"],
    innings: [
      {
        team: { name: "England", shortName: "ENG", flag: "GB" },
        score: 287,
        wickets: 10,
        overs: 48.3,
        runRate: 5.92,
        batsmen: [
          { name: "J Root", runs: 89, balls: 102, fours: 8, sixes: 1, isOut: true, dismissal: "c de Kock b Rabada" },
          { name: "B Stokes", runs: 67, balls: 71, fours: 5, sixes: 3, isOut: true, dismissal: "b Nortje" },
        ],
        bowlers: [
          { name: "K Rabada", overs: 10, maidens: 1, runs: 52, wickets: 3 },
          { name: "A Nortje", overs: 10, maidens: 0, runs: 58, wickets: 2 },
        ],
      },
      {
        team: { name: "South Africa", shortName: "SA", flag: "ZA" },
        score: 198,
        wickets: 5,
        overs: 34.1,
        runRate: 5.79,
        batsmen: [
          { name: "Q de Kock", runs: 72, balls: 68, fours: 8, sixes: 2, isOut: false },
          { name: "D Miller", runs: 41, balls: 38, fours: 3, sixes: 2, isOut: false },
        ],
        bowlers: [
          { name: "J Archer", overs: 7, maidens: 0, runs: 38, wickets: 2 },
          { name: "M Wood", overs: 7.1, maidens: 0, runs: 42, wickets: 1 },
        ],
      },
    ],
  },
  {
    id: "m3",
    status: "live",
    matchType: "T20I",
    venue: "Eden Gardens, Kolkata",
    teamA: { name: "Pakistan", shortName: "PAK", flag: "PK" },
    teamB: { name: "New Zealand", shortName: "NZ", flag: "NZ" },
    currentInnings: 1,
    toss: "Pakistan won the toss and elected to bat",
    startTime: new Date().toISOString(),
    lastBall: "6",
    recentBalls: ["6", "4", "1", "0", "2", "1", "4", "0", "W", "1", "2", "6"],
    innings: [
      {
        team: { name: "Pakistan", shortName: "PAK", flag: "PK" },
        score: 89,
        wickets: 2,
        overs: 9.4,
        runRate: 9.21,
        batsmen: [
          { name: "B Azam", runs: 45, balls: 30, fours: 4, sixes: 2, isOut: false },
          { name: "M Rizwan", runs: 31, balls: 24, fours: 3, sixes: 1, isOut: false },
        ],
        bowlers: [
          { name: "T Boult", overs: 3, maidens: 0, runs: 24, wickets: 1 },
          { name: "T Southee", overs: 2.4, maidens: 0, runs: 28, wickets: 1 },
          { name: "M Santner", overs: 2, maidens: 0, runs: 18, wickets: 0 },
          { name: "I Sodhi", overs: 2, maidens: 0, runs: 17, wickets: 0 },
        ],
      },
    ],
  },
  {
    id: "m4",
    status: "upcoming",
    matchType: "T20I",
    venue: "MCG, Melbourne",
    teamA: { name: "Australia", shortName: "AUS", flag: "AU" },
    teamB: { name: "West Indies", shortName: "WI", flag: "WI" },
    currentInnings: 0,
    startTime: new Date(Date.now() + 3600000 * 3).toISOString(),
    innings: [],
  },
  {
    id: "m5",
    status: "upcoming",
    matchType: "ODI",
    venue: "Galle International Stadium",
    teamA: { name: "Sri Lanka", shortName: "SL", flag: "LK" },
    teamB: { name: "Bangladesh", shortName: "BAN", flag: "BD" },
    currentInnings: 0,
    startTime: new Date(Date.now() + 3600000 * 6).toISOString(),
    innings: [],
  },
  {
    id: "m6",
    status: "completed",
    matchType: "T20I",
    venue: "Chinnaswamy Stadium, Bangalore",
    teamA: { name: "India", shortName: "IND", flag: "IN" },
    teamB: { name: "England", shortName: "ENG", flag: "GB" },
    currentInnings: 2,
    toss: "India won the toss and elected to bat",
    result: "India won by 28 runs",
    startTime: new Date(Date.now() - 3600000 * 5).toISOString(),
    innings: [
      {
        team: { name: "India", shortName: "IND", flag: "IN" },
        score: 192,
        wickets: 5,
        overs: 20,
        runRate: 9.6,
        batsmen: [
          { name: "R Sharma", runs: 78, balls: 48, fours: 8, sixes: 4, isOut: true, dismissal: "c Buttler b Archer" },
          { name: "V Kohli", runs: 56, balls: 38, fours: 5, sixes: 2, isOut: false },
        ],
        bowlers: [
          { name: "J Archer", overs: 4, maidens: 0, runs: 36, wickets: 2 },
          { name: "A Rashid", overs: 4, maidens: 0, runs: 42, wickets: 1 },
        ],
      },
      {
        team: { name: "England", shortName: "ENG", flag: "GB" },
        score: 164,
        wickets: 10,
        overs: 19.2,
        runRate: 8.48,
        batsmen: [
          { name: "J Buttler", runs: 52, balls: 36, fours: 4, sixes: 3, isOut: true, dismissal: "c Kohli b Bumrah" },
          { name: "B Stokes", runs: 38, balls: 28, fours: 3, sixes: 2, isOut: true, dismissal: "b Chahal" },
        ],
        bowlers: [
          { name: "J Bumrah", overs: 4, maidens: 1, runs: 22, wickets: 3 },
          { name: "Y Chahal", overs: 4, maidens: 0, runs: 34, wickets: 2 },
        ],
      },
    ],
  },
];

export const sampleTradeOptions: TradeOption[] = [
  {
    id: "t1",
    matchId: "m1",
    question: "India will win this match",
    category: "Match Winner",
    yesPrice: 6.5,
    noPrice: 3.5,
    yesQty: 12450,
    noQty: 8320,
    expiresAt: new Date(Date.now() + 3600000 * 2).toISOString(),
    isResolved: false,
  },
  {
    id: "t2",
    matchId: "m1",
    question: "India will score 180+ runs",
    category: "Total Runs",
    yesPrice: 5.8,
    noPrice: 4.2,
    yesQty: 9800,
    noQty: 7650,
    expiresAt: new Date(Date.now() + 3600000 * 1.5).toISOString(),
    isResolved: false,
  },
  {
    id: "t3",
    matchId: "m1",
    question: "India will score 50+ runs in first 6 overs",
    category: "Powerplay",
    yesPrice: 7.2,
    noPrice: 2.8,
    yesQty: 14200,
    noQty: 5800,
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    isResolved: false,
  },
  {
    id: "t4",
    matchId: "m1",
    question: "India will score 90+ in first 10 overs",
    category: "10 Overs Score",
    yesPrice: 4.5,
    noPrice: 5.5,
    yesQty: 8900,
    noQty: 10200,
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    isResolved: false,
  },
  {
    id: "t5",
    matchId: "m1",
    question: "India will score 130+ in first 15 overs",
    category: "15 Overs Score",
    yesPrice: 6.0,
    noPrice: 4.0,
    yesQty: 11000,
    noQty: 7200,
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    isResolved: false,
  },
  {
    id: "t6",
    matchId: "m1",
    question: "V Kohli will score 50+ runs",
    category: "Player Performance",
    yesPrice: 7.8,
    noPrice: 2.2,
    yesQty: 18500,
    noQty: 4200,
    expiresAt: new Date(Date.now() + 3600000 * 1.5).toISOString(),
    isResolved: false,
  },
  {
    id: "t7",
    matchId: "m2",
    question: "South Africa will chase 288 successfully",
    category: "Match Winner",
    yesPrice: 4.8,
    noPrice: 5.2,
    yesQty: 9500,
    noQty: 10800,
    expiresAt: new Date(Date.now() + 3600000 * 3).toISOString(),
    isResolved: false,
  },
  {
    id: "t8",
    matchId: "m2",
    question: "Q de Kock will score a century",
    category: "Player Performance",
    yesPrice: 5.5,
    noPrice: 4.5,
    yesQty: 11200,
    noQty: 8900,
    expiresAt: new Date(Date.now() + 3600000 * 2).toISOString(),
    isResolved: false,
  },
  {
    id: "t9",
    matchId: "m3",
    question: "Pakistan will win this match",
    category: "Match Winner",
    yesPrice: 5.5,
    noPrice: 4.5,
    yesQty: 10500,
    noQty: 8700,
    expiresAt: new Date(Date.now() + 3600000 * 2).toISOString(),
    isResolved: false,
  },
  {
    id: "t10",
    matchId: "m3",
    question: "B Azam will score 70+ runs",
    category: "Player Performance",
    yesPrice: 5.0,
    noPrice: 5.0,
    yesQty: 9200,
    noQty: 9100,
    expiresAt: new Date(Date.now() + 3600000 * 1.5).toISOString(),
    isResolved: false,
  },
  {
    id: "t11",
    matchId: "m3",
    question: "Pakistan will score 45+ in first 6 overs",
    category: "Powerplay",
    yesPrice: 6.8,
    noPrice: 3.2,
    yesQty: 13400,
    noQty: 6100,
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    isResolved: false,
  },
  {
    id: "t12",
    matchId: "m3",
    question: "Pakistan will score 170+ total",
    category: "Total Runs",
    yesPrice: 5.2,
    noPrice: 4.8,
    yesQty: 10100,
    noQty: 9400,
    expiresAt: new Date(Date.now() + 3600000 * 1.5).toISOString(),
    isResolved: false,
  },
  {
    id: "t13",
    matchId: "m6",
    question: "India won this match",
    category: "Match Winner",
    yesPrice: 10,
    noPrice: 0,
    yesQty: 25000,
    noQty: 12000,
    expiresAt: new Date(Date.now() - 3600000).toISOString(),
    isResolved: true,
    result: "yes",
  },
];
