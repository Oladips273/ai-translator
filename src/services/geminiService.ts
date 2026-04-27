import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const sourceName = sourceLang === 'auto' ? 'the source language' : sourceLang;
  const targetName = targetLang;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Translate the following text from ${sourceName} to ${targetName}. Only return the translated text without any explanations.\n\nText: ${text}`,
  });

  return response.text || "";
}

export async function generateSpeech(
  text: string,
  voiceName: string = 'Kore'
): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-tts-preview",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName as any },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio data received from Gemini");

  return `data:audio/mpeg;base64,${base64Audio}`;
}

export async function liveTranscription(audioBase64: string, targetLang: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { mimeType: "audio/wav", data: audioBase64 } },
        { text: `Transcribe this audio and translate it to ${targetLang}. Return only the translation.` }
      ]
    },
  });

  return response.text || "";
}
