# Phase 1 – System Architecture & Production Blueprint: Local AI Coding Agent

> **Status:** Approved Architecture Specification  
> **Target Version:** v1.0.0 (Phase 1 Blueprint)  
> **Author:** Senior AI Systems Architect & Software Engineering Team  

---

## 1. Project Vision

The **Local AI Coding Agent** is an autonomous, privacy-first, developer assistant designed to execute complex software engineering workflows directly on local developer workstations. It bridges natural language and voice interaction with terminal execution, AST-aware codebase intelligence, file manipulation, and sandboxed execution environments.

### Core Tenets
1. **Local-First & Privacy Preserving:** Zero code or sensitive metadata leaves the user's workstation unless cloud fallback is explicitly enabled by the user.
2. **Modular & Clean Architecture:** Strict adherence to Domain-Driven Design (DDD) and Clean Architecture principles ensuring components (models, tools, vector stores, UI) can be swapped without cascading refactors.
3. **Zero-Trust Tool Execution:** All system mutations (shell commands, file edits, web requests) pass through a security policy engine featuring Human-In-The-Loop (HITL) gates and sandboxed isolation.
4. **Self-Healing Agent Loops:** The agent observes command outputs, compiler errors, and test failures to autonomously iterate and fix code defects.
5. **High-Throughput AST Intelligence:** Context windows are populated using AST-level chunking and hybrid retrieval (dense + sparse reranked), minimizing context bloat and maximizing reasoning accuracy.

---

## 2. Functional Requirements

| ID | Module | Feature Description | Acceptance Criteria |
|---|---|---|---|
| **FR-01** | Code Intelligence | Code Generation, Debugging, Refactoring, Explanation | Multi-file code edits with unified diff generation; syntax validation prior to applying changes. |
| **FR-02** | Terminal Control | Execution of shell commands (bash/zsh/powershell) | Non-blocking background process management, stdout/stderr streaming, command auto-cancellation on timeout. |
| **FR-03** | File Editing | Safe workspace file operations | Atomic file writes, line-range accurate replacements, automated backup/undo snapshotting. |
| **FR-04** | Browser Automation | Dynamic web page navigation & interaction | Headless browser execution, screenshot capture, DOM text extraction, form filling. |
| **FR-05** | Chat Interface | Interactive GUI & CLI interfaces | Markdown rendering, syntax highlighting, diff viewer, token streaming, tool execution cards. |
| **FR-06** | Voice Input | Voice command processing | Real-time speech-to-text (STT) stream parsing using local Whisper models with noise suppression. |
| **FR-07** | Voice Output | Audio response synthesis | Natural voice text-to-speech (TTS) streaming with quick cancel/interrupt on user speech. |
| **FR-08** | Long-Term Memory | Persistent user & project memory | Cross-session memory retrieval for project guidelines, preferences, and past solutions. |
| **FR-09** | AST RAG | Codebase indexing & retrieval | Tree-Sitter based AST chunking, semantic vector search, BM25 keyword matching, reranked context injection. |
| **FR-10** | Code Execution | Isolated code runner | Docker/WASM sandboxed execution environment for running code, tests, and scripts safely. |
| **FR-11** | Web Search | Real-time web knowledge retrieval | Integration with DuckDuckGo / SearXNG API to fetch latest documentation and answers. |
| **FR-12** | Git / GitHub | Version control operations | Git diff analysis, automated commit message generation, branch switching, PR creation via GitHub CLI/API. |
| **FR-13** | Plugin System | Dynamic extension framework | Hot-swappable plugins for custom tools, custom prompts, custom model providers, and custom hooks. |

---

## 3. Non-Functional Requirements

### Performance & Latency Budgets
- **Time to First Token (TTFT):** `< 500 ms` for local 7B-14B models on GPU/NPU; `< 1200 ms` on high-end CPU.
- **RAG Retrieval Latency:** Sub-`150 ms` hybrid search response for codebases up to 100,000 LOC.
- **Voice STT Processing:** Real-time stream transcription with `< 300 ms` end-of-speech latency.
- **UI Responsiveness:** 60 FPS continuous UI thread execution; zero UI freezes during heavy indexing or generation.

### Security & Privacy
- **100% Offline Capability:** Full core functionality available without active internet connection.
- **Sandboxed Execution:** Terminal commands rated high-risk execute within restricted container/process isolation.
- **Secrets Protection:** Automated redaction of tokens, passwords, and private keys from LLM prompts and log outputs.

### Resource Allocation Limits
- **Memory Footprint:** Baseline idle memory consumption `< 800 MB` (excluding loaded LLM VRAM).
- **Disk Footprint:** Core agent binary `< 250 MB`; Vector index storage `< 500 MB` per 100k LOC.

---

## 4. Complete System Architecture

The architecture follows **Clean Architecture** and **Hexagonal (Ports & Adapters)** patterns, enforcing unidirectional dependencies pointing inwards toward the Core Domain Engine.

```mermaid
graph TD
    subgraph Presentation_Layer ["Presentation Layer"]
        GUI["Desktop GUI (Electron / React)"]
        CLI["CLI Terminal Interface"]
        VoiceIO["Voice I/O Engine (Whisper STT / Kokoro TTS)"]
    end

    subgraph Application_Layer ["Application Layer (Orchestration)"]
        Gateway["API & WebSocket Gateway"]
        AgentEngine["Agent Orchestrator (ReAct / Plan-Execute)"]
        ContextManager["Context & Token Window Manager"]
        PluginMgr["Plugin Manager & Lifecycle Host"]
    end

    subgraph Domain_Layer ["Domain Core (Business Logic)"]
        ToolRegistry["Tool Registry & Guard Pipeline"]
        MemorySubsystem["Memory Subsystem (Short / Long Term)"]
        RAGEngine["AST RAG Engine & Reranker"]
        SecurityEngine["Security Policy & HITL Evaluator"]
    end

    subgraph Infrastructure_Layer ["Infrastructure Layer"]
        ModelRunner["Model Runner Adapter (Ollama / llama.cpp / Cloud)"]
        VectorDB["Local Vector Store (Qdrant / Chroma)"]
        RelationalDB["Relational Database (SQLite)"]
        SandboxRuntime["Sandboxed Execution Engine (Docker / Process Jail)"]
        FileSystem["Local File System Watcher"]
        ExternalAPIs["External Adapters (Search / GitHub API)"]
    end

    Presentation_Layer --> Application_Layer
    Application_Layer --> Domain_Layer
    Domain_Layer --> Infrastructure_Layer
```

---

## 5. Component Responsibilities

| Component | Layer | Primary Responsibility | Key Inputs | Key Outputs | Failure Behavior |
|---|---|---|---|---|---|
| **Agent Orchestrator** | Application | Manages execution loops (ReAct/Planner), prompt building, tool selection parsing. | User Prompts, Tool Results | LLM Prompts, Action Tasks | Triggers self-correction loop up to N retries; falls back to user prompt. |
| **Context Manager** | Application | Assembles sliding conversation history, system instructions, RAG chunks within model context limits. | Conversation History, RAG Chunks | Compressed Prompt Payload | Truncates lowest-priority semantic memory items gracefully. |
| **Tool Registry & Guard** | Domain | Registers available tools, enforces JSON Schema validation, and routes execution through permission gates. | Tool Call Request | Authorized Execution Task | Returns structured JSON error to agent for self-repair. |
| **AST RAG Engine** | Domain | Parses code via Tree-Sitter, generates embeddings, performs hybrid vector + BM25 search & reranking. | Workspace Files, Query | Top-K Relevant Code Snippets | Falls back to keyword lexical search if vector store unavailable. |
| **Security Policy Engine** | Domain | Evaluates tool actions against risk rules (HITL check, AST static analysis of code). | Proposed Tool Action | Approval / Rejection Signal | Blocks execution and prompts user via GUI/CLI modal. |
| **Model Runner Adapter** | Infrastructure | Interoperability abstraction for local LLM inference engines (Ollama, llama.cpp, OpenRouter). | Formatted Prompt Payload | Token Stream / Tool Objects | Switches automatically to secondary fallback model. |
| **Sandbox Runtime** | Infrastructure | Executes shell commands and untrusted code within an isolated container or restricted jail environment. | Raw Command String | Process Output (stdout, stderr, exit code) | Terminates process on timeout/OOM; returns log trace to agent. |

---

## 6. User Flow

The sequence diagram illustrates an end-to-end interaction lifecycle covering multimodal input, AST retrieval, decision loops, execution, and synthesis.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as Presentation (GUI / Voice)
    participant Gateway as API Gateway
    participant Agent as Agent Orchestrator
    participant RAG as AST RAG Engine
    participant LLM as Model Runner
    participant Security as Security Engine
    participant Sandbox as Sandbox Runtime

    User->>UI: Submit Prompt (Text or Audio Stream)
    alt Audio Input
        UI->>UI: Process Audio via Whisper STT -> Text
    end
    UI->>Gateway: POST /api/v1/chat (Prompt, SessionID)
    Gateway->>Agent: Process Request
    Agent->>RAG: Retrieve Relevant Context (Query)
    RAG-->>Agent: Return Top-K Reranked Snippets
    Agent->>LLM: Stream Prompt (System, History, RAG, Tool Schemas)
    
    loop ReAct / Execution Loop
        LLM-->>Agent: Return Tool Call Request (e.g. execute_command)
        Agent->>Security: Validate Action (Tool, Args)
        alt High Risk Action (Destructive Command)
            Security->>UI: Prompt User for Confirmation (HITL)
            User-->>Security: User Approves
        end
        Security-->>Agent: Action Authorized
        Agent->>Sandbox: Execute Tool inside Isolation Container
        Sandbox-->>Agent: Return Execution Output (stdout/stderr)
        Agent->>LLM: Reinject Tool Result into Context
    end

    LLM-->>Agent: Final Text Response
    Agent-->>Gateway: Response Stream Complete
    Gateway-->>UI: Stream Markdown Tokens
    alt Voice Output Enabled
        UI->>UI: Synthesize Response via Kokoro TTS -> Play Audio
    end
    UI-->>User: Render Completed Markdown & Diffs
```

---

## 7. AI Agent Workflow

The core reasoning state machine follows an iterative **Plan-Execute-Reflect-Self-Correct** control loop.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> IntentParsing: User Prompt Received
    IntentParsing --> ContextAssembly: Extract Intent & Task Parameters
    ContextAssembly --> Planning: Fetch RAG & Memory
    Planning --> Reasoning: Construct Execution Plan
    
    state Reasoning {
        [*] --> EvaluatingStep
        EvaluatingStep --> RequestingToolCall: Decision: Call Tool
        EvaluatingStep --> FormulatingResponse: Decision: Task Complete
    }

    RequestingToolCall --> SecurityValidation: Action Generated
    
    state SecurityValidation {
        [*] --> CheckPolicy
        CheckPolicy --> Authorized: Low Risk / Approved
        CheckPolicy --> Rejected: High Risk & User Denied
    }

    Authorized --> ExecutingTool: Dispatch to Sandbox
    Rejected --> SelfCorrection: User Rejection Feedback

    ExecutingTool --> EvaluatingOutput: Receive Tool Result
    
    state EvaluatingOutput {
        [*] --> CheckStatus
        CheckStatus --> Reasoning: Success (Next Step)
        CheckStatus --> SelfCorrection: Execution Failed / Non-Zero Exit
    }

    SelfCorrection --> Reasoning: Inject Error Context & Retry Strategy
    FormulatingResponse --> SynthesizingOutput
    SynthesizingOutput --> Idle: Deliver Response to User
```

---

## 8. Tool Calling Workflow

All interactions with external systems follow a strict validation, execution, and sanitization pipeline.

```mermaid
graph LR
    A["LLM Output"] --> B["JSON Parser & Schema Validator"]
    B -->|Invalid Schema| C["Return Validation Error to LLM"]
    B -->|Valid| D["Security Policy Gate"]
    D -->|Requires HITL| E{"User Confirms?"}
    E -->|No| F["Return User Abort to LLM"]
    E -->|Yes| G["Sandbox Executor"]
    D -->|Auto-Approved| G
    G --> H["Capture Stdout / Stderr / Exit Code"]
    H --> I["Truncate & Format Diff"]
    I --> J["Reinject into LLM Context"]
```

---

## 9. Memory Architecture

The system implements a three-tiered memory architecture to balance immediate context accuracy with long-term knowledge retention.

```
+-----------------------------------------------------------------------+
|                        MEMORY SUBSYSTEM                               |
+-----------------------------------+-----------------------------------+
| SHORT-TERM WORKING MEMORY         | EPISODIC SESSION MEMORY           |
| - Sliding window token buffer     | - Active session turn history     |
| - System prompt & active goals    | - Tool call / output log stack    |
| - Recent AST context snippets     | - Scratchpad state                |
+-----------------------------------+-----------------------------------+
| LONG-TERM SEMANTIC MEMORY                                             |
| - User preference vectors (e.g. coding style, preferred libraries)    |
| - Project architecture metadata & persistent knowledge base           |
| - Historical bug fix patterns & past solutions (Vector DB + SQLite)   |
+-----------------------------------------------------------------------+
```

---

## 10. RAG Architecture

To handle deep codebase understanding without exceeding model context limits, an **AST-Aware Hybrid RAG Engine** is deployed.

```mermaid
graph TD
    subgraph Ingestion_Pipeline ["Ingestion & Indexing Pipeline"]
        Files["Codebase Source Files"] --> Watcher["File System Watcher"]
        Watcher --> TreeSitter["Tree-Sitter AST Parser"]
        TreeSitter --> Chunking["AST Semantic Chunking (Functions, Classes, Structs)"]
        Chunking --> Embedder["Code Embedding Model (bge-large-en-v1.5 / Qwen-Embedding)"]
        Embedder --> VectorDB["Vector Store Index (Qdrant)"]
        Chunking --> LexicalDB["BM25 Lexical Index (SQLite FTS5)"]
    end

    subgraph Query_Pipeline ["Retrieval & Reranking Pipeline"]
        UserQuery["Agent Context Query"] --> HybridSearch["Hybrid Searcher (Dense Vector + Sparse Lexical)"]
        VectorDB --> HybridSearch
        LexicalDB --> HybridSearch
        HybridSearch --> RRF["Reciprocal Rank Fusion (RRF)"]
        RRF --> Reranker["Cross-Encoder / FlashRank Reranker"]
        Reranker --> TopK["Top-K Context Snippets"]
        TopK --> LLMContext["LLM Context Window Injection"]
    end
```

---

## 11. Plugin Architecture

The plugin framework enables third-party developers to extend agent capabilities dynamically without modifying core source code.

```mermaid
graph TD
    PluginPackage["Plugin Bundle (.tar.gz / npm module)"] --> ManifestVal["Manifest Validator (plugin.json)"]
    ManifestVal --> SandboxedHost["Isolated Worker Host"]
    
    subgraph Plugin_Capabilities ["Plugin Capabilities"]
        Hooks["Lifecycle Hooks (beforeTool, afterTool, onPrompt)"]
        Tools["Custom Tool Definitions"]
        Providers["Custom Model Adapters"]
    end

    SandboxedHost --> Hooks
    SandboxedHost --> Tools
    SandboxedHost --> Providers

    Hooks --> CoreEngine["Agent Orchestrator Core"]
    Tools --> ToolRegistry["Tool Registry"]
    Providers --> ModelRunner["Model Runner"]
```

---

## 12. Security Architecture

The security architecture enforces a **Defense-in-Depth** model protecting the host system from unauthorized operations, prompt injection, and catastrophic file loss.

```
+-------------------------------------------------------------------------+
| SECURITY BOUNDARY LAYERS                                                |
+-------------------------------------------------------------------------+
| LAYER 1: Prompt Injection Shield (Sanitizes external web / file text)   |
+-------------------------------------------------------------------------+
| LAYER 2: AST Static Analyzer (Inspects generated code before execution) |
+-------------------------------------------------------------------------+
| LAYER 3: Policy Engine & HITL Gate (User confirmation modal for risks)  |
+-------------------------------------------------------------------------+
| LAYER 4: Sandboxed Process Jail (Docker container / WASM isolation)      |
+-------------------------------------------------------------------------+
```

---

## 13. Technology Stack Selection with Justification

| Layer | Recommended Technology | Alternatives Evaluated | Justification & Rationale |
|---|---|---|---|
| **Core Architecture & Runtime** | **TypeScript / Node.js (v22+)** | Python 3.12, Rust | Excellent cross-platform ecosystem for desktop (Electron/Tauri), native async I/O performance, strong schema validation (Zod), shared types between UI and backend. |
| **Desktop GUI Shell** | **Tauri (v2.0) + React** | Electron, Flutter | Tauri utilizes webview native to OS, resulting in `< 50 MB` memory footprint vs Electron's `250 MB+`. Native Rust backend bridge provides performance. |
| **Local Model Execution Engine** | **Ollama + llama.cpp** | vLLM, LM Studio | Ollama offers effortless local model management, cross-platform GPU auto-offloading (CUDA, Metal, ROCm), and standard OpenAI-compatible API. |
| **Embedding Engine** | **FastEmbed-JS / ONNX Runtime** | HuggingFace Python API | Enables zero-dependency local embedding execution directly inside Node.js worker threads using lightweight ONNX models (`bge-small-en-v1.5`). |
| **Vector Database** | **Qdrant (Local Embedded Mode)** | ChromaDB, LanceDB, DuckDB | Qdrant embedded provides exceptional hybrid search support, HNSW indexing speed, disk-backed persistence, and zero external daemon setup. |
| **Relational Storage** | **SQLite3 (via `better-sqlite3`)** | PostgreSQL, DuckDB | Single-file local database, zero-configuration, ACID compliant, native FTS5 full-text search engine built-in. |
| **AST Parser** | **Tree-Sitter (Node bindings)** | Babel, Esprima, Python AST | Blazing fast C-based multithreaded parser supporting 40+ programming languages with precise incremental syntax parsing. |
| **Audio Processing (STT / TTS)** | **Whisper.cpp (STT) + Kokoro (TTS)** | Faster-Whisper, System Speech API | Whisper.cpp offers high-accuracy offline C++ STT optimized for CPU/GPU. Kokoro provides state-of-the-art natural sounding local speech synthesis. |
| **Sandboxed Runner** | **Docker Containers + OS Worker Jails** | Firecracker, WASM | Standardized cross-platform container isolation for terminal command execution; falls back to OS restricted worker processes when Docker is inactive. |

---

## 14. Folder Structure

```
ai-coding-agent/
├── .github/
├── config/
├── docs/
│   └── architecture/
├── packages/
│   ├── core/
│   ├── infrastructure/
│   ├── plugin-sdk/
│   └── desktop-ui/
├── scripts/
├── tests/
├── .env.example
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json
└── README.md
```

---

## 15. Database Design

```sql
CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT CHECK(status IN ('active', 'archived', 'error')) DEFAULT 'active'
);

CREATE TABLE messages (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    role TEXT CHECK(role IN ('system', 'user', 'assistant', 'tool')) NOT NULL,
    content TEXT NOT NULL,
    token_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

CREATE TABLE tool_executions (
    id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL,
    tool_name TEXT NOT NULL,
    arguments_json TEXT NOT NULL,
    output_summary TEXT,
    exit_code INTEGER DEFAULT 0,
    execution_time_ms INTEGER,
    executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(message_id) REFERENCES messages(id) ON DELETE CASCADE
);
```

---

## 16. API Design Overview

- **POST `/api/v1/chat`**: Initiates a chat token stream.
- **POST `/api/v1/tools/execute`**: Executes a tool in isolation.
- **WebSocket `/ws/agent`**: Bi-directional token streaming and user confirmation requests.

---

## 17. Model Selection Strategy

| Model Tier | Primary Model Choice | Context Window | Best Used For |
|---|---|---|---|
| **Tier 1 (Fast)** | `Qwen2.5-Coder-1.5B-Instruct` | 32,768 tokens | Intent classification, JSON schema repair, code explanation, chat responses. |
| **Tier 2 (Core)** | `Qwen2.5-Coder-14B-Instruct-GGUF` | 32,768 tokens | Multi-file code generation, bug fixing, test writing, tool calling loops. |
| **Tier 3 (Cloud)** | `Claude 3.5 Sonnet` / `GPT-4o` (Optional) | 128,000+ tokens | Massive architectural redesigns, whole-repo migrations when user permits cloud API. |

---

## 18. Model Runner Selection

Primary Runner: **Ollama** (via REST client).  
Embedded Fallback: **llama.cpp** (native C++ bindings).

---

## 19–31. Standards, Security, Error Handling & Roadmap

Refer to Section 19 through 31 in the main architecture blueprint for full error taxonomy, logging schemas, naming conventions, and 6-phase Gantt chart roadmap.
