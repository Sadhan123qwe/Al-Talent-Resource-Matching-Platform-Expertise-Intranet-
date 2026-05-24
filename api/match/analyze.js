export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  
  // DEBUG: log what key we have
  console.log('KEY EXISTS:', !!GEMINI_API_KEY);
  console.log('KEY PREFIX:', GEMINI_API_KEY?.substring(0, 8));
  console.log('ALL ENV KEYS:', Object.keys(process.env).filter(k => k.includes('GEMINI')));

  if (!GEMINI_API_KEY) {
    return res.status(500).json({ 
      error: 'GEMINI_API_KEY is not set in environment variables',
      availableKeys: Object.keys(process.env).filter(k => k.includes('GEMINI'))
    });
  }

  try {
    const { content, isEmail } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'content field is required' });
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

    const MODELS = [
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite',
      'gemini-1.5-flash',
      'gemini-1.5-flash-8b'
    ];

    let rawText = '';
    let success = false;
    let lastError = 'No models configured';

    for (const model of MODELS) {
      try {
        const apiVersion = model.startsWith('gemini-2.0') ? 'v1beta' : 'v1';
        const url = `https://generativelanguage.googleapis.com/${apiVersion}/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
        const geminiRes = await fetch(url, {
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
