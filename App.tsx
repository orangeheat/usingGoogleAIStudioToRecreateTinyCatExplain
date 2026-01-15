
import React, { useState, useCallback, useRef } from 'react';
import { AppState, ExplanationResult } from './types';
import { explainWithSadCatStory } from './services/geminiService';
import html2canvas from 'html2canvas';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState<ExplanationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  
  const storyRef = useRef<HTMLDivElement>(null);

  const handleExplain = useCallback(async () => {
    if (!topic.trim()) return;

    setAppState(AppState.THINKING);
    setError(null);
    setResult(null);

    try {
      const expl = await explainWithSadCatStory(topic);
      setResult(expl);
      setAppState(AppState.EXPLAINING);
    } catch (err: any) {
      console.error(err);
      setError("the ink dried out... the cats are hiding.");
      setAppState(AppState.ERROR);
    }
  }, [topic]);

  const handleExport = async () => {
    if (!storyRef.current) return;
    
    setIsExporting(true);
    try {
      // Small delay to ensure all animations are finished
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const canvas = await html2canvas(storyRef.current, {
        backgroundColor: '#ffffff',
        useCORS: true,
        scale: 2, // Higher quality
        logging: false,
        onclone: (document) => {
          // You can modify the cloned DOM here if needed for export specific styling
          const element = document.getElementById('export-container');
          if (element) {
            element.style.padding = '40px';
            element.style.backgroundImage = 'url("https://www.transparenttextures.com/patterns/natural-paper.png")';
          }
        }
      });

      const link = document.createElement('a');
      link.download = `tiny-story-${topic.replace(/\s+/g, '-').toLowerCase()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
      alert('Could not save the story. The cats are being shy.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-6 sm:p-12">
      <div className="w-full max-w-xl space-y-12">
        
        {/* Input Area */}
        <div className="space-y-6 print:hidden">
          <div className="text-center space-y-1">
            <h1 className="text-xl font-bold tracking-widest opacity-40 uppercase">the small story.</h1>
          </div>
          
          <div className="flex flex-col gap-4">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleExplain()}
              placeholder="type something big..."
              className="sketch-input w-full py-2 text-xl text-center placeholder-gray-200"
            />
            <div className="flex justify-center gap-4">
              <button
                onClick={handleExplain}
                disabled={appState === AppState.THINKING || !topic.trim()}
                className="sketch-button text-[10px] font-bold uppercase tracking-[0.4em] disabled:opacity-10"
              >
                {appState === AppState.THINKING ? 'writing...' : 'let the cats tell it'}
              </button>
              
              {appState === AppState.EXPLAINING && result && (
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="sketch-button text-[10px] font-bold uppercase tracking-[0.4em] disabled:opacity-30"
                >
                  {isExporting ? 'saving...' : 'save as image'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Display Area */}
        <div className="w-full">
          {appState === AppState.IDLE && (
            <div className="flex flex-col items-center justify-center py-20 opacity-10 select-none">
              <div className="text-6xl floating">🐾</div>
              <div className="mt-4 text-[10px] tracking-[0.5em]">EMPTY PAGES</div>
            </div>
          )}

          {appState === AppState.THINKING && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-8 h-[1px] bg-black animate-pulse"></div>
              <div className="text-[10px] tracking-[0.3em] uppercase animate-pulse">sketching tiny lives...</div>
            </div>
          )}

          {error && (
            <div className="text-center py-10">
              <p className="text-xs text-gray-400 italic font-bold">{error}</p>
              <button 
                onClick={() => setAppState(AppState.IDLE)}
                className="mt-4 text-[10px] underline tracking-widest opacity-50"
              >
                TRY AGAIN
              </button>
            </div>
          )}

          {appState === AppState.EXPLAINING && result && (
            <div 
              id="export-container"
              ref={storyRef}
              className="space-y-24 pb-32 bg-white"
            >
              {/* Header inside the export container for context */}
              <div className="hidden export-only text-center opacity-30 text-[10px] tracking-[0.5em] mb-12 uppercase">
                a tiny story about {topic}
              </div>

              {result.parts.map((part, index) => (
                <div 
                  key={index} 
                  className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-both"
                  style={{ animationDelay: `${index * 300}ms` }}
                >
                  <div className="max-w-[300px] mx-auto overflow-hidden grayscale contrast-150 mix-blend-multiply opacity-90">
                    {part.imageUrl ? (
                      <img 
                        src={part.imageUrl} 
                        alt={`story panel ${index + 1}`} 
                        className="w-full h-auto"
                        crossOrigin="anonymous"
                      />
                    ) : (
                      <div className="aspect-square border border-dashed border-gray-200 flex items-center justify-center text-[10px] tracking-widest">
                        BLANK
                      </div>
                    )}
                  </div>
                  
                  <div className="text-center px-4 max-w-sm mx-auto">
                    <p className="text-lg md:text-xl font-medium text-gray-700 leading-snug">
                      {part.text}
                    </p>
                  </div>
                </div>
              ))}
              
              <div className="text-center pt-10 print:hidden">
                <button 
                  onClick={() => {
                    setResult(null);
                    setTopic('');
                    setAppState(AppState.IDLE);
                  }}
                  className="text-[10px] tracking-[0.5em] opacity-20 hover:opacity-100 transition-opacity uppercase font-bold"
                >
                  — end of story —
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      <footer className="fixed bottom-6 text-[8px] uppercase tracking-[0.4em] opacity-20 print:hidden">
        drawn with sadness and small paws
      </footer>
    </div>
  );
};

export default App;
