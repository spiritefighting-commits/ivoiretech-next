"use client";
import { createContext, useContext } from "react";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/site";

const Ctx = createContext<Settings>(DEFAULT_SETTINGS);

export function SettingsProvider({ value, children }: { value: Settings; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
