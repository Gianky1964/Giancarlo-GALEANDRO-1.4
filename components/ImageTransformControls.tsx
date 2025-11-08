import React from 'react';
import { RotateLeftIcon } from './icons/RotateLeftIcon';
import { RotateRightIcon } from './icons/RotateRightIcon';
import { FlipHorizontalIcon } from './icons/FlipHorizontalIcon';
import { FlipVerticalIcon } from './icons/FlipVerticalIcon';

interface ImageTransformControlsProps {
    rotation: number;
    setRotation: (value: React.SetStateAction<number>) => void;
    scale: number;
    setScale: (value: React.SetStateAction<number>) => void;
    flip: { horizontal: boolean; vertical: boolean };
    setFlip: (value: React.SetStateAction<{ horizontal: boolean; vertical: boolean }>) => void;
}

export const ImageTransformControls: React.FC<ImageTransformControlsProps> = ({ rotation, setRotation, scale, setScale, flip, setFlip }) => {
    
    const handleRotateLeft = () => setRotation(prev => (prev - 90 + 360) % 360);
    const handleRotateRight = () => setRotation(prev => (prev + 90) % 360);
    const handleFlipHorizontal = () => setFlip(prev => ({ ...prev, horizontal: !prev.horizontal }));
    const handleFlipVertical = () => setFlip(prev => ({ ...prev, vertical: !prev.vertical }));
    
    const buttonBaseClasses = "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900";
    const buttonInactiveClasses = "bg-gray-700 text-gray-300 hover:bg-gray-600";
    const buttonActiveClasses = "bg-purple-600 text-white shadow-sm";

    return (
        <div className="w-full max-w-md p-4 bg-gray-800/50 backdrop-blur-sm rounded-lg flex flex-col items-center gap-4">
            
            {/* Rotate Controls */}
            <div className="w-full">
                <p className="text-sm font-medium text-gray-300 mb-2">Ruota</p>
                <div className="flex items-center justify-center gap-3">
                    <button onClick={handleRotateLeft} className={`${buttonBaseClasses} ${buttonInactiveClasses}`} title="Ruota a sinistra di 90°">
                        <RotateLeftIcon />
                        <span>Sinistra</span>
                    </button>
                     <button onClick={handleRotateRight} className={`${buttonBaseClasses} ${buttonInactiveClasses}`} title="Ruota a destra di 90°">
                        <RotateRightIcon />
                        <span>Destra</span>
                    </button>
                </div>
            </div>

            {/* Flip Controls */}
            <div className="w-full">
                <p className="text-sm font-medium text-gray-300 mb-2">Specchia</p>
                <div className="flex items-center justify-center gap-3">
                    <button onClick={handleFlipHorizontal} className={`${buttonBaseClasses} ${flip.horizontal ? buttonActiveClasses : buttonInactiveClasses}`} title="Specchia orizzontalmente">
                        <FlipHorizontalIcon />
                        <span>Orizzontale</span>
                    </button>
                     <button onClick={handleFlipVertical} className={`${buttonBaseClasses} ${flip.vertical ? buttonActiveClasses : buttonInactiveClasses}`} title="Specchia verticalmente">
                        <FlipVerticalIcon />
                        <span>Verticale</span>
                    </button>
                </div>
            </div>

            {/* Scale Controls */}
            <div className="w-full">
                <p className="text-sm font-medium text-gray-300 mb-2">Dimensiona ({Math.round(scale * 100)}%)</p>
                <div className="flex items-center justify-center gap-3">
                    <input 
                        type="range" 
                        min="0.1" 
                        max="2" 
                        step="0.01"
                        value={scale}
                        onChange={(e) => setScale(Number(e.target.value))}
                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                </div>
            </div>
        </div>
    );
};