import OpenAI from "openai";
import { z } from "zod";

const ReportSchema = z.object({
  problemSummary: z.string().min(10),
  customerPersona: z.string().min(10),
  marketOverview: z.string().min(10),
  competitorList: z.array(z.string()).min(1).max(8),
  suggestedTechStack: z.array(z.string()).min(4).max(8),
  riskLevel: z.enum(["Low", "Medium", "High"]),
  profitabilityScore: z.number().int().min(0).max(100),
});

export type Report = z.infer<typeof ReportSchema>;

const systemPrompt = `You are a startup validation expert. Return ONLY valid JSON with these fields:
{"problemSummary":"2-3 sentences about the problem","customerPersona":"2 sentences about target customer","marketOverview":"2-3 sentences about market size and trends","competitorList":["3-5 competitors"],"suggestedTechStack":["4-6 technologies"],"riskLevel":"Low|Medium|High","profitabilityScore":0-100}
Be concise. JSON only, no markdown.`;

const MODELS = [
  "nvidia/nemotron-nano-12b-v2-vl:free",
  "openai/gpt-oss-20b:free",
  "meta-llama/llama-3.2-3b-instruct:free"
];

const TIMEOUT_MS = 25000; // 25 second timeout per attempt

async function callWithTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Request timeout")), ms);
  });
  
  try {
    const result = await Promise.race([promise, timeoutPromise]);
    clearTimeout(timeoutId!);
    return result;
  } catch (error) {
    clearTimeout(timeoutId!);
    throw error;
  }
}

export async function generateReport(title: string, description: string): Promise<Report> {
  const openrouter = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Startup Validator",
    },
  });

  const userPrompt = `Analyze this startup: "${title}" - ${description.substring(0, 500)}. Return JSON only.`;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MODELS.length; attempt++) {
    const model = MODELS[attempt];
    const startTime = Date.now();
    
    try {
      console.log(`[AI] Attempt ${attempt + 1}/${MODELS.length} with ${model}`);
      
      const completion = await callWithTimeout(
        openrouter.chat.completions.create({
          model: model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.2,
          max_tokens: 800,
        }),
        TIMEOUT_MS
      );

      const elapsed = Date.now() - startTime;
      console.log(`[AI] Response received in ${elapsed}ms`);

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error("AI returned empty response");
      }

      // Clean up response - remove markdown code blocks if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith("```json")) {
        cleanContent = cleanContent.slice(7);
      } else if (cleanContent.startsWith("```")) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith("```")) {
        cleanContent = cleanContent.slice(0, -3);
      }
      cleanContent = cleanContent.trim();
      
      // Try to extract JSON if there's extra text
      const jsonMatch = cleanContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanContent = jsonMatch[0];
      }

      const parsed = JSON.parse(cleanContent);
      const validated = ReportSchema.parse(parsed);
      
      console.log(`[AI] Success with ${model} in ${elapsed}ms`);
      return validated;
    } catch (error: any) {
      lastError = error;
      const elapsed = Date.now() - startTime;
      console.error(`[AI] Attempt ${attempt + 1} failed after ${elapsed}ms:`, error.message);
      
      // Quick retry with next model
      if (attempt < MODELS.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
  }

  throw new Error(`AI generation failed: ${lastError?.message}`);
}
