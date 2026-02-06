# ❄️ Snowflake SQL Debugger

AI-powered SQL debugger specifically tuned for Snowflake syntax.

## Features

- **Debug Mode**: Paste broken SQL, get Snowflake-specific fixes
- **Explain Mode**: Understand what a query does
- **100% Local**: Uses Ollama with qwen2.5-coder:7b (no API costs)

## Snowflake-Specific Coverage

- FLATTEN for semi-structured data
- QUALIFY for window function filtering
- LATERAL joins
- VARIANT/OBJECT/ARRAY types
- TRY_* safe casting functions
- MERGE syntax
- Identifier case sensitivity
- And more...

## Setup

```bash
# Install Ollama and pull the model
brew install ollama
ollama pull qwen2.5-coder:7b

# Start the app
npm start
```

Open http://localhost:3001

## Usage

1. Paste your SQL
2. Optionally paste the error message
3. Click "Debug" or "Explain"
4. Get Snowflake-specific help

## Tech Stack

- Express.js
- Ollama (local LLM)
- qwen2.5-coder:7b model
