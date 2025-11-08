import React from 'react';

interface ColorPickerProps {
    selectedColor: string;
    onColorChange: (color: string) => void;
}

const PRESET_COLORS = ['#FFFFFF', '#000000', '#3B82F6', '#10B981', '#EF4444', '#F97316'];

const TransparentIcon = () => (
    <svg className="w-full h-full rounded-full" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <pattern id="checkerboard" patternUnits="userSpaceOnUse" width="8" height="8">
                <rect width="4" height="4" fill="#A1A1AA"/>
                <rect x="4" y="4" width="4" height="4" fill="#A1A1AA"/>
                <rect y="4" width="4" height="4" fill="white"/>
                <rect x="4" width="4" height="4" fill="white"/>
            </pattern>
        </defs>
        <circle cx="12" cy="12" r="11" fill="url(#checkerboard)" stroke="#71717A" strokeWidth="1"/>
        <path d="M4.92893 19.0711L19.0711 4.92893" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
);


export const ColorPicker: React.FC<ColorPickerProps> = ({ selectedColor, onColorChange }) => {
    const isPreset = PRESET_COLORS.map(c => c.toLowerCase()).includes(selectedColor.toLowerCase());
    const isTransparent = selectedColor === 'transparent';
    const isCustom = !isPreset && !isTransparent;

    return (
        <div className="w-full max-w-md p-4 bg-gray-800/50 backdrop-blur-sm rounded-lg flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-gray-300">
                Scegli un colore di sfondo
            </p>
            <div className="flex items-center justify-center flex-wrap gap-3">
                <button
                    type="button"
                    onClick={() => onColorChange('transparent')}
                    className={`w-8 h-8 rounded-full border-2 p-0 transition-transform transform hover:scale-110 focus:outline-none ${isTransparent ? 'border-purple-400 ring-2 ring-purple-400' : 'border-gray-500'}`}
                    title="Trasparente"
                >
                   <TransparentIcon />
                </button>

                {PRESET_COLORS.map(color => (
                    <button
                        key={color}
                        type="button"
                        onClick={() => onColorChange(color)}
                        className={`w-8 h-8 rounded-full border-2 transition-transform transform hover:scale-110 focus:outline-none ${selectedColor.toLowerCase() === color.toLowerCase() ? 'border-purple-400 ring-2 ring-purple-400' : 'border-gray-500'}`}
                        style={{ backgroundColor: color }}
                        title={color}
                    />
                ))}
                
                <label htmlFor="custom-color-picker" className={`relative w-8 h-8 rounded-full border-2 cursor-pointer transition-transform transform hover:scale-110 focus-within:scale-110 ${isCustom ? 'border-purple-400 ring-2 ring-purple-400' : 'border-gray-500'}`}>
                    <div className="w-full h-full rounded-full pointer-events-none" style={{ background: isCustom ? selectedColor : 'conic-gradient(from 180deg at 50% 50%, #FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FF0000)' }}></div>
                    <input
                        id="custom-color-picker"
                        type="color"
                        value={isCustom ? selectedColor : '#ffffff'}
                        onChange={(e) => onColorChange(e.target.value)}
                        className="opacity-0 w-full h-full absolute inset-0 cursor-pointer"
                        title="Colore personalizzato"
                    />
                </label>
            </div>
        </div>
    );
};