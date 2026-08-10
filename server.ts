import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy initializer for GoogleGenAI SDK
function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Format any technical or API error response into clean, non-technical plain text
function formatUserFriendlyError(rawError: any): string {
  if (!rawError) return "Image generation is temporarily unavailable. Please try again.";

  let str = typeof rawError === "string" ? rawError : (rawError.message || String(rawError));

  // If it contains JSON structure, extract the nested message
  if (str.includes("{") && str.includes("}")) {
    try {
      const jsonStart = str.indexOf("{");
      const jsonEnd = str.lastIndexOf("}");
      const parsed = JSON.parse(str.slice(jsonStart, jsonEnd + 1));
      if (parsed?.error?.message) {
        str = parsed.error.message;
      }
    } catch {
      // Ignore parse failure and proceed
    }
  }

  const lower = str.toLowerCase();

  // 1. Rate Limit / Quota Exceeded (Free Tier limits)
  if (
    lower.includes("429") ||
    lower.includes("quota") ||
    lower.includes("rate limit") ||
    lower.includes("resource_exhausted") ||
    lower.includes("limit: 0") ||
    lower.includes("requests per day") ||
    lower.includes("free_tier") ||
    lower.includes("too many requests")
  ) {
    return "API quota or request rate limit reached on the free tier. Please wait a minute before generating another image, or check your API key quota.";
  }

  // 2. High Demand / Temporary Service Spike (503 / UNAVAILABLE)
  if (
    lower.includes("503") ||
    lower.includes("unavailable") ||
    lower.includes("high demand") ||
    lower.includes("spikes in demand") ||
    lower.includes("overloaded")
  ) {
    return "The AI image generator is currently experiencing high demand. Please try again in a few moments.";
  }

  // 3. Model Not Available in Region or Tier (404)
  if (
    lower.includes("404") ||
    lower.includes("not found") ||
    lower.includes("not supported for predict")
  ) {
    return "The requested image model is currently resting or unavailable for your current API key region. Please try again shortly.";
  }

  // 4. Invalid Prompt or Input (400)
  if (lower.includes("400") || lower.includes("invalid_argument")) {
    return "The scene description could not be processed by the image generator. Try adjusting your wording slightly.";
  }

  // Cleanup any remaining technical artifacts or JSON residue
  let cleaned = str
    .replace(/\{.*?\}/g, "")
    .replace(/http[s]?:\/\/\S+/g, "")
    .replace(/Call ModelService\.\w+/g, "")
    .replace(/models\/\S+/g, "image generator")
    .replace(/status code \d+/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned || cleaned.length < 6) {
    return "Unable to complete image generation. Please wait a moment and try again.";
  }

  return cleaned;
}

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    model: "imagen-4.0-generate-001",
    timestamp: new Date().toISOString(),
  });
});

// Primary Storybook Sketch Generator Endpoint
app.post("/api/generate-storybook", async (req, res) => {
  try {
    const { sceneDescription, style = "Classic Watercolor", ageGroup = "Early Readers (5-7)", aspectRatio = "1:1" } = req.body;

    if (!sceneDescription || typeof sceneDescription !== "string" || !sceneDescription.trim()) {
      return res.status(400).json({ error: "Please provide a non-empty scene description." });
    }

    const ai = getAI();

    // Step 1: Use Gemini to create story caption, color palette, title, and enhanced Imagen prompt
    const metaPrompt = `You are a world-class children's book author and art director.
A user gave this scene description for a children's book illustration:
"${sceneDescription}"

Art Style Requested: ${style}
Target Age Group: ${ageGroup}

Generate a comprehensive Storybook Concept matching this scene. Return JSON adhering to this structure:
- title: A whimsical, enchanting 2-5 word book page title.
- enhancedPrompt: An expanded, highly descriptive art prompt optimized for image generation. Describe lighting, texture, character expression, composition, brushwork, atmospheric details, and tone suitable for a children's book illustration in ${style} style. Do NOT use buzzwords like "photorealistic". Keep it artistic, magical, and evocative.
- caption: A charming, warm 2-3 sentence story excerpt or caption for this children's book page that brings the scene to life for ${ageGroup}.
- readingAge: Recommended age string (e.g. "${ageGroup}").
- artStyleDescription: A concise 1-sentence description of the visual technique and medium.
- paletteTheme: A brief 1-sentence description of the color mood (e.g., "A cozy evening palette contrasting amber warmth against deep indigo foliage.").
- storybookMoral: A gentle thought, observation, or playful question for young readers.
- colorPalette: Array of 5 distinct colors matching the scene. Each color object MUST have:
    - hex: Valid hex color code (e.g., "#F59E0B")
    - name: A playful, evocative color name (e.g., "Firefly Gold", "Midnight Moss", "Honey Butter")
    - role: The role of this color in the illustration (e.g., "Main Light", "Background Sky", "Accent Fur")`;

    let geminiMeta: any = null;
    const geminiModels = ["gemini-2.5-flash", "gemini-2.5-pro"];

    for (const gModel of geminiModels) {
      try {
        const metaResponse = await ai.models.generateContent({
          model: gModel,
          contents: metaPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                enhancedPrompt: { type: Type.STRING },
                caption: { type: Type.STRING },
                readingAge: { type: Type.STRING },
                artStyleDescription: { type: Type.STRING },
                paletteTheme: { type: Type.STRING },
                storybookMoral: { type: Type.STRING },
                colorPalette: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      hex: { type: Type.STRING },
                      name: { type: Type.STRING },
                      role: { type: Type.STRING },
                    },
                    required: ["hex", "name", "role"],
                  },
                },
              },
              required: [
                "title",
                "enhancedPrompt",
                "caption",
                "readingAge",
                "artStyleDescription",
                "paletteTheme",
                "colorPalette",
              ],
            },
          },
        });

        const rawText = metaResponse.text || "";
        geminiMeta = JSON.parse(rawText);
        if (geminiMeta) break;
      } catch (gErr: any) {
        console.warn(`Gemini metadata generation attempt (${gModel}) notice:`, gErr?.message || gErr);
      }
    }

    if (!geminiMeta) {
      // Fallback metadata if Gemini calls fail due to high demand / rate limits
      geminiMeta = {
        title: "The Magic of " + sceneDescription.slice(0, 20),
        enhancedPrompt: `${sceneDescription}, children's book illustration in ${style} style, soft lighting, vibrant colors, detailed artwork`,
        caption: `Once upon a time, ${sceneDescription}. Everything was filled with wonder and joy.`,
        readingAge: ageGroup,
        artStyleDescription: `Children's illustration in ${style}`,
        paletteTheme: "A warm and inviting storytelling color palette.",
        storybookMoral: "Every story begins with imagination.",
        colorPalette: [
          { hex: "#3B82F6", name: "Storybook Blue", role: "Sky & Shadows" },
          { hex: "#F59E0B", name: "Warm Amber", role: "Key Light" },
          { hex: "#10B981", name: "Meadow Green", role: "Nature & Background" },
          { hex: "#EC4899", name: "Blossom Pink", role: "Accents & Details" },
          { hex: "#8B5CF6", name: "Twilight Violet", role: "Depth & Contrast" },
        ],
      };
    }

    // Map aspect ratio string to valid Imagen ratio ("1:1", "4:3", "3:4", "16:9", "9:16")
    const validAspectRatios = ["1:1", "4:3", "3:4", "16:9", "9:16"];
    const targetAspectRatio = validAspectRatios.includes(aspectRatio) ? aspectRatio : "1:1";

    // Step 2: Attempt image generation with Imagen 4.0, fallback to Nano Banana if Imagen fails
    const primaryImagenModel = "imagen-4.0-generate-001";
    let imageBase64: string | null = null;
    let imagenError: string | null = null;
    let actualModelUsed: string = primaryImagenModel;

    try {
      const imageResult = await ai.models.generateImages({
        model: primaryImagenModel,
        prompt: geminiMeta.enhancedPrompt || sceneDescription,
        config: {
          numberOfImages: 1,
          outputMimeType: "image/png",
          aspectRatio: targetAspectRatio as any,
        },
      });

      const genImage = imageResult.generatedImages?.[0]?.image;
      if (genImage?.imageBytes) {
        imageBase64 = `data:image/png;base64,${genImage.imageBytes}`;
      } else {
        imagenError = `Model '${primaryImagenModel}' returned no image bytes.`;
      }
    } catch (iErr: any) {
      imagenError = iErr?.message || String(iErr) || `Failed to generate image with model ${primaryImagenModel}`;
    }

    // Fallback to Nano Banana (gemini-2.5-flash-image) if Imagen failed
    if (!imageBase64) {
      console.warn("Imagen failed. Attempting fallback to Nano Banana (gemini-2.5-flash-image)...");
      const nanoFallbackModels = ["gemini-2.5-flash-image", "gemini-3.1-flash-image"];
      for (const nanoModel of nanoFallbackModels) {
        try {
          const nanoRes = await ai.models.generateContent({
            model: nanoModel,
            contents: geminiMeta.enhancedPrompt || sceneDescription,
          });
          const parts = nanoRes.candidates?.[0]?.content?.parts || [];
          for (const part of parts) {
            if (part.inlineData && part.inlineData.data) {
              const mime = part.inlineData.mimeType || "image/png";
              imageBase64 = `data:${mime};base64,${part.inlineData.data}`;
              actualModelUsed = nanoModel;
              break;
            }
          }
          if (imageBase64) break;
        } catch (nErr: any) {
          console.warn(`Nano Banana fallback (${nanoModel}) notice:`, nErr?.message || nErr);
        }
      }
    }

    if (imageBase64) {
      return res.json({
        success: true,
        image: imageBase64,
        metadata: geminiMeta,
        modelUsed: actualModelUsed,
        aspectRatio: targetAspectRatio,
        generatedAt: new Date().toISOString(),
      });
    } else {
      // Clean, non-technical human-readable error response
      const cleanErr = formatUserFriendlyError(imagenError);
      return res.status(200).json({
        success: false,
        error: cleanErr,
        metadata: geminiMeta,
        modelUsed: primaryImagenModel,
        aspectRatio: targetAspectRatio,
        generatedAt: new Date().toISOString(),
      });
    }
  } catch (err: any) {
    console.error("Error in /api/generate-storybook:", err);
    return res.status(500).json({
      error: formatUserFriendlyError(err),
    });
  }
});

// Endpoint to retry ONLY the Imagen call using existing prompt metadata
app.post("/api/retry-imagen", async (req, res) => {
  try {
    const { enhancedPrompt, aspectRatio = "1:1" } = req.body;

    if (!enhancedPrompt) {
      return res.status(400).json({ error: "Missing enhancedPrompt for Imagen retry." });
    }

    const ai = getAI();
    const validAspectRatios = ["1:1", "4:3", "3:4", "16:9", "9:16"];
    const targetAspectRatio = validAspectRatios.includes(aspectRatio) ? aspectRatio : "1:1";

    const primaryImagenModel = "imagen-4.0-generate-001";
    let retryImageBase64: string | null = null;
    let actualModelUsed: string = primaryImagenModel;
    let retryErr: string | null = null;

    try {
      const imageResult = await ai.models.generateImages({
        model: primaryImagenModel,
        prompt: enhancedPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: "image/png",
          aspectRatio: targetAspectRatio as any,
        },
      });

      const genImage = imageResult.generatedImages?.[0]?.image;
      if (genImage?.imageBytes) {
        retryImageBase64 = `data:image/png;base64,${genImage.imageBytes}`;
      } else {
        retryErr = `Model '${primaryImagenModel}' returned no image bytes.`;
      }
    } catch (iErr: any) {
      retryErr = iErr?.message || String(iErr) || "Imagen retry failed.";
    }

    if (!retryImageBase64) {
      console.warn("Imagen retry failed. Attempting fallback to Nano Banana...");
      const nanoFallbackModels = ["gemini-2.5-flash-image", "gemini-3.1-flash-image"];
      for (const nanoModel of nanoFallbackModels) {
        try {
          const nanoRes = await ai.models.generateContent({
            model: nanoModel,
            contents: enhancedPrompt,
          });
          const parts = nanoRes.candidates?.[0]?.content?.parts || [];
          for (const part of parts) {
            if (part.inlineData && part.inlineData.data) {
              const mime = part.inlineData.mimeType || "image/png";
              retryImageBase64 = `data:${mime};base64,${part.inlineData.data}`;
              actualModelUsed = nanoModel;
              break;
            }
          }
          if (retryImageBase64) break;
        } catch (nErr: any) {
          console.warn(`Nano Banana retry fallback (${nanoModel}) notice:`, nErr?.message || nErr);
        }
      }
    }

    if (retryImageBase64) {
      return res.json({
        success: true,
        image: retryImageBase64,
        modelUsed: actualModelUsed,
      });
    } else {
      return res.json({
        success: false,
        error: formatUserFriendlyError(retryErr),
        modelUsed: primaryImagenModel,
      });
    }
  } catch (err: any) {
    return res.status(500).json({ error: formatUserFriendlyError(err) });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Storybook Sketch server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
