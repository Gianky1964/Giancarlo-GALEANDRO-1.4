import React from 'react';

interface ObjectRemoverInputProps {
    prompt: string;
    setPrompt: (prompt: string) => void;
}

export const ObjectRemoverInput: React.FC<ObjectRemoverInputProps> = ({ prompt, setPrompt }) => {
    return (
        <div className="w-full max-w-md p-4 bg-gray-800/50 backdrop-blur-sm rounded-lg flex flex-col items-center gap-3">
             <label htmlFor="object-prompt" className="text-sm font-medium text-gray-300 self-start">
                Descrivi l'oggetto da rimuovere
            </label>
            <input
                id="object-prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="es. 'la macchina rossa' o 'la persona a sinistra'"
                className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
            />
        </div>
    );
};
