import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  USER: "cricktrade_user",
  COINS: "cricktrade_coins",
  TRADES: "cricktrade_trades",
  TRADE_HISTORY: "cricktrade_history",
};

export interface UserData {
  id: string;
  username: string;
  createdAt: string;
}

export interface UserTrade {
  id: string;
  tradeOptionId: string;
  matchId: string;
  question: string;
  side: "yes" | "no";
  quantity: number;
  pricePerUnit: number;
  totalCost: number;
  placedAt: string;
  status: "active" | "won" | "lost";
  payout?: number;
}

export async function getUser(): Promise<UserData | null> {
  const data = await AsyncStorage.getItem(KEYS.USER);
  return data ? JSON.parse(data) : null;
}

export async function setUser(user: UserData): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
}

export async function clearUser(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.USER);
}

export async function getCoins(): Promise<number> {
  const data = await AsyncStorage.getItem(KEYS.COINS);
  return data ? parseInt(data, 10) : 0;
}

export async function setCoins(amount: number): Promise<void> {
  await AsyncStorage.setItem(KEYS.COINS, amount.toString());
}

export async function getTrades(): Promise<UserTrade[]> {
  const data = await AsyncStorage.getItem(KEYS.TRADES);
  return data ? JSON.parse(data) : [];
}

export async function setTrades(trades: UserTrade[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.TRADES, JSON.stringify(trades));
}

export async function addTrade(trade: UserTrade): Promise<void> {
  const trades = await getTrades();
  trades.push(trade);
  await setTrades(trades);
}

export async function getTradeHistory(): Promise<UserTrade[]> {
  const data = await AsyncStorage.getItem(KEYS.TRADE_HISTORY);
  return data ? JSON.parse(data) : [];
}

export async function addToHistory(trade: UserTrade): Promise<void> {
  const history = await getTradeHistory();
  history.unshift(trade);
  await AsyncStorage.setItem(KEYS.TRADE_HISTORY, JSON.stringify(history));
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.USER, KEYS.COINS, KEYS.TRADES, KEYS.TRADE_HISTORY]);
}
