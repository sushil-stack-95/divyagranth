import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

export type TtsVoicePreset = 'satsang_male' | 'satsang_female' | 'english_calm';

export const VOICE_PRESETS: Record<
  TtsVoicePreset,
  { id: TtsVoicePreset; voiceName: string; label: string; rate: string; pitch: string }
> = {
  satsang_male: {
    id: 'satsang_male',
    voiceName: 'hi-IN-MadhurNeural',
    label: 'मधुर (Satsang Male – Warm & Deep)',
    rate: '-14%',
    pitch: '-3Hz',
  },
  satsang_female: {
    id: 'satsang_female',
    voiceName: 'hi-IN-SwaraNeural',
    label: 'स्वरा (Satsang Female – Calm & Clear)',
    rate: '-12%',
    pitch: '-1Hz',
  },
  english_calm: {
    id: 'english_calm',
    voiceName: 'en-IN-NeerjaNeural',
    label: 'Neerja (Indian English – Calm)',
    rate: '-10%',
    pitch: '-2Hz',
  },
};

/**
 * Cleans extracted Devanagari/Hindi PDF text so matras stay attached,
 * verse markers become natural pauses, and footers/bullets aren't read awkwardly.
 */
export function prepareDevotionalSpeechText(rawText: string): string {
  return rawText
    // Re-attach any separated Devanagari vowel signs / anusvara / virama
    .replace(/\s+([\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963])/g, '$1')
    // Strip page footers and editorial footnote markers
    .replace(/Page \d+ of \d+/gi, '')
    .replace(/भक्ति पुस्तकालय\s*—\s*[^\n]*/g, '')
    .replace(/\(टिप्पणी[^)]*\)/g, '')
    // Convert verse numbers & dandas into clean sentence pauses
    .replace(/॥\s*[०-९0-9.]+\s*॥/g, '। ')
    .replace(/।।\s*[०-९0-9.]+\s*।।/g, '। ')
    .replace(/॥/g, '। ')
    .replace(/।।/g, '। ')
    .replace(/[•❖]/g, ', ')
    .replace(/—/g, ', ')
    .replace(/\n+/g, '। ')
    .replace(/।\s*।+/g, '। ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function synthesizeDevotionalSpeech(
  rawText: string,
  preset: TtsVoicePreset = 'satsang_male',
): Promise<Buffer> {
  const voice = VOICE_PRESETS[preset] ?? VOICE_PRESETS.satsang_male;
  const text = prepareDevotionalSpeechText(rawText);

  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voice.voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

      const { audioStream } = tts.toStream(text, {
        rate: voice.rate,
        pitch: voice.pitch,
      });

      const chunks: Buffer[] = [];
      for await (const chunk of audioStream) {
        chunks.push(Buffer.from(chunk));
      }
      return Buffer.concat(chunks);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}
