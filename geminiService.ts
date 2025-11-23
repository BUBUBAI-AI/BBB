
import { GoogleGenAI, Tool, Content, Part, FunctionDeclaration, Type, Schema, SchemaType } from "@google/genai";
import { Message, Role, FocusMode, GroundingSource, CustomPersona, MoodAnalysis, StickyNote } from "../types";
import { MODEL_NAME, SYSTEM_INSTRUCTION_BASE, FOCUS_PROMPTS, IMAGE_MODEL_NAME, VIDEO_MODEL_NAME } from "../constants";

const generateImageTool: FunctionDeclaration = {
  name: 'generate_image',
  description: 'Generates an image based on a text prompt. Use this when the user asks to draw, create, or generate an image.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      prompt: {
        type: Type.STRING,
        description: 'A highly detailed visual description of the image to generate.',
      },
    },
    required: ['prompt'],
  },
};

const generateVideoTool: FunctionDeclaration = {
  name: 'generate_video',
  description: 'Generates a short video based on a text prompt. Use this when the user asks to create or generate a video.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      prompt: {
        type: Type.STRING,
        description: 'A descriptive prompt for the video content.',
      },
    },
    required: ['prompt'],
  },
};

const formatHistory = (messages: Message[]): Content[] => {
  return messages.map((msg) => {
    const parts: Part[] = [];
    if (msg.text) parts.push({ text: msg.text });
    
    if (msg.images && msg.images.length > 0) {
      msg.images.forEach((imgBase64) => {
        const base64Data = imgBase64.split(',')[1] || imgBase64;
        parts.push({
          inlineData: { mimeType: 'image/jpeg', data: base64Data }
        });
      });
    }

    if (msg.videos && msg.videos.length > 0) {
       parts.push({ text: "[Video Data Processed]" });
    }
    
    return {
      role: msg.role === Role.USER ? 'user' : 'model',
      parts: parts,
    };
  });
};

export interface GeminiResponse {
  text: string;
  sources: GroundingSource[];
  toolCall?: {
    name: string;
    args: any;
  };
}

export const sendMessageToGemini = async (
  currentMessage: string,
  images: string[],
  videos: string[],
  history: Message[],
  focusMode: FocusMode,
  customPersona?: CustomPersona,
  moodAnalysis?: MoodAnalysis | null
): Promise<GeminiResponse> => {
  
  // Custom Greeting Interception
  const cleanMsg = currentMessage.trim().toLowerCase().replace(/[^a-z]/g, '');
  const greetings = ['hi', 'hello', 'hey', 'hola', 'yo', 'greetings', 'namaste'];
  
  if (history.length === 0 && greetings.includes(cleanMsg) && images.length === 0 && videos.length === 0 && !customPersona) {
     // Simulated delay for realism
     await new Promise(resolve => setTimeout(resolve, 600));
     
     return {
       text: `# ⚡ **WELCOME**\n\nI'M **BUBUBAI**.\n\nHOW CAN I HELP YOU TODAY?`,
       sources: []
     };
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  let systemInstruction = `${SYSTEM_INSTRUCTION_BASE}\n\nCurrent Focus Mode: ${focusMode}\n${FOCUS_PROMPTS[focusMode]}`;
  
  if (customPersona) {
    systemInstruction += `\n\nCUSTOM PERSONA OVERRIDE:\nYou are acting as: ${customPersona.name}\nPersona Description: ${customPersona.description}`;
  }

  // Inject Mood Context if available
  if (moodAnalysis) {
    systemInstruction += `\n\n[EMOTIONAL INTELLIGENCE ACTIVE]\nDetected User Mood: ${moodAnalysis.mood} (${moodAnalysis.emoji})\nRequired Tone Adaptation: ${moodAnalysis.toneInstruction}\nSuggested Action Context: The user has been advised to "${moodAnalysis.action}". Align your responses to support this emotional state.`;
  }

  const userParts: Part[] = [{ text: currentMessage }];
  
  // Handle Images
  images.forEach((img) => {
    const base64Data = img.split(',')[1] || img;
    userParts.push({
      inlineData: { mimeType: 'image/jpeg', data: base64Data }
    });
  });

  // Handle Videos (Current Turn)
  videos.forEach((vid) => {
    const base64Data = vid.split(',')[1] || vid;
    userParts.push({
      inlineData: { mimeType: 'video/mp4', data: base64Data }
    });
  });

  const contents: Content[] = [
    ...formatHistory(history),
    { role: 'user', parts: userParts }
  ];

  const tools: Tool[] = [
    { googleSearch: {} },
    { functionDeclarations: [generateImageTool, generateVideoTool] }
  ];

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        tools: tools,
        temperature: 0.4,
      }
    });

    const functionCalls = response.candidates?.[0]?.content?.parts?.filter(p => p.functionCall).map(p => p.functionCall);
    let toolCallResult = undefined;
    
    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls[0];
      if (call) {
        toolCallResult = {
          name: call.name,
          args: call.args
        };
      }
    }

    const responseText = response.text || (toolCallResult ? "I'm on it, Nanba." : "I couldn't generate a response.");

    const sources: GroundingSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk) => {
        if (chunk.web) {
          sources.push({
            uri: chunk.web.uri || '',
            title: chunk.web.title || 'Web Source',
          });
        }
      });
    }

    return {
      text: responseText,
      sources: sources,
      toolCall: toolCallResult
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL_NAME,
      contents: { parts: [{ text: prompt }] },
    });

    let base64Image = '';
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!base64Image) throw new Error("No image data received");
    return base64Image;
  } catch (e) {
    console.error("Image Gen Error:", e);
    throw e;
  }
};

export const generateVideo = async (prompt: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    let operation = await ai.models.generateVideos({
      model: VIDEO_MODEL_NAME,
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("No video URI received");

    return `${videoUri}&key=${process.env.API_KEY}`;
  } catch (e) {
    console.error("Video Gen Error:", e);
    throw e;
  }
};

// --- MOOD ANALYSIS SERVICE ---
export const analyzeMood = async (userInput: string): Promise<MoodAnalysis> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const prompt = `
      Analyze the emotional sentiment of the following user input: "${userInput}".
      Determine the user's mood and generate a supportive, specific action item.
      
      Return a JSON object with:
      - mood: string (e.g. Stressed, Happy, Tired, Ambitious, Creative)
      - emoji: string (a single relevant emoji)
      - action: string (A short, specific wellness or productivity action, max 10 words. e.g., "Play 'Lo-Fi Beats' playlist", "Take a 5-min breathing break", "Review your top 3 goals")
      - toneInstruction: string (Instruction for the AI on how to adapt its persona, e.g., "Be soothing and minimal", "Be high-energy and challenging")
      - colorHex: string (A hex color code matching the mood, e.g., #EF4444 for stressed, #22D3EE for calm)
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    mood: { type: Type.STRING },
                    emoji: { type: Type.STRING },
                    action: { type: Type.STRING },
                    toneInstruction: { type: Type.STRING },
                    colorHex: { type: Type.STRING }
                }
            }
        }
    });

    const json = JSON.parse(response.text);
    return json as MoodAnalysis;
};

// --- BRAINSTORMING SERVICE ---
export const getBrainstormSuggestions = async (topic: string, currentNotes: StickyNote[]): Promise<string[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const noteTexts = currentNotes.map(n => n.text).join(', ');
    const prompt = `
      You are a creative brainstorming partner.
      The topic is: "${topic}".
      Current ideas on the board: [${noteTexts}].
      
      Generate 3 DISTINCT, CREATIVE, and CONCISE new ideas (max 10 words each) that are related to the topic but offer a fresh perspective or cover a missing angle.
      Do not duplicate existing ideas.
      
      Return valid JSON string array: ["idea 1", "idea 2", "idea 3"]
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        }
    });

    return JSON.parse(response.text);
};
