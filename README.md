# AI Coding Agent Assignment

An autonomous AI coding agent built in Python 3.11+ that analyzes an existing codebase ([node-easy-notes-app](./node-easy-notes-app)), formulates a structured execution plan, automatically updates the application source files to fulfill product requirements, and produces a summary report.

---

## 📂 Repository Structure

```
.
├── ai-agent/                 # Python 3.11+ AI Agent
│   ├── main.py               # Entry point
│   ├── explorer.py           # Repository exploration & tree scanning
│   ├── planner.py            # Execution planning & file selection
│   ├── modifier.py           # Code modification & formatting
│   ├── summarizer.py         # Summary report generation
│   ├── llm.py                # Gemini API client wrapper
│   ├── requirements.txt      # Dependencies
│   └── README.md             # Detailed agent documentation
├── node-easy-notes-app/      # Target Express.js + MongoDB Application
│   ├── app/
│   │   ├── controllers/      # Note controller (CRUD + search/filter)
│   │   ├── models/           # Mongoose note model
│   │   └── routes/           # REST API routes
│   └── server.js             # Entry point
└── README.md                 # Project Overview (This file)
```

---

## 🎯 Task & Objective

**User Request**:
> *"Improve the application so users can better organise and search their notes."*

### Key Features Implemented by Agent:
1. **Categorization**: Users can organize notes under explicit categories (e.g., `Work`, `Personal`, `Ideas`).
2. **Tagging System**: Add multiple tags per note with normalization and tag filtering (`$all` / `$in` queries).
3. **Pinning & Archiving**: Support for pinning important notes and archiving older notes.
4. **Enhanced Search API**: Search notes across title, content, tags, and categories simultaneously.
5. **Metadata & Statistics**: New endpoints for retrieving distinct categories (`GET /notes/categories`), distinct tags (`GET /notes/tags`), and notes summary statistics (`GET /notes/stats`).

---

## 🏗️ Architecture & Workflow

```
[User Request] ➔ [Explorer] ➔ [Planner] ➔ [Modifier] ➔ [Summarizer]
```

1. **Repository Exploration**: Recursively scans `node-easy-notes-app` excluding noise directories (`node_modules`, `.git`), reading architecture files like `package.json` and `README.md`.
2. **Planning Phase**: Uses LLM to evaluate structure, decide feature enhancements, and produce a structured JSON execution plan.
3. **Code Modification**: Reads identified files (`note.model.js`, `note.controller.js`, `note.routes.js`), applies targeted modifications via LLM, and strips code fences safely.
4. **Summarization**: Generates an end-of-run execution summary.

For detailed architecture diagrams and design choices, see [ai-agent/README.md](./ai-agent/README.md).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Python 3.11+**
- **Node.js 18+** & **MongoDB** (for running the target web application)
- **Google Gemini API Key**

### 2. Run the AI Agent

```bash
cd ai-agent

# Install Python dependencies
pip install -r requirements.txt

# Create .env file with your Gemini API Key
echo "GEMINI_API_KEY=your_gemini_api_key_here" > .env
echo "GEMINI_MODEL=gemini-2.5-flash" >> .env

# Run the agent
python main.py
```

### 3. Run the Target Node.js Application

```bash
cd node-easy-notes-app

# Install Node dependencies
npm install

# Start MongoDB locally or set MONGO_URL
# Run the application
node server.js
```

The Express API will start on `http://localhost:3000`.

---

## 📹 Deliverables

- **Source Code**: GitHub Repository
- **Agent Documentation**: [ai-agent/README.md](./ai-agent/README.md)
- **Screen Recording**: 2–3 minute video demonstration stored on Google Drive ([Insert Google Drive Link Here])
