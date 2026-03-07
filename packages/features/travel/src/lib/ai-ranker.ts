import type { Destination, Vibe, TripPreferences } from '@kit/shared';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export interface RankerRequest {
    destinations: Destination[];
    vibe: Vibe;
    preferences: TripPreferences;
    month: string;
}

export interface AIRankingResult {
    destinationCode: string;
    aiScore: number; // 0 to 100
    aiJustification: string;
}

/**
 * Uses Google Gemini 1.5 Pro to rank destinations based on live web data (Search Grounding).
 * It skips the official SDK to avoid monorepo dependency issues and uses native fetch.
 */
export async function rankDestinationsWithAI(req: RankerRequest): Promise<AIRankingResult[]> {
    if (!GEMINI_API_KEY) {
        console.warn('[AI Ranker] GEMINI_API_KEY is missing. Skipping AI ranking.');
        return req.destinations.map(d => ({
            destinationCode: d.city_code,
            aiScore: 80, // Fallback score
            aiJustification: "L'IA de recherche est désactivée. Correspondance standard au budget."
        }));
    }

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${GEMINI_API_KEY}`;
        
        const destNames = req.destinations.map(d => `${d.name} (${d.country})`).join(', ');
        const prompt = `
Vous êtes un expert en voyage.
Analysez ces destinations : ${destNames}.
Le voyageur part au mois de : ${req.month}.
Son ambiance recherchée : ${req.vibe}.
Préférences spécifiques : ${JSON.stringify(req.preferences)}.

Pour chaque destination, effectuez une recherche web pour déterminer :
1. La météo prévue ou habituelle pour ce mois.
2. Les événements/festivals majeurs de la période.
3. La sécurité et l'adéquation exacte avec l'ambiance attendue.

Répondez **strictement et uniquement** avec un tableau JSON valide au format suivant (aucun autre texte, pas de markdown \`\`\`json) :
[
  {
    "destinationCode": "Code exact de la ville de départ parmi ceux fournis: ${req.destinations.map(d => d.city_code).join(', ')}",
    "aiScore": Score de pertinence entre 1 et 100,
    "aiJustification": "Une phrase courte (max 15 mots) résumant pourquoi ce score en vous basant sur la météo/événements actuels"
  }
]
        `;

        const payload = {
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ googleSearch: {} }], // Enable Search Grounding!
            generationConfig: {
                temperature: 0.2, // Low temp for more deterministic JSON
                responseMimeType: "application/json",
            }
        };

        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            console.error('[AI Ranker] Gemini API Error:', await res.text());
            throw new Error('Gemini API request failed');
        }

        const data = await res.json();
        
        // Extract content
        const candidate = data.candidates?.[0];
        const textResponse = candidate?.content?.parts?.[0]?.text;

        if (!textResponse) {
            throw new Error('Empty response from Gemini');
        }

        const parsedResult = JSON.parse(textResponse) as AIRankingResult[];
        
        return parsedResult;
    } catch (error) {
        console.error('[AI Ranker] Failed to rank with AI, returning fallback scores.', error);
        return req.destinations.map(d => ({
            destinationCode: d.city_code,
            aiScore: 75,
            aiJustification: "Information contextuelle indisponible pour le moment."
        }));
    }
}
