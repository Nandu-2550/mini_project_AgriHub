import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useLanguage } from '../context/LanguageContext';
import { Mic, MicOff } from 'lucide-react';
import api from '../api/client'; // Import the API client

// Removed local command processing and language detection.
// The backend Gemini model will handle intent recognition and multi-language responses.

function speak(text, lang) {
  if (!window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(text);
  const langMap = { en: 'en-IN', kn: 'kn-IN', hi: 'hi-IN' };
  utterance.lang = langMap[lang] || 'en-IN';
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

const VoiceBot = () => {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);

  // Map UI language codes to SpeechRecognition language codes
  const speechRecognitionLangMap = {
    en: 'en-IN',
    kn: 'kn-IN',
    hi: 'hi-IN',
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = speechRecognitionLangMap[lang] || 'en-IN'; // Set recognition language based on current UI lang

    recognition.onresult = async (event) => { // Made async to await API call
      const transcript = event.results[0][0].transcript.trim(); // No need for toLowerCase() here, let Gemini handle case
      console.log('[VoiceBot] Transcript:', transcript);

      try {
        // Send transcript and current UI language to backend for Gemini processing
        const res = await api.post('/api/chatbot/chat', {
          message: transcript,
          language: lang, // Pass the current UI language to the backend
        });

        const geminiReply = res.data.reply;
        speak(geminiReply, lang); // Speak the reply in the current UI language
        toast.success(geminiReply); // Show the reply as a toast

        // If the backend were to return navigation commands, you would handle them here.
        // For example: if (res.data.action === 'navigate' && res.data.path) navigate(res.data.path);
      } catch (error) {
        console.error('[VoiceBot] Chatbot API error:', error);
        const errorMessage = error.response?.data?.message || 'Failed to get response from chatbot.';
        speak(errorMessage, lang);
        toast.error(errorMessage);
      }
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('[VoiceBot] Error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    // Clean up recognition instance on component unmount or language change
    const currentRecognition = recognitionRef.current;
    recognitionRef.current = recognition;
    return () => {
      if (currentRecognition) {
        currentRecognition.stop(); // Stop any ongoing recognition
      }
    };
  }, [lang, navigate, t]);

  const toggleListening = useCallback(() => {
    if (!supported) {
      toast.error(t('voice.unsupported'));
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        // Ensure recognition.lang is updated if the UI language has changed
        // since the last useEffect run (e.g., if user changes language mid-session)
        recognitionRef.current?.start();
        setIsListening(true);
        toast(t('voice.listening'), { icon: '🎤', duration: 2000 });
      } catch (err) {
        console.error('[VoiceBot] Start failed:', err);
        toast.error('Failed to start speech recognition.');
      }
    }
  }, [isListening, supported, t]);

  return (
    <button
      onClick={toggleListening}
      disabled={!supported}
      aria-label="Voice Command"
      id="voice-bot-fab"
      style={{
        position: 'fixed',
        bottom: '90px',
        right: '20px',
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        backgroundColor: isListening ? 'var(--accent-color)' : 'var(--primary-color)',
        color: '#fff',
        border: 'none',
        cursor: supported ? 'pointer' : 'not-allowed',
        opacity: supported ? 1 : 0.5,
        boxShadow: isListening
          ? '0 0 0 8px rgba(82, 183, 136, 0.3), 0 4px 12px rgba(0,0,0,0.3)'
          : '0 4px 12px rgba(0,0,0,0.3)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s ease',
        animation: isListening ? 'pulse-ring 1.5s infinite' : 'none',
      }}
    >
      {isListening ? <MicOff size={24} /> : <Mic size={24} />}

      <style>{`
        @keyframes pulse-ring {
          0% { box-shadow: 0 0 0 0 rgba(82, 183, 136, 0.4), 0 4px 12px rgba(0,0,0,0.3); }
          70% { box-shadow: 0 0 0 12px rgba(82, 183, 136, 0), 0 4px 12px rgba(0,0,0,0.3); }
          100% { box-shadow: 0 0 0 0 rgba(82, 183, 136, 0), 0 4px 12px rgba(0,0,0,0.3); }
        }
      `}</style>
    </button>
  );
};

export default VoiceBot;
