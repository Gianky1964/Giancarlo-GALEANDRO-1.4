import React, { useRef, useCallback, useState, useEffect } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { CloseIcon } from './icons/CloseIcon';
import { Mode } from './ModeSelector';

interface ImageInputProps {
    onImageSelect: (file: File) => void;
    imageUrl: string | null;
    onClear: () => void;
    mode: Mode;
    onMaskChange: (mask: string | null) => void;
}

const BrushIcon: React.FC = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
);
const EraseIcon: React.FC = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 2.5v6h6M21.5 21.5v-6h-6M2.5 21.5h6v-6M21.5 2.5h-6v6"></path><path d="M12 2.5v19M2.5 12h19"></path></svg>
);


export const ImageInput: React.FC<ImageInputProps> = ({ onImageSelect, imageUrl, onClear, mode, onMaskChange }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const imageCanvasRef = useRef<HTMLCanvasElement>(null);
    const drawCanvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const [isDrawing, setIsDrawing] = useState(false);
    const [brushSize, setBrushSize] = useState(40);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onImageSelect(file);
        }
    };

    const handleClick = () => {
        inputRef.current?.click();
    };
    
    const handleClearMask = () => {
        const canvas = drawCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        onMaskChange(null);
    };

    useEffect(() => {
        if (!imageUrl || !containerRef.current) return;
        
        const image = new Image();
        image.src = imageUrl;
        image.onload = () => {
            const container = containerRef.current;
            if (!container) return;

            const { clientWidth: containerWidth, clientHeight: containerHeight } = container;
            const imageAspectRatio = image.width / image.height;
            const containerAspectRatio = containerWidth / containerHeight;
            
            let canvasWidth, canvasHeight;
            if (imageAspectRatio > containerAspectRatio) {
                canvasWidth = containerWidth;
                canvasHeight = containerWidth / imageAspectRatio;
            } else {
                canvasHeight = containerHeight;
                canvasWidth = containerHeight * imageAspectRatio;
            }
            
            const canvases = [imageCanvasRef.current, drawCanvasRef.current];
            canvases.forEach(canvas => {
                if (canvas) {
                    canvas.width = canvasWidth;
                    canvas.height = canvasHeight;
                }
            });

            const imageCtx = imageCanvasRef.current?.getContext('2d');
            if (imageCtx) {
                imageCtx.clearRect(0, 0, canvasWidth, canvasHeight);
                imageCtx.drawImage(image, 0, 0, canvasWidth, canvasHeight);
            }
            handleClearMask();
        };

    }, [imageUrl, mode]);

    const getCoords = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
        const canvas = drawCanvasRef.current;
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        
        let clientX, clientY;
        if ('touches' in e.nativeEvent) {
            clientX = e.nativeEvent.touches[0].clientX;
            clientY = e.nativeEvent.touches[0].clientY;
        } else {
            clientX = e.nativeEvent.clientX;
            clientY = e.nativeEvent.clientY;
        }

        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    const isDrawingEnabled = mode === 'selection';

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawingEnabled) return;
        const coords = getCoords(e);
        if (!coords) return;
        setIsDrawing(true);
        const ctx = drawCanvasRef.current?.getContext('2d');
        if (!ctx) return;
        ctx.beginPath();
        ctx.moveTo(coords.x, coords.y);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing || !isDrawingEnabled) return;
        e.preventDefault();
        const coords = getCoords(e);
        if (!coords) return;
        const ctx = drawCanvasRef.current?.getContext('2d');
        if (!ctx) return;
        ctx.lineTo(coords.x, coords.y);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
    };

    const stopDrawing = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        const canvas = drawCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.closePath();
        const maskDataUrl = canvas.toDataURL(); // PNG with transparency
        onMaskChange(maskDataUrl);
    };

    const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.classList.remove('border-purple-400', 'bg-gray-800');
        const file = event.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
            onImageSelect(file);
        }
    }, [onImageSelect]);

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.classList.add('border-purple-400', 'bg-gray-800');
    };

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.classList.remove('border-purple-400', 'bg-gray-800');
    };

    return (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-lg p-6 flex flex-col items-center justify-center w-full aspect-square relative transition-all duration-300">
            <h2 className="text-2xl font-semibold text-gray-200 mb-4 absolute top-6">Immagine Originale</h2>
            {imageUrl ? (
                <>
                    <div ref={containerRef} className="w-full h-full relative mt-12 flex items-center justify-center">
                        <canvas ref={imageCanvasRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                        <canvas 
                            ref={drawCanvasRef} 
                            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${isDrawingEnabled ? 'cursor-crosshair' : 'cursor-default'} touch-none`}
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={startDrawing}
                            onTouchMove={draw}
                            onTouchEnd={stopDrawing}
                        />
                    </div>
                     {isDrawingEnabled && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-11/12 bg-gray-900/60 backdrop-blur-sm p-2 rounded-lg flex items-center justify-center gap-4">
                            <BrushIcon />
                            <input 
                                type="range" 
                                min="5" 
                                max="80" 
                                value={brushSize}
                                onChange={(e) => setBrushSize(Number(e.target.value))}
                                className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
                            />
                            <button onClick={handleClearMask} title="Pulisci maschera" className="p-2 rounded-md hover:bg-gray-700 transition-colors">
                                <EraseIcon />
                            </button>
                        </div>
                    )}
                    <button onClick={onClear} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors p-2 bg-gray-700/50 rounded-full">
                        <CloseIcon />
                    </button>
                </>
            ) : (
                <div 
                    className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-purple-500 transition-all duration-300 mt-12"
                    onClick={handleClick}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                >
                    <input
                        type="file"
                        ref={inputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                    />
                    <UploadIcon />
                    <p className="mt-4 text-gray-400">
                        <span className="font-semibold text-purple-400">Clicca per caricare</span> o trascina un file
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP, ecc.</p>
                </div>
            )}
        </div>
    );
};