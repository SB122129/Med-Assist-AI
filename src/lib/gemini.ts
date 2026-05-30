import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// We cache the latest model name to avoid fetching it on every request
let cachedLatestModel: string | null = null;

export async function getLatestGeminiModel(): Promise<string> {
  if (cachedLatestModel) {
    return cachedLatestModel;
  }

  try {
    const listResponse = await ai.models.list();
    
    // @ts-ignore - The structure might depend on the specific version of the SDK, but usually contains pageInternal or an array
    const models = Array.isArray(listResponse) ? listResponse : (listResponse.pageInternal || []);
    
    // First try explicitly for "gemini-3.1-pro-preview"
    const hasGemini31 = models.some((m: any) => 
      m.name === "models/gemini-3.1-pro-preview" || m.name === "gemini-3.1-pro-preview"
    );
    
    if (hasGemini31) {
      cachedLatestModel = "gemini-3.1-pro-preview";
      console.log("Dynamically selected preferred Gemini model:", cachedLatestModel);
      return cachedLatestModel;
    }

    // Filter for Gemini Pro models
    const proModels = models
      .map((m: any) => m.name || "")
      .filter((name: string) => 
        name.includes("gemini") && 
        name.includes("pro") && 
        !name.includes("vision") &&
        !name.includes("customtools") &&
        !name.includes("tts") &&
        !name.includes("image")
      );

    if (proModels.length > 0) {
      const extractVersion = (name: string) => {
        const match = name.match(/gemini-(\d+\.?\d*)-pro/);
        return match ? parseFloat(match[1]) : 0;
      };

      // Sort models by version number (e.g. 3.1 > 3.0 > 2.5)
      proModels.sort((a: string, b: string) => {
        const vA = extractVersion(a);
        const vB = extractVersion(b);
        if (vA !== vB) return vB - vA;
        // Fallback to alphabetical if versions match
        return b.localeCompare(a);
      });
      
      // Get the name without the 'models/' prefix if present
      let latestModel = proModels[0];
      if (latestModel.startsWith("models/")) {
        latestModel = latestModel.replace("models/", "");
      }
      
      cachedLatestModel = latestModel;
      console.log("Dynamically selected latest Gemini model:", cachedLatestModel);
      return cachedLatestModel as string;
    }
  } catch (error) {
    console.error("Error fetching Gemini models:", error);
  }

  // Fallback if fetching fails
  console.log("Falling back to gemini-1.5-pro");
  return "gemini-1.5-pro";
}

export { ai };
