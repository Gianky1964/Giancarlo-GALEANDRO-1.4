import { GoogleGenAI, Modality } from "@google/genai";
import { Direction } from "../components/ImageExtendControls";

export async function removeBackground(base64Image: string, mimeType: string): Promise<string> {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const base64Data = base64Image.split(',')[1];

    const promptText = 'Remove the background of this image, leaving only the main subject. The resulting image must have a transparent background. The output must be a PNG file.';

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: base64Data,
                        mimeType: mimeType,
                    },
                },
                {
                    text: promptText,
                },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    
    if (firstPart && firstPart.inlineData) {
        const resultBase64 = firstPart.inlineData.data;
        const resultMimeType = firstPart.inlineData.mimeType || 'image/png';
        return `data:${resultMimeType};base64,${resultBase64}`;
    }

    throw new Error('No image was returned from the API. The model may not have been able to process the request.');
}

export async function removeObject(base64Image: string, mimeType: string, objectToRemove: string): Promise<string> {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const base64Data = base64Image.split(',')[1];

    const promptText = `In this image, please remove the following object: "${objectToRemove}". Fill in the area where the object was removed, making it look natural and consistent with the surroundings. The output must be a high-quality image of the same dimensions.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: base64Data,
                        mimeType: mimeType,
                    },
                },
                {
                    text: promptText,
                },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    
    if (firstPart && firstPart.inlineData) {
        const resultBase64 = firstPart.inlineData.data;
        const resultMimeType = firstPart.inlineData.mimeType || 'image/png';
        return `data:${resultMimeType};base64,${resultBase64}`;
    }

    throw new Error('No image was returned from the API. The model may not have been able to process the request.');
}

export async function removeObjectByMask(base64Image: string, mimeType: string, base64Mask: string): Promise<string> {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const originalImageData = base64Image.split(',')[1];
    const maskData = base64Mask.split(',')[1];

    const promptText = `Use the second image as a mask on the first image. The white area in the mask indicates the part to be removed from the first image. Remove this area and fill it in realistically and plausibly, making it blend seamlessly with the surrounding context.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    text: promptText,
                },
                {
                    inlineData: {
                        data: originalImageData,
                        mimeType: mimeType,
                    },
                },
                {
                    inlineData: {
                        data: maskData,
                        mimeType: 'image/png',
                    },
                },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    
    if (firstPart && firstPart.inlineData) {
        const resultBase64 = firstPart.inlineData.data;
        const resultMimeType = firstPart.inlineData.mimeType || 'image/png';
        return `data:${resultMimeType};base64,${resultBase64}`;
    }

    throw new Error('No image was returned from the API. The model may not have been able to process the request.');
}

export async function generateImage(prompt: string): Promise<string> {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
    });

    const generatedImage = response.generatedImages?.[0];

    if (generatedImage && generatedImage.image?.imageBytes) {
        const resultBase64 = generatedImage.image.imageBytes;
        return `data:image/jpeg;base64,${resultBase64}`;
    }

    throw new Error('No image was returned from the API. The model may not have been able to process the request.');
}

async function createPaddedImageAndMask(base64Image: string, direction: Direction, mimeType: string): Promise<{ paddedImage: string; mask: string }> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
            const { width, height } = image;
            const extendRatio = 1.5;
            
            let newWidth = width, newHeight = height;
            let drawX = 0, drawY = 0;
            let maskX = 0, maskY = 0, maskW = 0, maskH = 0;

            switch(direction) {
                case 'up':
                    newHeight = height * extendRatio;
                    drawY = height * (extendRatio - 1);
                    maskW = newWidth;
                    maskH = drawY;
                    break;
                case 'down':
                    newHeight = height * extendRatio;
                    drawY = 0;
                    maskY = height;
                    maskW = newWidth;
                    maskH = newHeight - height;
                    break;
                case 'left':
                    newWidth = width * extendRatio;
                    drawX = width * (extendRatio - 1);
                    maskW = drawX;
                    maskH = newHeight;
                    break;
                case 'right':
                    newWidth = width * extendRatio;
                    drawX = 0;
                    maskX = width;
                    maskW = newWidth - width;
                    maskH = newHeight;
                    break;
            }

            const canvas = document.createElement('canvas');
            canvas.width = newWidth;
            canvas.height = newHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Could not get canvas context'));

            // If the original image is a JPG, the canvas might have a black background by default.
            // Fill with white to avoid dark borders when extending.
            if (mimeType === 'image/jpeg') {
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, newWidth, newHeight);
            }
            
            ctx.drawImage(image, drawX, drawY);

            const validMimeType = ['image/jpeg', 'image/png', 'image/webp'].includes(mimeType) ? mimeType : 'image/jpeg';
            const paddedImage = canvas.toDataURL(validMimeType);

            const maskCanvas = document.createElement('canvas');
            maskCanvas.width = newWidth;
            maskCanvas.height = newHeight;
            const maskCtx = maskCanvas.getContext('2d');
            if (!maskCtx) return reject(new Error('Could not get mask canvas context'));
            maskCtx.fillStyle = 'white';
            maskCtx.fillRect(maskX, maskY, maskW, maskH);
            const mask = maskCanvas.toDataURL('image/png');

            resolve({ paddedImage, mask });
        };
        image.onerror = (err) => reject(err);
        image.src = base64Image;
    });
}

export async function extendImage(base64Image: string, mimeType: string, extendPrompt: string, direction: Direction): Promise<string> {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const { paddedImage, mask } = await createPaddedImageAndMask(base64Image, direction, mimeType);

    const paddedImageData = paddedImage.split(',')[1];
    const maskData = mask.split(',')[1];

    const promptText = `Use the second image as a mask on the first image. The white area in the mask indicates the empty area to be filled. Extend the original image into this empty area, making it blend seamlessly with the existing content. Use the following description as a creative guide: "${extendPrompt}"`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                 {
                    text: promptText,
                },
                {
                    inlineData: {
                        data: paddedImageData,
                        mimeType: mimeType,
                    },
                },
                {
                     inlineData: {
                        data: maskData,
                        mimeType: 'image/png',
                    },
                }
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    
    if (firstPart && firstPart.inlineData) {
        const resultBase64 = firstPart.inlineData.data;
        const resultMimeType = firstPart.inlineData.mimeType || 'image/png';
        return `data:${resultMimeType};base64,${resultBase64}`;
    }

    throw new Error('No image was returned from the API. The model may not have been able to process the request.');
}