//Não assumo responsabilidade por nada relacionado a aúdio

const AUDIOS: Record<string, number> = {
  "jump.mp3": require("../../assets/audio/jump.mp3"),
  "ultra.mp3": require("../../assets/audio/ultra.mp3"),
};

export function resolverAudio(audioUrl?: string): number | null {
  if (!audioUrl) return null;
  const chave = audioUrl.trim();
  return AUDIOS[chave] ?? null;
}