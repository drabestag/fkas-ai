// FKAS AI proxy server
// Holds your AKI.IO API key on the server side and forwards chat
// requests from the browser. The key never reaches the browser.
//
// Uses AKI.IO's OpenAI-compatible endpoint: https://aki.io/v1/chat/completions

const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.AKI_API_KEY;

// Change this to switch models. See https://aki.io/docs/llm-chat/available-llm-models/
// Options include: llama3_chat, gpt_oss_chat, glm4_chat, qwen3_6, ministral3_chat, apertus_chat
const MODEL = 'llama3_chat';

if (!API_KEY) {
  console.error('\nMissing AKI_API_KEY.');
  console.error('Create a file named .env in this folder containing:');
  console.error('AKI_API_KEY=your-aki-key-here\n');
  process.exit(1);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  try {
    const response = await fetch('https://aki.io/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + API_KEY
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1000,
        messages
      })
    });

    // Read the raw text first — AKI.IO sometimes returns plain text
    // (e.g. rate-limit notices, gateway errors) instead of JSON.
    const rawText = await response.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch (parseErr) {
      console.error('AKI.IO returned non-JSON response:', rawText.slice(0, 300));
      return res.status(502).json({
        error: 'AKI.IO sent back an unexpected response (likely a temporary rate limit or outage). Try again in a moment.'
      });
    }

    if (!response.ok) {
      console.error('AKI.IO API error:', data);
      return res.status(response.status).json({
        error: data.error?.message || 'AKI.IO API request failed'
      });
    }

    // Normalize AKI.IO's OpenAI-style response into the shape the
    // frontend expects: { content: [{ type: 'text', text: '...' }] }
    const replyText = data.choices?.[0]?.message?.content || '';
    res.json({ content: [{ type: 'text', text: replyText }] });

  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\nFKAS AI running at http://localhost:${PORT}\n`);
});
