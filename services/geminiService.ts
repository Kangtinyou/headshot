
import { GoogleGenAI, Modality } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
const model = ai.models;

function fileToGenerativePart(base64: string, mimeType: string) {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
}

// A utility to get MIME type from base64 string
const getMimeType = (base64: string): string => {
  const mime = base64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
  if (mime && mime.length) {
    return mime[1];
  }
  return 'image/png'; // default
};

// A utility to strip data URL prefix from base64 string
const cleanBase64 = (base64: string): string => {
    return base64.substring(base64.indexOf(',') + 1);
}

export const generateHeadshot = async (
  imageBase64: string,
  prompt: string
): Promise<string> => {
  const mimeType = getMimeType(imageBase64);
  const cleanImage = cleanBase64(imageBase64);

  const imagePart = fileToGenerativePart(cleanImage, mimeType);
  const textPart = { text: prompt };

  const response: GenerateContentResponse = await model.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: {
      parts: [imagePart, textPart],
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
        const resultMimeType = part.inlineData.mimeType;
        const resultBase64 = part.inlineData.data;
        return `data:${resultMimeType};base64,${resultBase64}`;
    }
  }

  throw new Error("AI did not return an image. Please try again.");
};


export const removeBackground = async (
    imageBase64: string,
  ): Promise<string> => {
    const mimeType = getMimeType(imageBase64);
    const cleanImage = cleanBase64(imageBase64);
  
    const imagePart = fileToGenerativePart(cleanImage, mimeType);
    const textPart = { text: "Remove the background from this image completely, making it transparent. Output a PNG file." };
  
    const response: GenerateContentResponse = await model.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });
  
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.mimeType.includes('png')) {
          const resultMimeType = part.inlineData.mimeType;
          const resultBase64 = part.inlineData.data;
          return `data:${resultMimeType};base64,${resultBase64}`;
      }
    }
  
    throw new Error("AI could not remove the background. Please try again.");
  };
