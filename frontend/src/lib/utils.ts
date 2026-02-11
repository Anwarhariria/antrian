import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function speak(text: string) {
  const playOnlineTTS = (txt: string) => {
    console.log("Using Online TTS (Google Translate) for female voice.");
    // Google TTS URL (unofficial endpoint)
    const encodedText = encodeURIComponent(txt);
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=id&client=tw-ob`;
    const audio = new Audio(url);
    audio.play().catch(err => {
      console.error("Online TTS error:", err);
      // Fallback to local system voice if online fails
      if (window.speechSynthesis) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "id-ID";
        window.speechSynthesis.speak(utterance);
      }
    });
  };

  if (!window.speechSynthesis) {
    playOnlineTTS(text);
    return;
  }

  // Cancel any pending speech
  window.speechSynthesis.cancel();

  const attemptLocalSpeech = () => {
    const voices = window.speechSynthesis.getVoices();

    // Strict search for known female Indonesian voices
    const femaleKeywords = ["Google Bahasa Indonesia", "Microsoft Gadis", "Damayanti", "Wanita", "Female"];

    // Check if lang matches ID AND name indicates female
    const femaleNative = voices.find(v =>
      (v.lang.includes("id") || v.lang.includes("ID")) &&
      femaleKeywords.some(k => v.name.includes(k))
    );

    if (femaleNative) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      utterance.voice = femaleNative;
      utterance.rate = 0.9;
      console.log("Using Local Female Voice:", femaleNative.name);
      window.speechSynthesis.speak(utterance);
    } else {
      // If no local female voice, use Online TTS
      playOnlineTTS(text);
    }
  };

  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.onvoiceschanged = attemptLocalSpeech;
  } else {
    attemptLocalSpeech();
  }
}

export function formatQueueNumberForSpeech(number: string): string {
  // A001 -> A Kosong Kosong Satu
  // Split letters and numbers
  const parts = number.match(/([A-Z]+)(\d+)/);
  if (!parts) return number;

  const letter = parts[1];
  const digits = parts[2].split("").map(d => {
    if (d === "0") return "Kosong";
    return d;
  }).join(" ");

  return `${letter} ${digits}`;
}
