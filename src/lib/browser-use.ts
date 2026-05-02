import "server-only";

import { BrowserUse } from "browser-use-sdk/v3";
import { readEnvFromProject } from "@/lib/env-helpers";

export function getBrowserUseApiKey() {
  const fromEnv = process.env.BROWSER_USE_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  return readEnvFromProject("BROWSER_USE_API_KEY")?.trim();
}

export function getBrowserUseClient() {
  const apiKey = getBrowserUseApiKey();
  if (!apiKey) {
    throw new Error("BROWSER_USE_API_KEY is not configured.");
  }

  return new BrowserUse({ apiKey });
}

export function hasBrowserUseKey() {
  return Boolean(getBrowserUseApiKey());
}
