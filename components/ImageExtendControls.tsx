import React from 'react';

export type Direction = 'up' | 'down' | 'left' | 'right';

interface ImageExtendControlsProps {
    onDirectionSelect: (direction: Direction) => void;
    selectedDirection: Direction | null;
}

const ArrowUp: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
);
const ArrowDown: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>
);
const ArrowLeft: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
);
const ArrowRight: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
);

const DIRECTIONS: { dir: Direction; label: string; icon: React.FC<{className?: string}> }[] = [
    { dir: 'up', label: 'Su', icon: ArrowUp },
    { dir: 'down', label: 'Giu', icon: ArrowDown },
    { dir: 'left', label: 'Sinistra', icon: ArrowLeft },
    { dir: 'right', label: 'Destra', icon: ArrowRight },
];

export const ImageExtendControls: React.FC<ImageExtendControlsProps> = ({ onDirectionSelect, selectedDirection }) => {
    
    const baseClasses = "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900";
    const activeClasses = "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md";
    const inactiveClasses = "bg-gray-700 text-gray-300 hover:bg-gray-600";

    return (
         <div className="w-full max-w-md p-4 bg-gray-800/50 backdrop-blur-sm rounded-lg flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-gray-300 self-start">
                Scegli una direzione per estendere
            </p>
            <div className="w-full flex items-center justify-center flex-wrap gap-3">
                {DIRECTIONS.map(({ dir, label, icon: Icon }) => (
                    <button
                        key={dir}
                        onClick={() => onDirectionSelect(dir)}
                        className={`${baseClasses} ${selectedDirection === dir ? activeClasses : inactiveClasses}`}
                        title={`Estendi verso ${label.toLowerCase()}`}
                    >
                        <Icon className="w-4 h-4" />
                        <span>{label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};