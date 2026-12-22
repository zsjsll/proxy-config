import type { Airport } from "./clash-config"

declare module "./clash-config.d.ts" {
  type ProxyProviders = Record<string, Airport>
}

declare global {
  type ProxyProviders = ClashConfig.ProxyProviders
}
