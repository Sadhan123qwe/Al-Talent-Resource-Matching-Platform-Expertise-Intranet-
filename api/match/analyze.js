export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { content, isEmail } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'content field is required' });
    }

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY not configured in Vercel environment variables' });
    }

    const prompt = `You are a staffing intelligence engine. Analyze the following ${isEmail ? 'email/job requirement' : 'project requirement'} and extract structured data.

Content:
"""
${content}
"""

Respond ONLY with valid JSON in this exact format (no markdown, no explanation):
{
  "extractedTitle": "short project or role title",
  "summary": "2-3 sentence objective summary",
  "tagsTech": ["skill1", "skill2", "skill3"],
  "tagsExp": ["3+ years", "senior level"],
  "tagsTime": ["Q3 2026", "6 months"]
}`;

    const models = [
      {
        name: 'gemini-2.0-flash',
        url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`
      },
      {
        name: 'gemini-1.5-flash',
        url: `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`
      },
      {
        name: 'gemini-1.0-pro',
        url: `https://generativelanguage.googleapis.com/v1/models/gemini-1.0-pro:generateContent?key=${GEMINI_API_KEY}`
      }
    ];

    let rawText = '';
    let success = false;
    let lastError = 'No models configured';

    for (const model of models) {
      try {
        const geminiRes = await fetch(model.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3 }
          })
        });

        const geminiData = await geminiRes.json();

        if (geminiRes.ok) {
          rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (rawText) {
            success = true;
            break;
          }
        } else {
          lastError = geminiData?.error?.message || `API status code ${geminiRes.status}`;
        }
      } catch (err) {
        lastError = err.message;
      }
    }

    if (!success) {
      return res.status(500).json({ error: `All Gemini models failed. Last error: ${lastError}` });
    }

    // Strip markdown code fences if present
    const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let extracted;
    try {
      extracted = JSON.parse(cleaned);
    } catch {
      // Fallback structure if Gemini didn't return valid JSON
      extracted = {
        extractedTitle: 'Requirement Analysis',
        summary: rawText.substring(0, 300),
        tagsTech: [],
        tagsExp: [],
        tagsTime: []
      };
    }

    return res.status(200).json({ success: true, extracted });

  } catch (err) {
    return res.status(500).json({ error: 'Internal server error: ' + err.message });
  }
}
