import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGES } from '../utils/constants';

const getSpeechCode = (language) =>
  LANGUAGES.find((l) => l.value === language)?.speechCode || 'en-IN';

const DEVANAGARI_RE = /[\u0900-\u097F]/;

const splitIntoChunks = (text, maxLen = 220) => {
  const clean = String(text || '').replace(/[*#`]/g, '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.match(/[^.!?।\n]+[.!?।\n]*/g) || [clean];
  const chunks = [];
  let current = '';

  for (const part of sentences) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if ((current + ' ' + trimmed).trim().length <= maxLen) {
      current = (current + ' ' + trimmed).trim();
    } else {
      if (current) chunks.push(current);
      if (trimmed.length <= maxLen) {
        current = trimmed;
      } else {
        // Hard-wrap an unusually long clause
        for (let i = 0; i < trimmed.length; i += maxLen) {
          chunks.push(trimmed.slice(i, i + maxLen));
        }
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
};

const pickBestVoice = (voices, targetCode, isDevanagariText) => {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const lower = targetCode.toLowerCase();
  const prefix = lower.slice(0, 2);

  // Prefer exact locale match (e.g. mr-IN, hi-IN, en-IN)
  const exact = voices.find((v) => v.lang.toLowerCase() === lower);
  if (exact) return exact;

  // Same language prefix (e.g. mr, hi, en)
  const sameLang = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (sameLang) return sameLang;

  // Smart Devanagari fallback: if user selected Marathi and no mr-IN voice is installed,
  // use Hindi (hi-IN) which reads Devanagari script accurately instead of failing in English.
  if (prefix === 'mr' || isDevanagariText) {
    const hiVoice =
      voices.find((v) => v.lang.toLowerCase() === 'hi-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (hiVoice) return hiVoice;
  }

  return null;
};

export const useSpeech = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const recognitionRef = useRef(null);
  const voicesRef = useRef([]);
  const cancelledRef = useRef(false);

  const sttSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const ttsSupported =
    typeof window !== 'undefined' && Boolean(window.speechSynthesis);

  useEffect(() => {
    if (!ttsSupported) return undefined;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices() || [];
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      try {
        recognitionRef.current?.stop();
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [ttsSupported]);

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
      const chunks = splitIntoChunks(text);
      if (chunks.length === 0) return;

      const synth = window.speechSynthesis;
      cancelledRef.current = true;
      synth.cancel();
      cancelledRef.current = false;

      const availableVoices =
        voicesRef.current.length > 0 ? voicesRef.current : synth.getVoices() || [];
      const isDevanagariText = DEVANAGARI_RE.test(text);
      const code =
        language === 'english' && isDevanagariText ? 'hi-IN' : getSpeechCode(language);
      const chosenVoice = pickBestVoice(availableVoices, code, isDevanagariText);

      if (
        availableVoices.length > 0 &&
        !chosenVoice &&
        (language === 'marathi' || language === 'hindi' || isDevanagariText)
      ) {
        setSpeechError(
          `Your browser/device doesn't have a ${
            language === 'marathi' ? 'Marathi' : 'Hindi'
          } voice installed. Please open in Microsoft Edge or install the ${
            language === 'marathi' ? 'Marathi' : 'Hindi'
          } speech pack in Windows Settings.`
        );
      }

      let index = 0;
      const speakNext = () => {
        if (cancelledRef.current || index >= chunks.length) {
          setIsSpeaking(false);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        index += 1;
        utterance.lang = chosenVoice?.lang || code;
        if (chosenVoice) utterance.voice = chosenVoice;
        utterance.rate = 0.94;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => speakNext();
        utterance.onerror = () => {
          setIsSpeaking(false);
        };

        synth.speak(utterance);
      };

      setIsSpeaking(true);
      speakNext();
    },
    [ttsSupported]
  );

  const stopSpeaking = useCallback(() => {
    cancelledRef.current = true;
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
