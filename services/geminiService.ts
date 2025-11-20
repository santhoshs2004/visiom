import { GoogleGenAI, Modality } from "@google/genai";
import { decodeBase64, decodeAudioData } from "../utils/audioUtils";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateImageDescription = async (base64Image: string, languageName: string): Promise<string> => {
  try {
    // Clean base64 string if it has data prefix
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: 'image/jpeg',
            },
          },
          {
            text: `Describe this image in detail in ${languageName}. Keep the description natural, engaging, and under 50 words.`,
          },
        ],
      },
    });

    return response.text || "I couldn't generate a description.";
  } catch (error) {
    console.error("Vision API Error:", error);
    throw new Error("Failed to analyze image.");
  }
};

export const generateSpeechFromText = async (
  text: string, 
  voiceName: string = 'Kore'
): Promise<AudioBuffer> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [
        {
          parts: [
            {
              text: text,
            },
          ],
        },
      ],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voiceName,
            },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data received.");
    }

    // Initialize AudioContext (must be done after user interaction usually, but here we assume flow handles it)
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const audioBytes = decodeBase64(base64Audio);
    const audioBuffer = await decodeAudioData(audioBytes, audioContext, 24000, 1);

    return audioBuffer;

  } catch (error) {
    console.error("TTS API Error:", error);
    throw new Error("Failed to generate speech.");
  }
};
