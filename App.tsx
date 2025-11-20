import React, { useState, useRef } from 'react';
import { Camera } from './components/Camera';
import { LanguageSelector } from './components/LanguageSelector';
import { Visualizer } from './components/Visualizer';
import { generateImageDescription, generateSpeechFromText } from './services/geminiService';
import { LANGUAGES, VOICES } from './constants';
import { AppState, LanguageOption, VoiceOption } from './types';
import { Loader2, Play, RotateCcw, Camera as CameraIcon, FileAudio, AlertCircle, Aperture, ArrowLeft } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption>(LANGUAGES[0]);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>(VOICES[0]);
  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const captureIdRef = useRef<number>(0);

  const handleCapture = async (base64Image: string) => {
    const currentId = Date.now();
    captureIdRef.current = currentId;

    setImage(base64Image);
    setAppState(AppState.ANALYZING);
    setError(null);

    try {
      // 1. Vision Analysis
      const textDesc = await generateImageDescription(base64Image, selectedLanguage.label);
      
      // Check if we are still in the same capture session
      if (captureIdRef.current !== currentId) return;
      
      setDescription(textDesc);

      // 2. TTS Generation
      const buffer = await generateSpeechFromText(textDesc, selectedVoice.name);
      
      if (captureIdRef.current !== currentId) return;

      setAudioBuffer(buffer);
      setAppState(AppState.SPEAKING);
      
      // Auto-play
      playAudio(buffer);
    } catch (err) {
      if (captureIdRef.current !== currentId) return;
      console.error(err);
      setError("Something went wrong while analyzing the image.");
      setAppState(AppState.ERROR);
    }
  };

  const playAudio = (buffer: AudioBuffer) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    // Stop previous
    if (sourceRef.current) {
        try { sourceRef.current.stop(); } catch (e) { /* ignore */ }
    }

    const ctx = audioContextRef.current;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = () => setIsPlaying(false);
    
    sourceRef.current = source;
    source.start();
    setIsPlaying(true);
  };

  const stopAudio = () => {
    if (sourceRef.current) {
        try { sourceRef.current.stop(); } catch (e) { /* ignore */ }
    }
    setIsPlaying(false);
  };

  const handleReset = () => {
    stopAudio();
    setImage(null);
    setDescription('');
    setAudioBuffer(null);
    setAppState(AppState.CAMERA_ACTIVE);
  };

  const handleBack = () => {
    // Invalidate current async operations
    captureIdRef.current = 0;
    stopAudio();

    if (appState === AppState.CAMERA_ACTIVE) {
        setAppState(AppState.IDLE);
    } else {
        // From ANALYZING, SPEAKING, or ERROR -> Go back to Camera
        setImage(null);
        setDescription('');
        setAudioBuffer(null);
        setAppState(AppState.CAMERA_ACTIVE);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="p-6 flex items-center justify-center border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
                <CameraIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200 tracking-tight">
            Vision Voice
            </h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 pb-24 flex flex-col gap-6">
        
        {/* Main Content Area */}
        <div className="relative aspect-[3/4] sm:aspect-video w-full bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden group/container">
          
          {/* Back Button */}
          {appState !== AppState.IDLE && (
            <button 
                onClick={handleBack}
                className="absolute top-4 left-4 z-50 p-3 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition-all active:scale-95 border border-white/10 shadow-lg"
                aria-label="Go Back"
            >
                <ArrowLeft className="w-6 h-6" />
            </button>
          )}

          {/* State: IDLE - Start Screen */}
          {appState === AppState.IDLE && (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-900/50">
                <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6 ring-1 ring-indigo-500/30 animate-pulse">
                   <Aperture className="w-10 h-10 text-indigo-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-3">Ready to Narrate?</h2>
                <p className="text-slate-400 mb-8 max-w-xs leading-relaxed">
                   Choose your language below, then open the camera to let AI describe what it sees.
                </p>
                <button
                   onClick={() => setAppState(AppState.CAMERA_ACTIVE)}
                   className="group relative px-8 py-4 bg-white text-slate-950 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:bg-indigo-50 transition-all active:scale-95 flex items-center gap-3"
                >
                   <CameraIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                   Open Camera
                </button>
            </div>
          )}

          {/* State: Camera Active */}
          {appState === AppState.CAMERA_ACTIVE && (
            <Camera onCapture={handleCapture} />
          )}

          {/* State: Captured/Analyzing/Speaking */}
          {image && appState !== AppState.CAMERA_ACTIVE && appState !== AppState.IDLE && (
            <div className="relative w-full h-full">
                <img 
                    src={image} 
                    alt="Captured" 
                    className="w-full h-full object-cover opacity-60" 
                />
                
                {/* Analysis Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent">
                    
                    {appState === AppState.ANALYZING && (
                        <div className="flex flex-col items-center gap-4 animate-in fade-in duration-500">
                            <div className="relative">
                                <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 animate-pulse rounded-full"></div>
                                <Loader2 className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
                            </div>
                            <p className="text-lg font-medium text-indigo-200 animate-pulse">
                                Analyzing Scene & Generating Audio...
                            </p>
                        </div>
                    )}

                    {appState === AppState.SPEAKING && description && (
                        <div className="w-full max-w-md animate-in slide-in-from-bottom-10 duration-500 flex flex-col gap-6">
                            <div className="bg-slate-900/80 backdrop-blur-xl p-6 rounded-2xl border border-slate-700 shadow-2xl">
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                                        <FileAudio className="w-6 h-6 text-indigo-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-indigo-100">Vision Voice</h3>
                                        <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">
                                            {selectedLanguage.name} • {selectedVoice.label}
                                        </p>
                                    </div>
                                </div>
                                
                                <p className="text-slate-200 leading-relaxed text-lg mb-6">
                                    "{description}"
                                </p>

                                {/* Audio Controls */}
                                <div className="flex flex-col gap-4">
                                    <Visualizer isPlaying={isPlaying} />
                                    
                                    <div className="flex items-center gap-3 justify-center">
                                        <button 
                                            onClick={() => audioBuffer && playAudio(audioBuffer)}
                                            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full font-medium transition-all active:scale-95 shadow-lg shadow-indigo-500/25"
                                        >
                                            <Play className={`w-4 h-4 ${isPlaying ? 'hidden' : 'block'}`} />
                                            <span className={isPlaying ? 'animate-pulse' : ''}>
                                                {isPlaying ? 'Playing...' : 'Replay'}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {appState === AppState.ERROR && (
                         <div className="bg-red-900/80 backdrop-blur-md p-6 rounded-2xl border border-red-700/50 text-center max-w-xs mx-auto">
                             <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
                             <h3 className="text-red-200 font-semibold mb-2">Analysis Failed</h3>
                             <p className="text-red-300 text-sm">{error}</p>
                             <button onClick={handleReset} className="mt-4 text-white underline underline-offset-4 hover:text-red-200">Try Again</button>
                         </div>
                    )}
                </div>
            </div>
          )}
        </div>

        {/* Controls Section */}
        {(appState === AppState.IDLE || appState === AppState.CAMERA_ACTIVE) && (
            <div className="animate-in fade-in duration-700 slide-in-from-bottom-4">
                <LanguageSelector 
                    selectedLanguage={selectedLanguage}
                    onLanguageChange={setSelectedLanguage}
                    selectedVoice={selectedVoice}
                    onVoiceChange={setSelectedVoice}
                />
            </div>
        )}

        {appState === AppState.SPEAKING && (
            <div className="flex justify-center animate-in fade-in duration-500">
                <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full font-medium transition-all border border-slate-700 shadow-lg hover:shadow-xl active:scale-95"
                >
                    <RotateCcw className="w-5 h-5" />
                    Capture New Photo
                </button>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;