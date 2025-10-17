import React, { useState, useCallback, useRef } from 'react';
import { convertImageToLego } from './services/geminiService';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ImageCard } from './components/ImageCard';
import { Spinner } from './components/Spinner';

type Resolution = 'Low' | 'Medium' | 'High';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<{ url: string; file: File } | null>(null);
  const [legoImage, setLegoImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resolution, setResolution] = useState<Resolution>('Medium');

  // Zoom and Pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const panStartRef = useRef({ x: 0, y: 0 });

  const resetZoomAndPan = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file (e.g., JPG, PNG, GIF).');
        return;
      }
      setLegoImage(null);
      setError(null);
      resetZoomAndPan();
      const url = URL.createObjectURL(file);
      setOriginalImage({ url, file });
    }
  };

  const handleConvertClick = useCallback(async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setLegoImage(null);
    resetZoomAndPan();

    try {
      // The new convertImageToLego takes the image URL and resolution
      const generatedImage = await convertImageToLego(originalImage.url, resolution);
      setLegoImage(generatedImage);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during conversion.');
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, resolution]);
  
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const container = imageContainerRef.current;
    if (!container) return;

    const zoomFactor = 1.1;
    const newZoom = e.deltaY > 0 ? zoom / zoomFactor : zoom * zoomFactor;
    const clampedZoom = Math.max(1, Math.min(newZoom, 10)); // Clamp zoom between 1x and 10x

    const rect = container.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const newPanX = mouseX - (mouseX - pan.x) * (clampedZoom / zoom);
    const newPanY = mouseY - (mouseY - pan.y) * (clampedZoom / zoom);

    setZoom(clampedZoom);
    setPan({ x: newPanX, y: newPanY });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsPanning(true);
    panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({
      x: e.clientX - panStartRef.current.x,
      y: e.clientY - panStartRef.current.y
    });
  };
  
  const handleMouseUpOrLeave = () => {
    setIsPanning(false);
  };

  const handleZoomChange = (newZoom: number) => {
    const clampedZoom = Math.max(1, Math.min(newZoom, 10));
    setZoom(clampedZoom);
    // Basic centering on zoom change from buttons
    if (clampedZoom === 1) {
        setPan({x: 0, y: 0});
    }
  };


  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col items-center">
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
          <ImageCard title="Your Photo">
            <div className="w-full aspect-square bg-gray-800 rounded-lg flex items-center justify-center overflow-hidden">
              {originalImage ? (
                <img src={originalImage.url} alt="Original upload" className="object-contain h-full w-full" />
              ) : (
                <div className="text-center text-gray-400 p-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Upload an image to get started</span>
                </div>
              )}
            </div>
            <div className="mt-4 flex flex-col space-y-4">
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                    <label htmlFor="file-upload" className="w-full sm:w-1/2 cursor-pointer bg-lego-blue hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-center">
                        Upload Image
                    </label>
                    <input id="file-upload" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    <button
                        onClick={handleConvertClick}
                        disabled={!originalImage || isLoading}
                        className="w-full sm:w-1/2 bg-lego-red hover:bg-red-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isLoading && <Spinner />}
                        <span className="ml-2">LEGO-fy!</span>
                    </button>
                </div>
                <div>
                  <h3 className="text-center mb-2 font-semibold text-gray-300">Resolution</h3>
                  <div className="flex justify-center space-x-2 bg-gray-700/50 p-2 rounded-lg">
                      {(['Low', 'Medium', 'High'] as Resolution[]).map((res) => (
                          <button
                            key={res}
                            onClick={() => setResolution(res)}
                            className={`w-full px-4 py-2 rounded-md font-semibold transition-colors duration-200 ${
                              resolution === res
                                ? 'bg-lego-yellow text-gray-900 shadow-md'
                                : 'bg-gray-600 hover:bg-gray-500 text-white'
                            }`}
                          >
                            {res}
                          </button>
                      ))}
                  </div>
                </div>
            </div>
          </ImageCard>
          
          <ImageCard title="LEGO-fied Photo">
            <div 
                ref={imageContainerRef}
                className="w-full aspect-square bg-gray-800 rounded-lg flex items-center justify-center overflow-hidden relative"
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
            >
              {isLoading ? (
                <div className="text-center text-gray-400">
                  <Spinner size="lg" />
                  <p className="mt-4 animate-pulse">Building your masterpiece...</p>
                </div>
              ) : legoImage ? (
                <>
                  <img 
                    src={legoImage} 
                    alt="LEGO-fied result" 
                    className="object-contain h-full w-full select-none"
                    style={{ 
                      transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`, 
                      cursor: isPanning ? 'grabbing' : 'grab',
                      transition: isPanning ? 'none' : 'transform 0.1s ease-out',
                      maxWidth: 'none',
                      maxHeight: 'none',
                    }}
                    draggable="false"
                  />
                   <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
                        <button onClick={() => handleZoomChange(zoom * 1.5)} className="w-10 h-10 bg-gray-900/70 hover:bg-gray-700 rounded-full text-white font-bold text-xl leading-none flex items-center justify-center transition-colors">+</button>
                        <button onClick={() => handleZoomChange(zoom / 1.5)} className="w-10 h-10 bg-gray-900/70 hover:bg-gray-700 rounded-full text-white font-bold text-xl leading-none flex items-center justify-center transition-colors">-</button>
                        <button onClick={resetZoomAndPan} className="w-10 h-10 bg-gray-900/70 hover:bg-gray-700 rounded-full text-white flex items-center justify-center transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 20h5v-5M20 4h-5v5" /></svg>
                        </button>
                    </div>
                </>
              ) : (
                 <div className="text-center text-gray-400 p-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2 1M4 7l2-1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                  </svg>
                  <span>Your LEGO art will appear here</span>
                </div>
              )}
            </div>
             {error && (
              <div className="mt-4 bg-red-800 border border-red-600 text-red-100 px-4 py-3 rounded-lg relative" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
              </div>
            )}
          </ImageCard>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;