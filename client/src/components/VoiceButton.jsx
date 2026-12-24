import { Volume2, VolumeX } from 'lucide-react';
import { Button } from './ui';

export const ReadAloudButton = ({ text, language = 'english', speech, label = 'Read aloud', size = 'sm' }) => {
  if (!speech?.ttsSupported) return null;

  return (
    <Button
      variant={speech.isSpeaking ? 'subtle' : 'secondary'}
      size={size}
      onClick={() => {
        if (speech.isSpeaking) {
          speech.stopSpeaking();
        } else {
          speech.speak(text, language);
        }
      }}
      aria-pressed={speech.isSpeaking}
      aria-label={speech.isSpeaking ? 'Stop reading aloud' : label}
    >
      {speech.isSpeaking ? (
        <>
          <VolumeX className="h-4 w-4" aria-hidden="true" />
          Stop
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          {label}
        </>
      )}
    </Button>
  );
};
