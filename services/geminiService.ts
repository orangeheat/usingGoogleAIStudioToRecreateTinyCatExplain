
import { GoogleGenAI, Type } from "@google/genai";
import { ExplanationResult, StoryPart } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const explainWithSadCatStory = async (
  topic: string
): Promise<ExplanationResult> => {
  // 1. Generate the story structure
  const storyResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Explain "${topic}" through a series of 3 to 4 very short, sad, and naive story panels.
    Protagonists: A crowd of many tiny, simple cats who are lost and confused.
    Tone: Heartbreakingly simple, fragile, and poetic.
    Each panel must be exactly one short sentence.
    Return the result as a JSON array of objects, each with a 'text' field (the story sentence) and an 'imagePrompt' field (a very simple visual description of the scene).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            imagePrompt: { type: Type.STRING }
          },
          required: ["text", "imagePrompt"]
        }
      },
      systemInstruction: "You are the narrator of the 'Collective of Tiny Sad Cats'. Your stories are short, naive, and reflect the confusion of tiny creatures in a big, cold world."
    }
  });

  const storyPartsData = JSON.parse(storyResponse.text);
  const parts: StoryPart[] = [];

  // 2. Generate images for each part
  // We'll process them sequentially to avoid overwhelming or hitting limits, 
  // though they could be parallelized if needed.
  for (const partData of storyPartsData) {
    const imagePrompt = `Ultra-minimalist black and white ink drawing on a plain white background. 
      Crude, simple shaky lines, like a child's doodle. 
      Subject: Many tiny, simple stick-figure-like cats. 
      Scene: ${partData.imagePrompt}. 
      Style: Plain, stark, high contrast, lots of empty white space, no shading.`;

    const imageResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: imagePrompt }] },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    let imageUrl = undefined;
    for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    parts.push({
      text: partData.text,
      imageUrl
    });
  }

  return {
    topic,
    parts
  };
};
