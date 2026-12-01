# OmniMCP

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-339933.svg)](https://nodejs.org/)
[![CI](https://github.com/1nsharma-labs/omnimcp/actions/workflows/ci.yml/badge.svg)](https://github.com/1nsharma-labs/omnimcp/actions/workflows/ci.yml)
[![Fund](https://img.shields.io/badge/Sponsor-Polar.sh-7C3AED.svg)](https://polar.sh/1nsharma-labs)

> Zero-dependency Universal Model Context Protocol (MCP) Hub uniting **Workspace Intelligence**, **Desktop OS Telemetry**, **Android ADB Automation**, and a **Persistent SQLite Memory Mesh** over `stdio` and HTTP JSON-RPC.

## Architecture

```mermaid
flowchart LR
    C["Claude Desktop / Cursor / CLI"] -->|"JSON-RPC 2.0 (stdio / HTTP)"| R["OmniMCP Protocol Router"]
    R --> W["Workspace Explorer<br/>(tree, search, token budget)"]
    R --> D["Desktop System<br/>(OS telemetry, notifications)"]
    R --> M["Android ADB Driver<br/>(devices, tap, type, screencap)"]
    R --> S["SQLite Memory Mesh<br/>(persistent agent recall)"]
```

## Key Features

- **Dual Transport:** Standard `stdio` mode (`omnimcp stdio`) for MCP clients plus HTTP `/mcp` + interactive playground UI (`omnimcp serve` on `:9090`).
- **Workspace Intelligence:** `.gitignore`-aware directory trees, regex codebase search, and context-window token budgeting.
- **Persistent Agent Memory:** Native Node.js SQLite (`node:sqlite`) key-value & keyword recall across agent runs.
- **Real ADB Device Control:** Safe `execFileSync('adb', ...)` integration for attached Android devices and emulators (fail-closed when no device is attached).

## 30-Second Quickstart

```bash
git clone https://github.com/1nsharma-labs/omnimcp.git
cd omnimcp

# Launch MCP JSON-RPC over stdio (for Claude Desktop / Cursor)
npm run stdio

# Or launch HTTP server & web playground (:9090)
npm start
```

## Development

```bash
npm run build
npm run lint
npm test
```

## License

[MIT](./LICENSE) © 2026 [1nsharma-labs](https://github.com/1nsharma-labs)
