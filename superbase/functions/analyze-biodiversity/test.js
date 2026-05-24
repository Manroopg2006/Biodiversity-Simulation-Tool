// Test the core functionality without Deno
// Mocks SSE response from Gemini API

const mockSSEResponse = `data: {"candidates":[{"content":{"parts":[{"text":"{\\"score\\": 85, \\"label\\": \\"Thriving\\", \\"shannonIndex\\": 2.5, \\"richness\\": 5, \\"evenness\\": 0.89, \\"forestState\\": \\"thriving\\", \\"analysisNarrative\\": \\"This forest shows excellent biodiversity with strong ecological balance.\\", \\"recommendations\\": [\\"Add native understory shrubs\\", \\"Maintain canopy diversity\\", \\"Protect mycorrhizal networks\\", \\"Monitor water retention\\"], \\"nodes\\": [{\\"id\\": \\"oak\\", \\"name\\": \\"Oak\\", \\"quantity\\": 50, \\"category\\": \\"deciduous\\", \\"keystone\\": true}], \\"links\\": [{\\"source\\": \\"oak\\", \\"target\\": \\"pine\\", \\"strength\\": 0.8, \\"type\\": \\"shelter\\"}]}"}]}}]}
data: [DONE]`;

// Simulate SSE parsing logic from index.ts
function parseSSE(sseStream) {
  const lines = sseStream.split('\n');
  let fullText = '';
  
  for (const line of lines) {
    if (!line.startsWith('data:')) continue;
    const dataStr = line.slice(5).trim();
    if (!dataStr || dataStr === '[DONE]') continue;
    
    try {
      const frame = JSON.parse(dataStr);
      const text = frame?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) fullText += text;
    } catch {
      // skip incomplete frames
    }
  }
  
  return fullText;
}

// Test 1: Parse SSE stream
console.log('Test 1: Parsing SSE stream...');
const parsedText = parseSSE(mockSSEResponse);
console.log('Parsed text:', parsedText);

// Test 2: Extract JSON
console.log('\nTest 2: Extracting JSON...');
const jsonMatch = parsedText.match(/\{[\s\S]*\}/);
if (!jsonMatch) {
  console.error('❌ Failed to extract JSON');
  process.exit(1);
}
console.log('Extracted JSON string:', jsonMatch[0]);

// Test 3: Parse JSON
console.log('\nTest 3: Parsing JSON...');
try {
  const analysis = JSON.parse(jsonMatch[0]);
  console.log('✓ JSON parsed successfully');
  
  // Validate structure
  const requiredFields = [
    'score', 'label', 'shannonIndex', 'richness', 'evenness',
    'forestState', 'analysisNarrative', 'recommendations', 'nodes', 'links'
  ];
  
  console.log('\nTest 4: Validating structure...');
  let allValid = true;
  for (const field of requiredFields) {
    if (field in analysis) {
      console.log(`✓ ${field}: ${typeof analysis[field]}`);
    } else {
      console.error(`❌ Missing field: ${field}`);
      allValid = false;
    }
  }
  
  if (allValid) {
    console.log('\n✅ All core functionality tests passed!');
  } else {
    console.log('\n⚠️  Some fields missing');
    process.exit(1);
  }
} catch (err) {
  console.error('❌ JSON parse failed:', err.message);
  process.exit(1);
}
