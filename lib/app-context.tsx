import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from "react";
import * as Crypto from "expo-crypto";
import { sampleMatches, sampleTradeOptions, Match, TradeOption } from "./sample-data";
import * as Store from "./store";
import { UserData, UserTrade } from "./store";

interface AppContextValue {
  user: UserData | null;
  coins: number;
  matches: Match[];
  tradeOptions: TradeOption[];
  userTrades: UserTrade[];
  tradeHistory: UserTrade[];
  isLoading: boolean;
  login: (username: string) => Promise<void>;
  logout: () => Promise<void>;
  placeTrade: (tradeOptionId: string, side: "yes" | "no", quantity: number) => Promise<boolean>;
  earnCoins: (amount: number) => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL_COINS = 100000;

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [coins, setCoins] = useState<number>(0);
  const [userTrades, setUserTrades] = useState<UserTrade[]>([]);
  const [tradeHistory, setTradeHistory] = useState<UserTrade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [matches] = useState<Match[]>(sampleMatches);
  const [tradeOptions] = useState<TradeOption[]>(sampleTradeOptions);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedUser = await Store.getUser();
      if (savedUser) {
        setUser(savedUser);
        const savedCoins = await Store.getCoins();
        setCoins(savedCoins);
        const savedTrades = await Store.getTrades();
        setUserTrades(savedTrades);
        const savedHistory = await Store.getTradeHistory();
        setTradeHistory(savedHistory);
      }
    } catch (e) {
      console.error("Failed to load data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = useCallback(async (username: string) => {
    const newUser: UserData = {
      id: Crypto.randomUUID(),
      username,
      createdAt: new Date().toISOString(),
    };
    await Store.setUser(newUser);
    await Store.setCoins(INITIAL_COINS);
    setUser(newUser);
    setCoins(INITIAL_COINS);
    setUserTrades([]);
    setTradeHistory([]);
  }, []);

  const logout = useCallback(async () => {
    await Store.clearAllData();
    setUser(null);
    setCoins(0);
    setUserTrades([]);
    setTradeHistory([]);
  }, []);

  const placeTrade = useCallback(async (tradeOptionId: string, side: "yes" | "no", quantity: number): Promise<boolean> => {
    const option = tradeOptions.find((t) => t.id === tradeOptionId);
    if (!option) return false;

    const price = side === "yes" ? option.yesPrice : option.noPrice;
    const totalCost = Math.round(price * quantity);

    if (totalCost > coins) return false;

    const trade: UserTrade = {
      id: Crypto.randomUUID(),
      tradeOptionId,
      matchId: option.matchId,
      question: option.question,
      side,
      quantity,
      pricePerUnit: price,
      totalCost,
      placedAt: new Date().toISOString(),
      status: option.isResolved ? (option.result === side ? "won" : "lost") : "active",
      payout: option.isResolved ? (option.result === side ? quantity * 10 : 0) : undefined,
    };

    const newCoins = coins - totalCost;
    await Store.setCoins(newCoins);
    await Store.addTrade(trade);
    setCoins(newCoins);
    setUserTrades((prev) => [...prev, trade]);
    return true;
  }, [coins, tradeOptions]);

  const earnCoins = useCallback(async (amount: number) => {
    const newCoins = coins + amount;
    await Store.setCoins(newCoins);
    setCoins(newCoins);
  }, [coins]);

  const refreshData = useCallback(async () => {
    await loadData();
  }, []);

  const value = useMemo(
    () => ({
      user,
      coins,
      matches,
      tradeOptions,
      userTrades,
      tradeHistory,
      isLoading,
      login,
      logout,
      placeTrade,
      earnCoins,
      refreshData,
    }),
    [user, coins, matches, tradeOptions, userTrades, tradeHistory, isLoading, login, logout, placeTrade, earnCoins, refreshData]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
