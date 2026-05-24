import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: corsHeaders })
  }

  let species: Array<{ name: string; quantity: number }>
  try {
    const body = await req.json()
    species = body.species
    if (!Array.isArray(species) || species.length === 0) {
      throw new Error('Missing or empty species array')
    }
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request body' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY')
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'Server configuration error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const speciesList = species
    .map((s) => `- ${s.name}: ${s.quantity} trees`)
    .join('\n')

  const prompt = `You are a forest ecologist AI. Analyze this tree planting plan and return a JSON object with biodiversity insights.

Tree planting plan:
${speciesList}

Return ONLY valid JSON (no markdown, no explanation) with this exact structure:
{
  "score": <integer 0-100, overall biodiversity score>,
  "label": <"Thriving" | "Healthy" | "At Risk" | "Critical">,
  "shannonIndex": <float, Shannon diversity index>,
  "richness": <integer, number of distinct species>,
  "evenness": <float 0-1, Pielou evenness index>,
  "forestState": <"thriving" | "healthy" | "stressed" | "dying">,
  "analysisNarrative": <string, 2-3 sentence plain-English summary of the forest health>,
  "recommendations": [
    <string, plain-English recommendation 1>,
    <string, plain-English recommendation 2>,
    <string, plain-English recommendation 3>,
    <string, plain-English recommendation 4>
  ],
  "nodes": [
    {
      "id": <species name slugified, e.g. "oak">,
      "name": <species name>,
      "quantity": <integer>,
      "category": <"conifer" | "deciduous" | "shrub" | "groundcover" | "unknown">,
      "keystone": <boolean, true if this species is ecologically critical>
    }
  ],
  "links": [
    {
      "source": <node id>,
      "target": <node id>,
      "strength": <float 0-1>,
      "type": <"pollinator" | "nutrient" | "shelter" | "competition" | "mycorrhizal">
    }
  ]
}

Rules:
- Score 80-100 for 5+ diverse species with good balance. Score 30-50 for 2-3 species. Score 0-20 for monocultures.
- forestState "thriving" for score>=80, "healthy" for 60-79, "stressed" for 30-59, "dying" for <30.
- Generate realistic ecological links between the species (pollinator relationships, mycorrhizal networks, shelter provision, nutrient cycling, competition).
- Mark 1-2 keystone species that are most critical to the ecosystem.
- Recommendations must be specific to the provided species and actionable.
- If only one species is provided, that is a monoculture - score it 5-15.`

  const contents = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ]

  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contents }),
    }
  )

  if (upstream.status === 429 || upstream.status === 402) {
    const errText = await upstream.text()
    return new Response(errText, {
      status: upstream.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!upstream.ok || !upstream.body) {
    return new Response(
      JSON.stringify({ error: `Upstream error: ${upstream.status}` }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Collect full SSE stream and parse JSON from it
  const reader = upstream.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (!line.startsWith('data:')) continue
      const dataStr = line.slice(5).trim()
      if (!dataStr || dataStr === '[DONE]') continue
      try {
        const frame = JSON.parse(dataStr)
        const text = frame?.candidates?.[0]?.content?.parts?.[0]?.text
        if (text) fullText += text
      } catch {
        // skip incomplete frames
      }
    }
  }

  // Extract JSON from the response
  const jsonMatch = fullText.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    return new Response(
      JSON.stringify({ error: 'Failed to parse AI response', raw: fullText }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  try {
    const analysis = JSON.parse(jsonMatch[0])
    return new Response(JSON.stringify(analysis), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch {
    return new Response(
      JSON.stringify({ error: 'JSON parse failed', raw: fullText }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})