import React, { useState, useEffect } from 'react';
import { Mic, Square, Sparkles, Loader2 } from 'lucide-react';

const VoiceFab = ({ onDraftReady, className }) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognizer = new SpeechRecognition();
      recognizer.continuous = false;
      recognizer.interimResults = false;
      recognizer.lang = 'en-US';

      recognizer.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        handleProcessVoice(transcript);
      };

      recognizer.onerror = () => setIsListening(false);
      setRecognition(recognizer);
    }
  }, []); 

  const handleProcessVoice = async (text) => {
    setIsProcessing(true);
    await onDraftReady(text);
    setIsProcessing(false);
  };

  const toggleListening = () => {
    if (!recognition) return alert("Browser not supported");
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  return (
    // We removed 'fixed' here to let the parent control position
    <div className={`flex flex-col items-end gap-3 z-50 ${className}`}>
      
      {(isListening || isProcessing) && (
        <div className="bg-gray-900 text-white text-xs px-3 py-1 rounded mb-1 animate-fade-in whitespace-nowrap">
          {isListening ? "Listening..." : "Zia is writing..."}
        </div>
      )}

      <button
        onClick={toggleListening}
        disabled={isProcessing}
        className={`
          relative flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300
          ${isListening ? 'bg-red-500 scale-110' : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-xl hover:scale-105'}
        `}
      >
        {isProcessing ? (
          <Loader2 className="w-6 h-6 text-white animate-spin" />
        ) : isListening ? (
          <Square className="w-5 h-5 text-white fill-current" />
        ) : (
          <>
            <Mic className="w-6 h-6 text-white" />
            <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
               <Sparkles className="w-3 h-3 text-yellow-500 fill-yellow-500" />
            </div>
          </>
        )}
      </button>
    </div>
  );
};

export default VoiceFab;