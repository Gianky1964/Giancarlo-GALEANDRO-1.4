import React from 'react';

interface ImageResizeControlsProps {
    width: number | '';
    setWidth: (value: number | '') => void;
    height: number | '';
    setHeight: (value: number | '') => void;
    keepAspectRatio: boolean;
    setKeepAspectRatio: (value: boolean) => void;
    originalDimensions: { width: number; height: number } | null;
}

export const ImageResizeControls: React.FC<ImageResizeControlsProps> = ({
    width,
    setWidth,
    height,
    setHeight,
    keepAspectRatio,
    setKeepAspectRatio,
    originalDimensions,
}) => {
    const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newWidthStr = e.target.value;
        const newWidth = newWidthStr === '' ? '' : parseInt(newWidthStr, 10);
        
        if (newWidth !== '' && isNaN(newWidth)) return;
        
        setWidth(newWidth);
        
        if (keepAspectRatio && originalDimensions && newWidth !== '' && newWidth > 0) {
            const ratio = originalDimensions.height / originalDimensions.width;
            setHeight(Math.round(newWidth * ratio));
        }
    };

    const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newHeightStr = e.target.value;
        const newHeight = newHeightStr === '' ? '' : parseInt(newHeightStr, 10);
        
        if (newHeight !== '' && isNaN(newHeight)) return;

        setHeight(newHeight);
        
        if (keepAspectRatio && originalDimensions && newHeight !== '' && newHeight > 0) {
            const ratio = originalDimensions.width / originalDimensions.height;
            setWidth(Math.round(newHeight * ratio));
        }
    };


    return (
        <div className="w-full max-w-md p-4 bg-gray-800/50 backdrop-blur-sm rounded-lg flex flex-col items-center gap-4">
            <div className="w-full flex items-center justify-between gap-4">
                <div className="flex-1">
                    <label htmlFor="width-input" className="block text-sm font-medium text-gray-300 mb-1">
                        Larghezza (px)
                    </label>
                    <input
                        id="width-input"
                        type="number"
                        value={width}
                        onChange={handleWidthChange}
                        placeholder="es. 1080"
                        min="1"
                        className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                    />
                </div>
                <div className="flex-1">
                     <label htmlFor="height-input" className="block text-sm font-medium text-gray-300 mb-1">
                        Altezza (px)
                    </label>
                    <input
                        id="height-input"
                        type="number"
                        value={height}
                        onChange={handleHeightChange}
                        placeholder="es. 1080"
                        min="1"
                        className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                    />
                </div>
            </div>
             <div className="w-full flex items-center justify-start">
                <label className="flex items-center text-sm text-gray-300 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={keepAspectRatio}
                        onChange={(e) => setKeepAspectRatio(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-purple-600 focus:ring-purple-500 accent-purple-500"
                    />
                    <span className="ml-2">Mantieni proporzioni</span>
                </label>
            </div>
        </div>
    );
};
