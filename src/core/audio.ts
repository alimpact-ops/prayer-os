let adzanAudio: HTMLAudioElement | null = null;

export function playChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.22);
      gain.gain.setValueAtTime(0.001, now + i * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.22 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.22 + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.22);
      osc.stop(now + i * 0.22 + 1.5);
    });
  } catch {
    // Ignore audio context restriction errors
  }
}

export function playAdzan(): void {
  stopAdzan();
  try {
    adzanAudio = new Audio('/Adzan-Bosnia.mp3');
    adzanAudio.volume = 0.85;
    adzanAudio.play().catch(() => {
      // Jika file /Adzan-Bosnia.mp3 belum ada atau diblokir autoplay, fallback ke chime
      playChime();
    });
  } catch {
    playChime();
  }
}

export function stopAdzan(): void {
  if (adzanAudio) {
    adzanAudio.pause();
    adzanAudio.currentTime = 0;
    adzanAudio = null;
  }
}

export function playReminderSound(type: 'adzan' | 'chime' = 'adzan'): void {
  if (type === 'adzan') {
    playAdzan();
  } else {
    playChime();
  }
}
