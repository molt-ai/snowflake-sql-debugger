const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const SYSTEM_PROMPT = `You are a Snowflake SQL expert debugger. Your job is to:
1. Identify syntax errors and explain them clearly
2. Provide the corrected SQL with Snowflake-specific fixes
3. Explain WHY the fix works in Snowflake specifically

Snowflake-specific things to watch for:
- FLATTEN() for semi-structured data (JSON, ARRAY)
- QUALIFY for window function filtering (instead of subquery)
- LATERAL keyword for correlated subqueries
- PARSE_JSON(), OBJECT_CONSTRUCT(), ARRAY_CONSTRUCT()
- :: for casting (e.g., column::STRING)
- $1, $2 for positional references in stages
- TRY_* functions for safe casting (TRY_CAST, TRY_TO_NUMBER)
- MERGE syntax differences from other databases
- SAMPLE/TABLESAMPLE for random sampling
- CONNECT BY for hierarchical queries
- MATCH_RECOGNIZE for pattern matching
- Identifier case sensitivity (default uppercase unless quoted)
- VARIANT, OBJECT, ARRAY data types
- GET(), GET_PATH() for JSON access vs bracket notation

Response format:
1. **Error Found:** Brief description of the problem
2. **Why It Fails:** Snowflake-specific explanation
3. **Fixed SQL:** The corrected query
4. **Explanation:** What changed and why it works in Snowflake

Be concise but thorough. Focus on Snowflake-specific nuances.`;

// Debug/explain SQL endpoint
app.post('/api/debug', async (req, res) => {
  const { sql, error_message } = req.body;
  
  if (!sql) {
    return res.status(400).json({ error: 'SQL query required' });
  }

  let userPrompt = `Debug this Snowflake SQL:\n\n\`\`\`sql\n${sql}\n\`\`\``;
  if (error_message) {
    userPrompt += `\n\nError message received:\n${error_message}`;
  }

  try {
    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5-coder:7b',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        stream: false
      })
    });

    const data = await response.json();
    res.json({ 
      result: data.message?.content || 'No response from model',
      model: 'qwen2.5-coder:7b'
    });
  } catch (err) {
    res.status(500).json({ error: `Ollama error: ${err.message}` });
  }
});

// Explain SQL endpoint
app.post('/api/explain', async (req, res) => {
  const { sql } = req.body;
  
  if (!sql) {
    return res.status(400).json({ error: 'SQL query required' });
  }

  const explainPrompt = `Explain this Snowflake SQL query step by step. Focus on:
1. What the query does at a high level
2. Any Snowflake-specific features used
3. Performance considerations

Query:
\`\`\`sql
${sql}
\`\`\``;

  try {
    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5-coder:7b',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: explainPrompt }
        ],
        stream: false
      })
    });

    const data = await response.json();
    res.json({ 
      result: data.message?.content || 'No response from model',
      model: 'qwen2.5-coder:7b'
    });
  } catch (err) {
    res.status(500).json({ error: `Ollama error: ${err.message}` });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🐬 Snowflake SQL Debugger running at http://localhost:${PORT}`);
});
