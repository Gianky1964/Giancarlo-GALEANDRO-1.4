import React, { useState, useCallback, useEffect } from 'react';
import { ImageInput } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { removeBackground, removeObject, removeObjectByMask, generateImage, extendImage } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { ModeSelector, Mode } from './components/ModeSelector';
import { ObjectRemoverInput } from './components/ObjectRemoverInput';
import { ImageGeneratorInput } from './components/ImageGeneratorInput';
import { ImageExtenderInput } from './components/ImageExtenderInput';
import { ImageExtendControls, Direction } from './components/ImageExtendControls';
import { ImageTransformControls } from './components/ImageTransformControls';
import { ImageResizeControls } from './components/ImageResizeControls';


const App: React.FC = () => {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    
    // Mode-specific state
    const [mode, setMode] = useState<Mode>('transform');
    const [objectPrompt, setObjectPrompt] = useState<string>('');
    const [generationPrompt, setGenerationPrompt] = useState<string>('');
    const [maskImage, setMaskImage] = useState<string | null>(null);
    const [extendPrompt, setExtendPrompt] = useState<string>('');
    const [extendDirection, setExtendDirection] = useState<Direction | null>(null);
    const [rotation, setRotation] = useState<number>(0);
    const [scale, setScale] = useState<number>(1);
    const [flip, setFlip] = useState<{ horizontal: boolean; vertical: boolean }>({ horizontal: false, vertical: false });
    const [resizeWidth, setResizeWidth] = useState<number | ''>('');
    const [resizeHeight, setResizeHeight] = useState<number | ''>('');
    const [keepAspectRatio, setKeepAspectRatio] = useState<boolean>(true);
    const [originalImageDimensions, setOriginalImageDimensions] = useState<{width: number, height: number} | null>(null);
    const [downloadFormat, setDownloadFormat] = useState('png');


    const handleImageSelect = async (file: File) => {
        setOriginalFile(file);
        setResultImage(null);
        setError(null);
        setMaskImage(null);
        try {
            const base64 = await fileToBase64(file);
            setOriginalImage(base64);
            
            const image = new Image();
            image.onload = () => {
                setOriginalImageDimensions({ width: image.width, height: image.height });
                setResizeWidth(image.width);
                setResizeHeight(image.height);
            };
            image.src = base64;

        } catch (err) {
            setError('Impossibile elaborare il file selezionato. Prova un\'altra immagine.');
            console.error(err);
        }
    };
    
    const applyTransformations = (base64Image: string, mimeType: string): Promise<string> => {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error('Impossibile ottenere il contesto del canvas'));

                const rad = rotation * Math.PI / 180;
                const w = image.width;
                const h = image.height;
                const absCos = Math.abs(Math.cos(rad));
                const absSin = Math.abs(Math.sin(rad));
                
                const newWidth = w * absCos + h * absSin;
                const newHeight = w * absSin + h * absCos;
                
                canvas.width = newWidth * scale;
                canvas.height = newHeight * scale;
                
                ctx.translate(canvas.width / 2, canvas.height / 2);
                ctx.rotate(rad);
                ctx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1);
                
                ctx.drawImage(image, -w / 2, -h / 2);
                
                const validMimeType = ['image/jpeg', 'image/png', 'image/webp'].includes(mimeType) ? mimeType : 'image/jpeg';
                resolve(canvas.toDataURL(validMimeType));
            };
            image.onerror = (err) => reject(err);
            image.src = base64Image;
        });
    };
    
    const applyResize = (base64Image: string, mimeType: string): Promise<string> => {
        return new Promise((resolve, reject) => {
            if (!resizeWidth || !resizeHeight || +resizeWidth <= 0 || +resizeHeight <= 0) {
                return reject(new Error('Le dimensioni per il ridimensionamento non sono valide.'));
            }
            const image = new Image();
            image.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = Number(resizeWidth);
                canvas.height = Number(resizeHeight);
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error('Impossibile ottenere il contesto del canvas'));
                
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                
                const validMimeType = ['image/jpeg', 'image/png', 'image/webp'].includes(mimeType) ? mimeType : 'image/jpeg';
                resolve(canvas.toDataURL(validMimeType));
            };
            image.onerror = (err) => reject(err);
            image.src = base64Image;
        });
    };

    const handleProcessImage = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setResultImage(null);

        try {
            let base64Result: string;
            if (mode === 'generate') {
                if (!generationPrompt.trim()) {
                    setError('Per favore, descrivi l\'immagine che vuoi creare.');
                    setIsLoading(false);
                    return;
                }
                base64Result = await generateImage(generationPrompt);
            } else {
                 if (!originalImage || !originalFile) {
                    setError('Per favore, seleziona prima un\'immagine.');
                    setIsLoading(false);
                    return;
                }
                
                switch (mode) {
                    case 'background':
                        base64Result = await removeBackground(originalImage, originalFile.type);
                        break;
                    case 'object':
                        if (!objectPrompt.trim()) {
                            setError('Per favore, descrivi l\'oggetto che vuoi rimuovere.');
                            setIsLoading(false);
                            return;
                        }
                        base64Result = await removeObject(originalImage, originalFile.type, objectPrompt);
                        break;
                    case 'selection':
                        if (!maskImage) {
                            setError('Per favore, disegna sull\'area che vuoi rimuovere.');
                            setIsLoading(false);
                            return;
                        }
                        base64Result = await removeObjectByMask(originalImage, originalFile.type, maskImage!);
                        break;
                    case 'extend':
                        if (!extendPrompt.trim()) {
                            setError('Per favore, descrivi come estendere l\'immagine.');
                            setIsLoading(false);
                            return;
                        }
                        if (!extendDirection) {
                            setError('Per favore, seleziona una direzione per estendere l\'immagine.');
                            setIsLoading(false);
                            return;
                        }
                        base64Result = await extendImage(originalImage, originalFile.type, extendPrompt, extendDirection);
                        break;
                    case 'transform':
                        base64Result = await applyTransformations(originalImage, originalFile.type);
                        break;
                    case 'resize':
                        base64Result = await applyResize(originalImage, originalFile.type);
                        break;
                    default:
                        throw new Error('Modalità di elaborazione non valida.');
                }
            }
            setResultImage(base64Result);
        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'Si è verificato un errore sconosciuto.';
            setError(`Errore nell'elaborazione dell'immagine. ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }, [originalImage, originalFile, mode, objectPrompt, maskImage, generationPrompt, extendPrompt, extendDirection, rotation, scale, flip, resizeWidth, resizeHeight]);
    
    const handleDownload = async () => {
        if (!resultImage) return;

        let imageDataUrl = resultImage;
        const extension = downloadFormat;
        
        try {
            if (extension === 'jpg' || extension === 'webp') {
                imageDataUrl = await new Promise<string>((resolve, reject) => {
                    const image = new Image();
                    image.onload = () => {
                        const canvas = document.createElement('canvas');
                        canvas.width = image.width;
                        canvas.height = image.height;
                        const ctx = canvas.getContext('2d');
                        if (!ctx) {
                            return reject(new Error('Impossibile ottenere il contesto del canvas'));
                        }
                        ctx.fillStyle = '#FFFFFF';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        ctx.drawImage(image, 0, 0);
                        const mimeType = extension === 'jpg' ? 'image/jpeg' : 'image/webp';
                        resolve(canvas.toDataURL(mimeType));
                    };
                    image.onerror = (err) => reject(new Error(`Impossibile caricare l'immagine per la conversione: ${err}`));
                    image.src = resultImage;
                });
            }

            let fileName: string;
            if (mode === 'generate') {
                const safePrompt = generationPrompt.substring(0, 30).replace(/[\s\W]+/g, '_');
                fileName = `${safePrompt || 'immagine-generata'}.${extension}`;
            } else if (originalFile) {
                const originalNameWithoutExt = originalFile.name.split('.').slice(0, -1).join('.');
                fileName = `${originalNameWithoutExt}-modificata.${extension}`;
            } else {
                fileName = `immagine-modificata.${extension}`;
            }
            
            const link = document.createElement('a');
            link.download = fileName;
            link.href = imageDataUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Si è verificato un errore sconosciuto.';
            setError(`Errore durante il download: ${errorMessage}`);
        }
    };


    const handleClear = () => {
        setOriginalImage(null);
        setResultImage(null);
        setOriginalFile(null);
        setError(null);
        setIsLoading(false);
        setMaskImage(null);
        setObjectPrompt('');
        setGenerationPrompt('');
        setExtendPrompt('');
        setExtendDirection(null);
        setRotation(0);
        setScale(1);
        setFlip({ horizontal: false, vertical: false });
        setResizeWidth('');
        setResizeHeight('');
        setOriginalImageDimensions(null);
        setKeepAspectRatio(true);
    }
    
    const handleModeChange = (newMode: Mode) => {
        setMode(newMode);
        setResultImage(null);
        setError(null);
        setExtendDirection(null);
        if (newMode === 'generate') {
            setOriginalImage(null);
            setOriginalFile(null);
        }
    };

    const isButtonDisabled = (() => {
        if (isLoading) return true;
        switch (mode) {
            case 'generate':
                return !generationPrompt.trim();
            case 'background':
            case 'transform':
                return !originalImage;
             case 'resize':
                return !originalImage || !resizeWidth || !resizeHeight || +resizeWidth <= 0 || +resizeHeight <= 0;
            case 'object':
                return !originalImage || !objectPrompt.trim();
            case 'selection':
                return !originalImage || !maskImage;
            case 'extend':
                return !originalImage || !extendPrompt.trim() || !extendDirection;
            default:
                return true;
        }
    })();

    const getButtonText = () => {
        if (isLoading) return 'Elaborazione...';
        switch (mode) {
            case 'background': return 'Rimuovi Sfondo';
            case 'object': return 'Rimuovi Oggetto';
            case 'selection': return 'Rimuovi Selezione';
            case 'extend': return 'Estendi Immagine';
            case 'generate': return 'Genera Immagine';
            case 'transform': return 'Applica Trasformazioni';
            case 'resize': return 'Applica Ridimensionamento';
        }
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <header className="w-full max-w-5xl text-center mb-8">
                <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                    Giancarlo GALEANDRO 1.4
                </h1>
                <p className="text-gray-400 mt-2 text-lg">
                    Usa Gemini per generare immagini o modificare le tue foto.
                </p>
            </header>

            <main className="w-full max-w-5xl flex flex-col items-center gap-8">
                 {mode === 'generate' ? (
                    <div className="w-full flex justify-center">
                        <ResultDisplay 
                            imageUrl={resultImage} 
                            isLoading={isLoading} 
                            error={error} 
                            onDownload={handleDownload} 
                            mode={mode} 
                            downloadFormat={downloadFormat}
                            setDownloadFormat={setDownloadFormat}
                        />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                        <ImageInput 
                            onImageSelect={handleImageSelect} 
                            imageUrl={originalImage} 
                            onClear={handleClear} 
                            mode={mode}
                            onMaskChange={setMaskImage}
                        />
                        <ResultDisplay 
                            imageUrl={resultImage} 
                            isLoading={isLoading} 
                            error={error} 
                            onDownload={handleDownload} 
                            mode={mode} 
                            downloadFormat={downloadFormat}
                            setDownloadFormat={setDownloadFormat}
                        />
                    </div>
                )}
                
                <div className="w-full max-w-2xl mt-4 flex flex-col items-center gap-6">
                    <ModeSelector mode={mode} setMode={handleModeChange} />

                    {mode === 'object' ? (
                        <ObjectRemoverInput
                            prompt={objectPrompt}
                            setPrompt={setObjectPrompt}
                        />
                    ) : mode === 'generate' ? (
                        <ImageGeneratorInput
                            prompt={generationPrompt}
                            setPrompt={setGenerationPrompt}
                        />
                    ) : mode === 'extend' ? (
                        <>
                            <ImageExtenderInput
                                prompt={extendPrompt}
                                setPrompt={setExtendPrompt}
                            />
                            <ImageExtendControls 
                                selectedDirection={extendDirection}
                                onDirectionSelect={setExtendDirection}
                            />
                        </>
                    ) : mode === 'transform' ? (
                        <ImageTransformControls
                            rotation={rotation}
                            setRotation={setRotation}
                            scale={scale}
                            setScale={setScale}
                            flip={flip}
                            setFlip={setFlip}
                        />
                    ) : mode === 'resize' ? (
                        <ImageResizeControls
                           width={resizeWidth}
                           setWidth={setResizeWidth}
                           height={resizeHeight}
                           setHeight={setResizeHeight}
                           keepAspectRatio={keepAspectRatio}
                           setKeepAspectRatio={setKeepAspectRatio}
                           originalDimensions={originalImageDimensions}
                        />
                    ) : null}
                    
                    <button
                        onClick={handleProcessImage}
                        disabled={isButtonDisabled}
                        className="w-full max-w-md text-lg font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-pink-500 rounded-lg px-8 py-4 transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 disabled:transform-none"
                    >
                        {getButtonText()}
                    </button>
                </div>
            </main>
        </div>
    );
};

export default App;