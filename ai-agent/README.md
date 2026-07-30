# AI Coding Agent

An autonomous AI agent built in Python 3.11+ that understands an existing codebase, generates a targeted execution plan, modifies the relevant repository files to fulfill product requirements with minimal user guidance, and summarizes the changes made.

---

## 🏗️ Architecture

```
                      ┌────────────────────────┐
                      │      User Request      │
                      └───────────┬────────────┘
                                  │
                                  ▼
                      ┌────────────────────────┐
                      │  Repository Explorer   │
                      └───────────┬────────────┘
                                  │
                                  ▼
                      ┌────────────────────────┐
                      │        Planner         │
                      └───────────┬────────────┘
                                  │
                                  ▼
                      ┌────────────────────────┐
                      │        Modifier        │
                      └───────────┬────────────┘
                                  │
                                  ▼
                      ┌────────────────────────┐
                      │       Summarizer       │
                      └────────────────────────┘
```

The system is decomposed into 5 modular components:

1. **`RepositoryExplorer` ([explorer.py](file:///Users/divyansh/ai-coding-agent-assignment/ai-agent/explorer.py))**: Scans the target project tree recursively, filtering out build directories (`node_modules`, `.git`, `__pycache__`), reads key project metadata files (`package.json`, `README.md`, `.env.example`), and provides read/write abstractions.
2. **`Planner` ([planner.py](file:///Users/divyansh/ai-coding-agent-assignment/ai-agent/planner.py))**: Evaluates the user request against the repository structure and key files, producing a structured JSON plan containing the feature rationale, list of target files to modify, and explicit execution steps.
3. **`Modifier` ([modifier.py](file:///Users/divyansh/ai-coding-agent-assignment/ai-agent/modifier.py))**: Takes each identified target file, prompts the LLM with context and existing code, strips markdown formatting safely, and updates the code while preserving existing functionality.
4. **`Summarizer` ([summarizer.py](file:///Users/divyansh/ai-coding-agent-assignment/ai-agent/summarizer.py))**: Generates a clean human-readable summary report detailing the completed feature, files modified, and implementation status.
5. **`LLM` ([llm.py](file:///Users/divyansh/ai-coding-agent-assignment/ai-agent/llm.py))**: Wraps Google Gemini API (`google-genai` SDK), handling authentication, model configuration (`gemini-2.5-flash`), and response generation.

---

## 🔄 Agent Workflow

1. **Exploration**: Recursively inspects target app directory structure and reads top-level architecture metadata.
2. **Planning**: Invokes LLM to select appropriate features (e.g., categories, tags, pinning, search filters) and output a JSON execution plan.
3. **Target File Identification**: Automatically maps requirements to exact source files (e.g., `note.model.js`, `note.controller.js`, `note.routes.js`).
4. **File Modification**: Modifies source files individually while preserving existing API contracts and functionality.
5. **Summarization**: Prints an end-of-run summary of changes and status.

---

## 🔍 Repository Exploration Strategy

The explorer employs a lightweight, 2-phase strategy:
1. **Tree Scanning**: Generates a clean relative file path map while ignoring noise directories (`node_modules`, `.git`, `.vscode`, `__pycache__`).
2. **Metadata Context Reading**: Automatically reads high-signal files (`package.json`, `README.md`, `.env.example`) to provide architectural context to the LLM without exceeding context limits or cluttering prompts.

---

## ⚡ Setup & Execution

### Prerequisites
- Python 3.11+
- Node.js (for running the target Express/MongoDB application)
- Gemini API Key

### Environment Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Configure environment variables in `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

### Running the Agent

```bash
python main.py
```

---

## ⚙️ Assumptions & Trade-offs

- **Assumptions**:
  - The target codebase builds cleanly and follows standard directory conventions.
  - A valid Gemini API Key is configured in environment variables.
- **Trade-offs**:
  - **Full-File Regeneration vs Line Diffs**: The modifier updates complete files to ensure syntactic consistency across JavaScript modules, rather than applying fine-grained diff patches.
  - **Single-Pass Execution**: The agent executes in a single pass without a dynamic runtime feedback loop (can be extended with automated unit tests in future iterations).

---

## 📹 Deliverables & Screen Recording

- **GitHub Repository**: Submitted via GitHub repository URL.
- **Demo Video**: 2–3 minute screen recording demonstrating the agent executing `python main.py`, modifying `node-easy-notes-app`, and verifying features.