import React from 'react';

interface ImageGeneratorInputProps {
    prompt: string;
    setPrompt: (prompt: string) => void;
}

export const ImageGeneratorInput: React.FC<ImageGeneratorInputProps> = ({ prompt, setPrompt }) => {
    return (
        <div className="w-full p-4 bg-gray-800/50 backdrop-blur-sm rounded-lg flex flex-col items-center gap-3">
             <label htmlFor="generation-prompt" className="text-lg font-medium text-gray-300 self-start">
                Descrivi l'immagine che vuoi creare
            </label>
            <textarea
                id="generation-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="es. 'Un astronauta a cavallo di un unicorno sulla luna, stile acquerello'"
                className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors min-h-[80px] resize-y"
                rows={3}
            />
        </div>
    );
};