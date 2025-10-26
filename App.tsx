import React, { useState, useRef } from 'react';
import { generateCostumeImage } from './services/geminiService';
import type { StylePreset } from './types';

const PRESETS: StylePreset[] = [
  { name: 'Vampire', prompt: 'Turn me into a gothic vampire with fangs, in a dark castle background.', icon: '🧛' },
  { name: 'Zombie', prompt: 'Make me a spooky zombie with tattered clothes and pale skin, in a foggy graveyard.', icon: '🧟' },
  { name: 'Fairy', prompt: 'Transform my photo into an ethereal fairy with glowing wings in an enchanted forest.', icon: '🧚' },
  { name: 'Wizard', prompt: 'Make me a powerful wizard with a long beard and a glowing staff.', icon: '🧙' },
  { name: 'Steampunk', prompt: 'Generate a steampunk look with gears, goggles, and brass accessories.', icon: '⚙️' },
  { name: 'Cyborg', prompt: 'Turn me into a futuristic cyborg with robotic parts and neon lights.', icon: '🤖' },
  { name: 'Ghost', prompt: 'Make me look like a cute, friendly ghost floating with a transparent effect.', icon: '👻' },
  { name: 'Pumpkin Head', prompt: 'Give me a spooky pumpkin for a head, like the headless horseman.', icon: '🎃' },
];

const Header: React.FC = () => (
  <header className="text-center mb-8 md:mb-12">
    <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-600">
      Spookify Me
    </h1>
    <p className="mt-2 text-lg text-gray-400 max-w-2xl mx-auto">
      Upload your photo, pick a style or write a prompt, and let AI create your perfect Halloween costume!
    </p>
  </header>
);

const ImageUploader = React.forwardRef<HTMLInputElement, { onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void; imageUrl: string | null; triggerFileInput: () => void; }>(
  ({ onImageUpload, imageUrl, triggerFileInput }, ref) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-400 mb-2">1. Upload Your Photo</label>
      <input
        type="file"
        accept="image/*"
        onChange={onImageUpload}
        className="hidden"
        ref={ref}
      />
      <div
        onClick={triggerFileInput}
        className="cursor-pointer aspect-square bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center text-center p-4 hover:border-orange-500 hover:bg-gray-700 transition-all"
      >
        {imageUrl ? (
          <img src={imageUrl} alt="Uploaded preview" className="max-h-full max-w-full object-contain rounded-md" />
        ) : (
          <>
            <svg className="w-12 h-12 text-gray-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            <span className="text-gray-400">Click to upload an image</span>
            <span className="text-xs text-gray-500 mt-1">.png, .jpg, .webp</span>
          </>
        )}
      </div>
    </div>
  )
);
ImageUploader.displayName = "ImageUploader";


const StylePresetsGrid: React.FC<{ onPresetClick: (prompt: string) => void; }> = ({ onPresetClick }) => (
  <div className="mb-6">
    <label className="block text-sm font-medium text-gray-400 mb-2">2. Choose a Style (or write your own!)</label>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {PRESETS.map((preset) => (
        <button
          key={preset.name}
          onClick={() => onPresetClick(preset.prompt)}
          className="p-3 bg-gray-800 rounded-lg text-center hover:bg-orange-600 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <div className="text-3xl mb-1">{preset.icon}</div>
          <div className="text-sm font-semibold">{preset.name}</div>
        </button>
      ))}
    </div>
  </div>
);

const PromptInput: React.FC<{ prompt: string; setPrompt: (p: string) => void; onGenerate: () => void; isLoading: boolean; disabled: boolean; }> = ({ prompt, setPrompt, onGenerate, isLoading, disabled }) => (
  <div>
    <label htmlFor="prompt" className="block text-sm font-medium text-gray-400 mb-2">3. Describe Your Costume</label>
    <textarea
      id="prompt"
      value={prompt}
      onChange={(e) => setPrompt(e.target.value)}
      placeholder="e.g., 'Turn me into a space pirate on a spaceship bridge'"
      className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 focus:ring-orange-500 focus:border-orange-500 transition"
      rows={3}
    />
    <button
      onClick={onGenerate}
      disabled={isLoading || disabled}
      className="mt-4 w-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold py-3 px-4 rounded-lg hover:from-orange-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Spookifying...
        </>
      ) : (
        "Spookify Me!"
      )}
    </button>
  </div>
);

const ImagePreview: React.FC<{ original: string | null; generated: string | null; isLoading: boolean }> = ({ original, generated, isLoading }) => {
    const renderImageCard = (title: string, imageUrl: string | null, showLoader: boolean = false) => (
        <div className="w-full">
            <h3 className="text-lg font-bold text-center mb-2 text-gray-400">{title}</h3>
            <div className="aspect-square bg-gray-800 rounded-lg flex items-center justify-center overflow-hidden border-2 border-gray-700 relative">
                {imageUrl ? (
                    <img src={imageUrl} alt={title} className="w-full h-full object-contain" />
                ) : (
                    <div className="text-gray-500">
                        {showLoader ? <Loader /> : (title === "Before" ? "Upload an image to start" : "Your creation will appear here")}
                    </div>
                )}
                {showLoader && !imageUrl && <Loader/>}
            </div>
        </div>
    );

    return (
        <div className="w-full flex flex-col sm:flex-row gap-4">
            {renderImageCard("Before", original)}
            {renderImageCard("After", generated, isLoading)}
        </div>
    );
};

const Loader: React.FC = () => (
    <div className="absolute inset-0 bg-gray-800 bg-opacity-75 flex flex-col items-center justify-center text-center p-4">
      <svg className="animate-spin h-10 w-10 text-orange-500 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <p className="text-white font-semibold">Conjuring your costume...</p>
      <p className="text-sm text-gray-400 mt-1">This can take a moment.</p>
    </div>
);


const App: React.FC = () => {
    const [originalImage, setOriginalImage] = useState<File | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
    const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setOriginalImage(file);
            setGeneratedImageUrl(null);
            setError(null);
            const reader = new FileReader();
            reader.onloadend = () => {
                setOriginalImageUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGenerate = async () => {
        if (!originalImage || !prompt) {
            setError("Please upload an image and enter a prompt.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedImageUrl(null);

        try {
            const imageUrl = await generateCostumeImage(originalImage, prompt);
            setGeneratedImageUrl(imageUrl);
        } catch (e) {
            setError((e as Error).message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const handlePresetClick = (presetPrompt: string) => {
        setPrompt(presetPrompt);
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="bg-[#1a1a1a] min-h-screen font-sans text-gray-200 p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
                <Header />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
                    {/* Controls Panel */}
                    <div className="bg-gray-900 p-6 rounded-xl shadow-lg border border-gray-700">
                        <ImageUploader 
                            ref={fileInputRef} 
                            onImageUpload={handleImageUpload} 
                            imageUrl={originalImageUrl} 
                            triggerFileInput={triggerFileInput} 
                        />
                        <StylePresetsGrid onPresetClick={handlePresetClick} />
                        <PromptInput prompt={prompt} setPrompt={setPrompt} onGenerate={handleGenerate} isLoading={isLoading} disabled={!originalImage || !prompt} />
                    </div>

                    {/* Preview Panel */}
                    <div className="flex flex-col items-center justify-center">
                        {error && (
                            <div className="w-full bg-red-900 border border-red-600 text-red-200 px-4 py-3 rounded-lg relative mb-4" role="alert">
                                <strong className="font-bold">Oh no! </strong>
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}
                        <ImagePreview original={originalImageUrl} generated={generatedImageUrl} isLoading={isLoading} />
                        {generatedImageUrl && !isLoading && (
                            <a
                                href={generatedImageUrl}
                                download="spookified-me.png"
                                className="mt-6 bg-green-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-green-700 transition-all flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                Download Image
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default App;
