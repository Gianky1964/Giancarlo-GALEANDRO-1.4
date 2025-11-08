import React from 'react';

interface ImageExtenderInputProps {
    prompt: string;
    setPrompt: (prompt: string) => void;
}

export const ImageExtenderInput: React.FC<ImageExtenderInputProps> = ({ prompt, setPrompt }) => {
    return (
        <div className="w-full max-w-md p-4 bg-gray-800/50 backdrop-blur-sm rounded-lg flex flex-col items-center gap-3">
             <label htmlFor="extend-prompt" className="text-sm font-medium text-gray-300 self-start">
                Descrivi come estendere l'immagine
            </label>
            <textarea
                id="extend-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="es. 'un cielo blu con nuvole soffici' o 'continua la spiaggia di sabbia'"
                className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors min-h-[60px] resize-y"
                rows={2}
            />
        </div>
    );
};