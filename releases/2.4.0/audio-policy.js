/* Preferência explícita: áudio sempre ativo, sem controles de mudo no jogo. */
export const SOUND_LEVELS=Object.freeze({music:.18,effects:.45,voice:.9,effectIntensity:.75});
export function enforceSound(settings){Object.assign(settings,SOUND_LEVELS,{muted:false,narration:'auto',nameFrequency:'high'});return settings;}
