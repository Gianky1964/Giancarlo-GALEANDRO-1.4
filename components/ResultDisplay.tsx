import React from 'react';
import { Spinner } from './Spinner';
import { DownloadIcon } from './icons/DownloadIcon';
import { Mode } from './ModeSelector';
import { FormatSelector } from './FormatSelector';


interface ResultDisplayProps {
    imageUrl: string | null;
    isLoading: boolean;
    error: string | null;
    onDownload: () => void;
    mode: Mode;
    downloadFormat: string;
    setDownloadFormat: (format: string) => void;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ imageUrl, isLoading, error, onDownload, mode, downloadFormat, setDownloadFormat }) => {
    
    const getLoadingMessage = () => {
        switch(mode) {
            case 'background':
                return 'Sto rimuovendo lo sfondo...';
            case 'object':
                return 'Sto rimuovendo l\'oggetto...';
            case 'selection':
                return 'Sto elaborando la selezione...';
            case 'extend':
                return 'Sto estendendo l\'immagine...';
            case 'generate':
                return 'Sto generando l\'immagine...';
            case 'transform':
                return 'Sto applicando le trasformazioni...';
            case 'resize':
                return 'Sto ridimensionando l\'immagine...';
            default:
                return 'Elaborazione in corso...';
        }
    }
    
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center h-full">
                    <Spinner />
                    <p className="mt-4 text-gray-400 text-center">{getLoadingMessage()}</p>
                </div>
            );
        }

        if (error) {
            return (
                <div className="flex items-center justify-center h-full text-center text-red-400 p-4">
                    <p>{error}</p>
                </div>
            );
        }

        if (imageUrl) {
            return (
                <>
                   <div 
                       className="w-full h-full bg-cover rounded-lg"
                       style={{backgroundImage: 'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAADFJREFUOE9jZGBgEGHAD97/159hB/A/lUj8j8nkfxKLP1H5D0r+oygAVM0g4gAAnM4FxAOt2xIAAAAASUVORK5CYII=")'}}
                   >
                        <img src={imageUrl} alt="Risultato" className="w-full h-full object-contain rounded-lg" />
                    </div>
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                        <FormatSelector 
                            selectedFormat={downloadFormat}
                            onFormatChange={setDownloadFormat}
                        />
                        <button 
                            onClick={onDownload}
                            className="text-white rounded-full p-3 shadow-lg bg-purple-600 hover:bg-purple-700 transform transition-all duration-300 ease-in-out"
                            title="Scarica Immagine"
                        >
                            <DownloadIcon />
                        </button>
                    </div>
                </>
            );
        }

        return (
            <div className="flex items-center justify-center h-full text-gray-500">
                <p>{mode === 'generate' ? "L'immagine generata apparirà qui" : "Il risultato apparirà qui"}</p>
            </div>
        );
    };

    return (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-lg p-6 flex flex-col items-center justify-center w-full aspect-square relative transition-all duration-300">
            <h2 className="text-2xl font-semibold text-gray-200 mb-4 absolute top-6">Risultato</h2>
            <div className="w-full h-full mt-12">
                {renderContent()}
            </div>
        </div>
    );
};