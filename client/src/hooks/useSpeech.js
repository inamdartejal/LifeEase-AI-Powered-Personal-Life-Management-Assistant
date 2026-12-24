import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGES } from '../utils/constants';

const getSpeechCode = (language) =>
  LANGUAGES.find((l) => l.value === language)?.speechCode || 'en-IN';

export const useSpeech = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const recognitionRef = useRef(null);

  const sttSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const ttsSupported =
    typeof window !== 'undefined' && Boolean(window.speechSynthesis);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const startListening = useCallback(
    ({ language = 'english', onResult }) => {
      setSpeechError('');
      if (!sttSupported) {
        setSpeechError('Voice input is not supported in this browser. Please type your question.');
        return;
      }

      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRec();
      recognition.lang = getSpeechCode(language);
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error !== 'aborted') {
          setSpeechError(
            event.error === 'not-allowed'
              ? 'Microphone permission denied. Please allow access or type instead.'
              : 'Could not recognize speech clearly. Please try again or type instead.'
          );
        }
      };
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript && onResult) onResult(transcript);
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (err) {
        setIsListening(false);
        setSpeechError(err.message);
      }
    },
    [sttSupported]
  );

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  const speak = useCallback(
    (text, language = 'english') => {
      setSpeechError('');
      if (!ttsSupported) {
        setSpeechError('Read-aloud is not supported in this browser.');
        return;
      }
      if (!text) return;

      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(String(text).replace(/[*#`]/g, ''));
      const code = getSpeechCode(language);
      utterance.lang = code;

      const voices = synth.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === code.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(code.slice(0, 2)));
      if (matched) utterance.voice = matched;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      synth.speak(utterance);
    },
    [ttsSupported]
  );

  const stopSpeaking = useCallback(() => {
    if (ttsSupported) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [ttsSupported]);

  return {
    sttSupported,
    ttsSupported,
    isListening,
    isSpeaking,
    speechError,
    setSpeechError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
};
