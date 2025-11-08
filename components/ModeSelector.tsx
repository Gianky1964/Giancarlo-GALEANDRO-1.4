import React from 'react';

export type Mode = 'background' | 'object' | 'selection' | 'generate' | 'extend' | 'transform' | 'resize';

interface ModeSelectorProps {
    mode: Mode;
    setMode: (mode: Mode) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, setMode }) => {
    const baseClasses = "px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900";
    const activeClasses = "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md";
    const inactiveClasses = "bg-gray-700 text-gray-300 hover:bg-gray-600";

    return (
        <div className="flex flex-wrap justify-center p-1 gap-1 bg-gray-800/50 backdrop-blur-sm rounded-lg">
             <button
                onClick={() => setMode('generate')}
                className={`${baseClasses} ${mode === 'generate' ? activeClasses : inactiveClasses}`}
            >
                Genera Immagine
            </button>
            <button
                onClick={() => setMode('transform')}
                className={`${baseClasses} ${mode === 'transform' ? activeClasses : inactiveClasses}`}
            >
                Trasforma
            </button>
            <button
                onClick={() => setMode('resize')}
                className={`${baseClasses} ${mode === 'resize' ? activeClasses : inactiveClasses}`}
            >
                Ridimensiona
            </button>
            <button
                onClick={() => setMode('background')}
                className={`${baseClasses} ${mode === 'background' ? activeClasses : inactiveClasses}`}
            >
                Rimuovi Sfondo
            </button>
            <button
                onClick={() => setMode('object')}
                className={`${baseClasses} ${mode === 'object' ? activeClasses : inactiveClasses}`}
            >
                Rimuovi Oggetto
            </button>
            <button
                onClick={() => setMode('selection')}
                className={`${baseClasses} ${mode === 'selection' ? activeClasses : inactiveClasses}`}
            >
                Rimuovi Selezione
            </button>
             <button
                onClick={() => setMode('extend')}
                className={`${baseClasses} ${mode === 'extend' ? activeClasses : inactiveClasses}`}
            >
                Estendi Immagine
            </button>
        </div>
    );
};
