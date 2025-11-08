import React, { useState, useRef, useEffect } from 'react';

interface FormatSelectorProps {
    selectedFormat: string;
    onFormatChange: (format: string) => void;
}

const ChevronDown: React.FC = () => (
    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
    </svg>
);

export const FormatSelector: React.FC<FormatSelectorProps> = ({ selectedFormat, onFormatChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    
    const supportedFormats = ['png', 'jpg', 'webp'];
    const unsupportedFormats = ['bmp', 'tga', 'tiff'];

    const handleSelect = (format: string) => {
        onFormatChange(format);
        setIsOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="relative" ref={containerRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between w-28 h-[44px] px-3 bg-gray-700/80 backdrop-blur-sm border border-gray-600 rounded-full text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
            >
                <span>.{selectedFormat.toUpperCase()}</span>
                <ChevronDown />
            </button>

            {isOpen && (
                <div className="absolute z-10 top-full right-0 mt-2 w-36 bg-gray-800 border border-gray-700 rounded-lg shadow-lg overflow-hidden">
                    <ul>
                        {supportedFormats.map(format => (
                             <li key={format}>
                                <button
                                    onClick={() => handleSelect(format)}
                                    className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-purple-600 transition-colors"
                                >
                                    .{format.toUpperCase()}
                                </button>
                            </li>
                        ))}
                        <li className="border-t border-gray-700 my-1"></li>
                        {unsupportedFormats.map(format => (
                             <li key={format}>
                                <button
                                    disabled
                                    className="w-full text-left px-4 py-2 text-sm text-gray-500 cursor-not-allowed"
                                    title="Non supportato dal browser"
                                >
                                    .{format.toUpperCase()}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};
