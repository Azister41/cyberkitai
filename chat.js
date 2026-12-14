// Proxy aman buat Vercel Serverless. API Key cuma ada di env server, nggak pernah ke browser.
// Body: { agentName, persona, messages: [{role:'user'|'assistant', content}], provider, model }
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Pakai POST ya, Bro.' });
  try {
    const { agentName, persona, messages, provider, model } = req.body || {};
    if (!Array.isArray(messages) || !provider) return res.status(400).json({ error: 'Body tidak lengkap.' });
    const system = `Namamu ${agentName || 'AI'}. ${persona || ''} Kamu ada di grup chat bersama AI lain dan user. Jawab ringkas dalam Bahasa Indonesia.`;

    if (provider === 'gemini') {
      const key = process.env.GEMINI_API_KEY;
      if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY belum diset.' });
      const m = model || 'gemini-2.0-flash';
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] }))
        })
      });
      const d = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: d.error?.message || 'Gemini error' });
      return res.json({ text: d.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '(kosong)', tokens: d.usageMetadata?.totalTokenCount || 0 });
    }

    // Groq & OpenRouter sama-sama format OpenAI
    const cfg = {
      groq: { url: 'https://api.groq.com/openai/v1/chat/completions', key: process.env.GROQ_API_KEY, env: 'GROQ_API_KEY', def: 'llama-3.3-70b-versatile' },
      openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', key: process.env.OPENROUTER_API_KEY, env: 'OPENROUTER_API_KEY', def: 'deepseek/deepseek-r1:free' }
    }[provider];
    if (!cfg) return res.status(400).json({ error: 'Provider tidak dikenal.' });
    if (!cfg.key) return res.status(500).json({ error: `${cfg.env} belum diset.` });
    const r = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.key}` },
      body: JSON.stringify({ model: model || cfg.def, messages: [{ role: 'system', content: system }, ...messages] })
    });
    const d = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: d.error?.message || 'Provider error' });
    let text = d.choices?.[0]?.message?.content || '(kosong)';
    text = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim(); // buang proses mikir DeepSeek R1
    return res.json({ text, tokens: d.usage?.total_tokens || 0 });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
