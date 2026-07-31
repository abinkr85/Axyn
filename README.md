# Local AI Coding Agent

> Autonomous, privacy-first, developer assistant designed to execute complex software engineering workflows locally on developer workstations.

## System Architecture

See the official [Phase 1 System Architecture & Production Blueprint](./docs/architecture/phase-1-blueprint.md) for full technical specifications.

## Monorepo Packages

- `packages/core`: Core domain logic, agent orchestrator, security policies, context management, memory subsystem, and application ports.
- `packages/infrastructure`: External adapters (Ollama, Tree-Sitter, Qdrant, SQLite, Docker runner, Whisper/Kokoro audio).
- `packages/plugin-sdk`: Software Development Kit for 3rd-party agent plugins.
- `packages/desktop-ui`: Tauri + React desktop presentation layer.

## Setup & Getting Started

### Prerequisites

- **Node.js**: `>= 22.0.0`
- **pnpm**: `>= 9.0.0`
- **Ollama**: Running locally with `qwen2.5-coder:14b` model pulled (`ollama pull qwen2.5-coder:14b`).

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd ai-agent

# Install dependencies
pnpm install

# Build all workspace packages
pnpm build
```

## Development Roadmap

- [x] **Phase 1:** System Architecture & Production Blueprint
- [ ] **Phase 2:** Core Engine & Tool Sandboxing
- [ ] **Phase 3:** AST RAG Engine & Vector Memory
- [ ] **Phase 4:** Multimodal Voice & Browser System
- [ ] **Phase 5:** Plugin SDK & Extensibility Framework
- [ ] **Phase 6:** UI Polish, Hardening & Desktop Release

## License

MIT License.
