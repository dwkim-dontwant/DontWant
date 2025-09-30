
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates an image of a person at a future age using the Gemini API.
 * @param base64ImageData The base64 encoded string of the original image.
 * @param mimeType The MIME type of the original image.
 * @param years The number of years to age the person in the image.
 * @returns A promise that resolves to the base64 encoded string of the generated image.
 */
export const generateFutureImage = async (
    base64ImageData: string, 
    mimeType: string, 
    years: number
): Promise<string> => {
    let agingInstructions = `Make this person look ${years} years older. Maintain a photorealistic style.`;

    if (years >= 45) {
        agingInstructions += " Add significant signs of aging like deep wrinkles, considerable hair thinning or baldness, and age spots. The person might have some yellowed or missing teeth.";
    } else if (years >= 30) {
        agingInstructions += " Add noticeable wrinkles around the eyes and mouth, more widespread grey hair, and slightly sagging skin.";
    } else if (years >= 20) {
        agingInstructions += " Add some fine lines, especially around the eyes, and a few strands of grey hair.";
    } else { // 10-19 years
        agingInstructions += " Add subtle signs of aging like light wrinkles.";
    }

    agingInstructions += " The output should only be the edited image.";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: agingInstructions,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        if (response.candidates && response.candidates.length > 0) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    return part.inlineData.data;
                }
            }
        }
        
        throw new Error("AI가 이미지를 생성하지 못했습니다. 다른 이미지를 시도해 보세요.");

    } catch (error) {
        console.error("Error generating future image:", error);
        if (error instanceof Error) {
           throw new Error(`이미지 생성 중 오류가 발생했습니다: ${error.message}`);
        }
        throw new Error("이미지 생성 중 알 수 없는 오류가 발생했습니다.");
    }
};
