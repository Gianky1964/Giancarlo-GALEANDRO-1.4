import React from 'react';
import { CloseIcon } from './icons/CloseIcon';

interface DownloadOptionsProps {
    isOpen: boolean;
    onClose: () => void;
    onDownload: (format: 'png' | 'jpg') => void;
}

export const DownloadOptions: React.FC<DownloadOptionsProps> = ({ isOpen, onClose, onDownload }) => {
    if (!isOpen) {
        return null;
    }

    const handleDownload = (format: 'png' | 'jpg') => {
        onDownload(format);
        onClose();
    };

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="relative w-full max-w-sm p-6 bg-gray-800 rounded-2xl shadow-xl border border-gray-700"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors p-1"
                    aria-label="Chiudi"
                >
                    <CloseIcon />
                </button>
                <h3 className="text-xl font-semibold text-white mb-4">
                    Scegli il formato
                </h3>
                <div className="flex flex-col gap-3">
                    <button
                        onClick={() => handleDownload('png')}
                        className="w-full text-left p-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
                    >
                        <p className="font-semibold text-white">PNG</p>
                        <p className="text-sm text-gray-400">Ideale per immagini con trasparenza.</p>
                    </button>
                    <button
                        onClick={() => handleDownload('jpg')}
                        className="w-full text-left p-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
                    >
                        <p className="font-semibold text-white">JPG</p>
                        <p className="text-sm text-gray-400">Ottimo per foto e condivisione web.</p>
                    </button>
                </div>
            </div>
        </div>
    );
};