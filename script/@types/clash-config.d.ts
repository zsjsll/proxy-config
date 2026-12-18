export interface DefaultConfig {
    "global-anchor":       GlobalAnchor;
    ntp:                   NTP;
    "proxy-providers":     ProxyProviders;
    "mixed-port":          number;
    "socks-port":          number;
    port:                  number;
    "redir-port":          number;
    "tproxy-port":         number;
    "external-controller": string;
    secret:                string;
    "allow-lan":           boolean;
    "bind-address":        string;
    ipv6:                  boolean;
    "unified-delay":       boolean;
    "tcp-concurrent":      boolean;
    "log-level":           string;
    "find-process-mode":   string;
    "disable-keep-alive":  boolean;
    "keep-alive-idle":     number;
    "keep-alive-interval": number;
    profile:               Profile;
    tun:                   Tun;
    sniffer:               Sniffer;
    dns:                   DNS;
    "proxy-groups":        ProxyGroup[];
    rules:                 string[];
    "rule-providers":      { [key: string]: RuleProvider };
}

export interface DNS {
    enable:                    boolean;
    listen:                    string;
    "cache-algorithm":         string;
    ipv6:                      boolean;
    "use-hosts":               boolean;
    "use-system-hosts":        boolean;
    "respect-rules":           boolean;
    "enhanced-mode":           string;
    "fake-ip-range":           string;
    "fake-ip-filter-mode":     string;
    "fake-ip-filter":          string[];
    "nameserver-policy":       NameserverPolicy;
    "default-nameserver":      string[];
    "proxy-server-nameserver": string[];
    "direct-nameserver":       string[];
    nameserver:                string[];
}

export interface NameserverPolicy {
    "rule-set:geosite-ads":   string[];
    "rule-set:custom-reject": string[];
}

export interface GlobalAnchor {
    "proxy-groups":   ProxyGroups;
    "rule-providers": RuleProviders;
}

export interface ProxyGroups {
    "auto-test": AutoTest;
}

export interface AutoTest {
    type:          string;
    tolerance:     number;
    "include-all": boolean;
    interval:      number;
    timeout:       number;
    url:           string;
}

export interface RuleProviders {
    default: Default;
    domain:  Class;
    ip:      Class;
    class:   Class;
}

export interface Class {
    "<<":     Default;
    behavior: Behavior;
    format:   Format;
}

export interface Default {
    type:     DefaultType;
    interval: number;
}

export type DefaultType = "http";

export type Behavior = "classical" | "domain" | "ipcidr";

export type Format = "yaml" | "mrs";

export interface NTP {
    server:            string;
    enable:            boolean;
    port:              number;
    interval:          number;
    "write-to-system": boolean;
}

export interface Profile {
    "store-selected": boolean;
    "store-fake-ip":  boolean;
}

export interface ProxyGroup {
    name:           string;
    type?:          ProxyGroupType;
    proxies?:       string[];
    "include-all"?: boolean;
    "<<"?:          AutoTest;
    hidden?:        boolean;
}

export type ProxyGroupType = "select";

export interface ProxyProviders {
    airport: Airport;
}

export interface Airport {
    url:      string;
    type:     DefaultType;
    interval: number;
    proxy:    string;
}

export interface RuleProvider {
    "<<": Class;
    url:  string;
}

export interface Sniffer {
    enable:                 boolean;
    "override-destination": boolean;
    "force-dns-mapping":    boolean;
    "parse-pure-ip":        boolean;
    sniff:                  Sniff;
    "force-domain":         string[];
    "skip-domain":          string[];
}

export interface Sniff {
    HTTP: HTTP;
    TLS:  Quic;
    QUIC: Quic;
}

export interface HTTP {
    ports: Array<number | string>;
}

export interface Quic {
    ports: number[];
}

export interface Tun {
    enable:                      boolean;
    stack:                       string;
    device:                      string;
    "dns-hijack":                string[];
    "auto-route":                boolean;
    "auto-redirect":             boolean;
    "auto-detect-interface":     boolean;
    "strict-route":              boolean;
    "route-exclude-address-set": string[];
}
