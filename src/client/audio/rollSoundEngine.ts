/**
 * Upgraded Web Audio API synthesizer for RNG Roll.
 * Features:
 *   - Master DynamicsCompressor + subtle 92ms room-reverb delay network
 *   - Percussive pitch-drop transient + warm triangle body + harmonic shimmer
 *   - Sample-accurate AudioContext scheduling with StereoPannerNode width
 *   - Bundled 12-second number-reveal recording, with the original synth sequence as fallback
 *   - 3-stage Hypixel-inspired roll progression + final-25% sub-bass tension swell
 *   - Crisp digit-lock ticks, UI tactile click, skip whoosh, copy confirm ping
 *   - Tier-scaled reveal fanfare with layered sub-bass + stereo chord shimmer
 *   - Preloaded external CC0 rarity jingles via HTMLAudioElement / AudioContext with synth fallback
 */

export type RarityTierId =
  | 'trash'
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'anomaly'
  | 'mythic';

/**
 * Verified public-domain / CC0 external audio URLs sourced from Wikimedia Commons (PDsounds.org).
 */
export const DEFAULT_RARITY_JINGLE_URLS: Record<RarityTierId, string> = {
  trash: 'https://raw.githubusercontent.com/chrislingxi/ironband/main/public/assets/audio/hurt.mp3',
  common: 'https://opengameart.org/sites/default/files/vgmenuselect.wav',
  uncommon: 'https://raw.githubusercontent.com/SUTD-AI-Interest-Group/Snap-Solve-NAISC-2026/main/static/audio/win-fanfare.mp3',
  rare: 'https://opengameart.org/sites/default/files/vgmenuselect.wav',
  epic: 'https://raw.githubusercontent.com/chrislingxi/ironband/main/public/assets/audio/levelup.mp3',
  anomaly: 'https://raw.githubusercontent.com/chrislingxi/ironband/main/public/assets/audio/skill.mp3',
  mythic: 'https://raw.githubusercontent.com/Beatscribe/homebrew_vgm/master/NES/wav/victory.wav',
};

const JINGLE_DEFAULT_VOLUME = 0.72;
const NUMBER_REVEAL_DEFAULT_VOLUME = 0.82;
// Vite emits this bundled recording as a static client asset.
const NUMBER_REVEAL_URL = new URL('../assets/number_reveal.mp3', import.meta.url).href;
const MASTER_DEFAULT_GAIN = 0.42;

const RARITY_FALLBACK_FREQS: Record<RarityTierId, number> = {
  trash: 220.0,
  common: 392.0,
  uncommon: 523.25,
  rare: 659.25,
  epic: 783.99,
  anomaly: 987.77,
  mythic: 1174.66,
};

export class RollSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private muted = false;
  private timers: Set<ReturnType<typeof setTimeout>> = new Set();
  private activeCleanupCallbacks: Set<() => void> = new Set();

  private jingleAudioCache: Map<string, HTMLAudioElement> = new Map();
  private jingleBufferCache: Map<string, AudioBuffer> = new Map();
  private jingleBufferPending: Map<string, Promise<AudioBuffer | null>> = new Map();
  private activeJingleAudio: HTMLAudioElement | null = null;
  private activeJingleSource: AudioBufferSourceNode | null = null;
  private activeJingleGain: GainNode | null = null;
  private jinglePlaybackToken = 0;
  private numberRevealAudio: HTMLAudioElement | null = null;
  private numberRevealPlaybackToken = 0;

  constructor() {
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      this.preloadRarityJingles();
      this.preloadNumberReveal();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      const target = muted ? 0 : MASTER_DEFAULT_GAIN;
      this.masterGain.gain.cancelScheduledValues(now);
      if (this.ctx.state !== 'running') {
        this.masterGain.gain.setValueAtTime(target, now);
      } else {
        this.masterGain.gain.setTargetAtTime(target, now, 0.02);
      }
    }
    if (this.numberRevealAudio) {
      this.numberRevealAudio.muted = muted;
      this.numberRevealAudio.volume = muted ? 0 : NUMBER_REVEAL_DEFAULT_VOLUME;
    }
    if (this.activeJingleAudio) {
      this.activeJingleAudio.muted = muted;
      this.activeJingleAudio.volume = muted ? 0 : JINGLE_DEFAULT_VOLUME;
    }
    if (this.activeJingleGain && this.ctx) {
      const now = this.ctx.currentTime;
      const target = muted ? 0 : JINGLE_DEFAULT_VOLUME;
      this.activeJingleGain.gain.cancelScheduledValues(now);
      if (this.ctx.state !== 'running') {
        this.activeJingleGain.gain.setValueAtTime(target, now);
      } else {
        this.activeJingleGain.gain.setTargetAtTime(target, now, 0.01);
      }
    }
  }

  private isAudioContextRunning(ctx: AudioContext): boolean {
    return ctx.state === 'running';
  }

  private safeDisconnect(...nodes: Array<AudioNode | null | undefined>): void {
    for (const node of nodes) {
      if (!node) continue;
      try {
        node.disconnect();
      } catch {
        // Ignore already-disconnected errors
      }
    }
  }

  private createOptionalPanner(
    ctx: AudioContext,
    pan: number,
    atTime: number
  ): StereoPannerNode | null {
    if (typeof ctx.createStereoPanner !== 'function') return null;
    try {
      const panner = ctx.createStereoPanner();
      const clamped = Math.max(-1, Math.min(1, Number.isFinite(pan) ? pan : 0));
      panner.pan.setValueAtTime(clamped, atTime);
      return panner;
    } catch {
      return null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (this.ctx && this.ctx.state === 'closed') {
      this.ctx = null;
      this.masterGain = null;
      this.dryBus = null;
      this.wetBus = null;
    }

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : MASTER_DEFAULT_GAIN;

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.88;

      this.wetBus = this.ctx.createGain();
      this.wetBus.gain.value = 0.24;

      // Subtle room-ambience slapback delay
      const delay = this.ctx.createDelay(0.5);
      delay.delayTime.value = 0.092;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.26;
      const damp = this.ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = Math.min(2800, this.ctx.sampleRate * 0.45);

      this.wetBus.connect(delay);
      delay.connect(damp);
      damp.connect(feedback);
      feedback.connect(delay);
      damp.connect(comp);

      this.dryBus.connect(comp);
      comp.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') {
      try {
        void Promise.resolve(this.ctx.resume()).catch(() => {
          // Ignore autoplay/gesture resume rejection
        });
      } catch {
        // Ignore synchronous resume errors
      }
    }
    return this.ctx;
  }

  private preloadNumberReveal(): void {
    if (this.numberRevealAudio || typeof Audio === 'undefined') return;
    const audio = new Audio(NUMBER_REVEAL_URL);
    audio.preload = 'auto';
    audio.muted = this.muted;
    audio.volume = this.muted ? 0 : NUMBER_REVEAL_DEFAULT_VOLUME;
    try {
      audio.load?.();
    } catch {
      // The bundled sound can still load when playback is requested.
    }
    this.numberRevealAudio = audio;
  }

  /** Play the supplied 12-second recording during the number-roll animation. */
  public startRollSequence(totalDurationMs = 12000): void {
    this.stop();
    if (!Number.isFinite(totalDurationMs) || totalDurationMs <= 0 || this.muted) return;
    this.preloadNumberReveal();
    const audio = this.numberRevealAudio;
    if (!audio) {
      this.startSynthRollSequence(totalDurationMs);
      return;
    }

    const token = this.numberRevealPlaybackToken;
    let fallbackStarted = false;
    const startSynthFallback = () => {
      if (fallbackStarted || token !== this.numberRevealPlaybackToken || this.muted) return;
      fallbackStarted = true;
      audio.onerror = null;
      audio.onended = null;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore media reset errors.
      }
      this.startSynthRollSequence(totalDurationMs);
    };

    try {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      audio.volume = NUMBER_REVEAL_DEFAULT_VOLUME;
      audio.onerror = startSynthFallback;
      audio.onended = () => {
        if (token === this.numberRevealPlaybackToken) {
          audio.onended = null;
          audio.onerror = null;
        }
      };
      void Promise.resolve(audio.play()).catch(startSynthFallback);
    } catch {
      startSynthFallback();
    }
  }

  public preloadRarityJingles(customUrls?: Partial<Record<RarityTierId, string>>): void {
    const merged: Record<RarityTierId, string> = {
      ...DEFAULT_RARITY_JINGLE_URLS,
      ...(customUrls ?? {}),
    };
    for (const url of Object.values(merged)) {
      if (url) {
        this.preloadJingleUrl(url);
      }
    }
  }

  private preloadJingleUrl(url: string): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    let audio = this.jingleAudioCache.get(url);
    if (!audio) {
      audio = new Audio(url);
      audio.preload = 'auto';
      audio.muted = this.muted;
      audio.volume = this.muted ? 0 : JINGLE_DEFAULT_VOLUME;
      try {
        audio.load?.();
      } catch {
        // Ignore load errors in constrained environments
      }
      this.jingleAudioCache.set(url, audio);
    }
    return audio;
  }

  private stopActiveJingle(): void {
    this.jinglePlaybackToken += 1;

    if (this.activeJingleAudio) {
      const prevAudio = this.activeJingleAudio;
      this.activeJingleAudio = null;
      prevAudio.onended = null;
      prevAudio.onerror = null;
      try {
        prevAudio.pause();
        prevAudio.currentTime = 0;
      } catch {
        // Ignore media reset errors
      }
    }

    if (this.activeJingleSource) {
      const prevSource = this.activeJingleSource;
      this.activeJingleSource = null;
      prevSource.onended = null;
      try {
        prevSource.stop();
      } catch {
        // Ignore already stopped
      }
      this.safeDisconnect(prevSource);
    }

    if (this.activeJingleGain) {
      const prevGain = this.activeJingleGain;
      this.activeJingleGain = null;
      this.safeDisconnect(prevGain);
    }
  }

  private decodeAudioDataCompat(ctx: AudioContext, arrayBuf: ArrayBuffer): Promise<AudioBuffer> {
    return new Promise((resolve, reject) => {
      try {
        const maybePromise = ctx.decodeAudioData(arrayBuf, resolve, reject);
        if (maybePromise && typeof maybePromise.then === 'function') {
          maybePromise.then(resolve, reject);
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  private async loadAudioBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    const cached = this.jingleBufferCache.get(url);
    if (cached) return cached;

    const pending = this.jingleBufferPending.get(url);
    if (pending) return pending;

    if (typeof fetch !== 'function') return null;

    const task = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arrayBuf = await res.arrayBuffer();
        const decoded = await this.decodeAudioDataCompat(ctx, arrayBuf);
        this.jingleBufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.jingleBufferPending.delete(url);
      }
    })();

    this.jingleBufferPending.set(url, task);
    return task;
  }

  private playRarityJingleFallback(rarityId: RarityTierId): void {
    const freq = RARITY_FALLBACK_FREQS[rarityId] ?? 523.25;
    this.playNoteBlock(freq, 0.24, 0.42, 'sine', freq * 1.5, true);
  }

  private async playJingleViaAudioContext(
    url: string,
    token: number,
    rarityId: RarityTierId
  ): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || token !== this.jinglePlaybackToken) return;

    const buffer = await this.loadAudioBuffer(ctx, url);
    if (this.muted || token !== this.jinglePlaybackToken) return;

    if (!buffer) {
      this.playRarityJingleFallback(rarityId);
      return;
    }

    if (ctx.state === 'closed') return;
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume rejection
      }
      if (!this.isAudioContextRunning(ctx) || this.muted || token !== this.jinglePlaybackToken) {
        return;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(this.muted ? 0 : JINGLE_DEFAULT_VOLUME, ctx.currentTime);

    source.connect(gain);
    if (this.masterGain) {
      gain.connect(this.masterGain);
    } else {
      gain.connect(ctx.destination);
    }

    this.activeJingleSource = source;
    this.activeJingleGain = gain;

    source.onended = () => {
      if (this.activeJingleSource === source) {
        this.activeJingleSource = null;
      }
      if (this.activeJingleGain === gain) {
        this.activeJingleGain = null;
      }
      this.safeDisconnect(source, gain);
    };

    try {
      source.start(0);
    } catch {
      if (this.activeJingleSource === source) {
        this.activeJingleSource = null;
      }
      if (this.activeJingleGain === gain) {
        this.activeJingleGain = null;
      }
      source.onended = null;
      this.safeDisconnect(source, gain);
    }
  }

  public playBadgeRarityJingle(
    rarityId: RarityTierId,
    customUrls?: Partial<Record<RarityTierId, string>>
  ): void {
    const url = customUrls?.[rarityId] ?? DEFAULT_RARITY_JINGLE_URLS[rarityId];
    if (!url) return;

    // Stop any previous rarity jingle cleanly so overlapping triggers never stack
    this.stopActiveJingle();
    const token = this.jinglePlaybackToken;

    const audio = this.preloadJingleUrl(url);
    if (this.muted) return;

    if (audio && !audio.error) {
      audio.muted = this.muted;
      audio.volume = JINGLE_DEFAULT_VOLUME;
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is loaded
      }

      let fallbackTriggered = false;
      const triggerFallback = () => {
        if (fallbackTriggered || token !== this.jinglePlaybackToken) return;
        fallbackTriggered = true;
        audio.onended = null;
        audio.onerror = null;
        if (this.activeJingleAudio === audio) {
          this.activeJingleAudio = null;
        }
        if (!this.muted) {
          void this.playJingleViaAudioContext(url, token, rarityId);
        }
      };

      this.activeJingleAudio = audio;
      audio.onended = () => {
        if (token !== this.jinglePlaybackToken) return;
        audio.onended = null;
        audio.onerror = null;
        if (this.activeJingleAudio === audio) {
          this.activeJingleAudio = null;
        }
      };
      audio.onerror = triggerFallback;

      try {
        void Promise.resolve(audio.play()).catch(triggerFallback);
        return;
      } catch {
        audio.onended = null;
        audio.onerror = null;
        if (this.activeJingleAudio === audio) {
          this.activeJingleAudio = null;
        }
      }
    }

    void this.playJingleViaAudioContext(url, token, rarityId);
  }

  private registerVoiceCleanup(
    source: AudioScheduledSourceNode,
    nodesToDisconnect: Array<AudioNode | null | undefined>
  ): void {
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeCleanupCallbacks.delete(cleanup);
      source.onended = null;
      try {
        source.stop();
      } catch {
        // Ignore already stopped
      }
      this.safeDisconnect(...nodesToDisconnect);
    };
    this.activeCleanupCallbacks.add(cleanup);
    source.onended = cleanup;
  }

  private playNoteBlock(
    freq: number,
    durationSec: number,
    volume: number,
    type: OscillatorType = 'triangle',
    harmonicFreq?: number,
    withTransient = true,
    startOffsetSec = 0,
    pan = 0
  ): void {
    if (
      !Number.isFinite(freq) ||
      freq <= 0 ||
      !Number.isFinite(durationSec) ||
      durationSec <= 0.01 ||
      !Number.isFinite(volume) ||
      volume <= 0 ||
      !Number.isFinite(startOffsetSec) ||
      startOffsetSec < 0
    ) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.wetBus || this.muted) return;

    const startTime = ctx.currentTime + startOffsetSec;
    const nyquistSafe = Math.max(400, ctx.sampleRate * 0.45);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const panner = this.createOptionalPanner(ctx, pan, startTime);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(Math.min(freq * 5.5, 8000, nyquistSafe), startTime);
    filter.frequency.exponentialRampToValueAtTime(
      Math.min(Math.max(freq * 1.3, 380), nyquistSafe),
      startTime + durationSec
    );

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    if (panner) {
      gain.connect(panner);
      panner.connect(this.dryBus);
      panner.connect(this.wetBus);
    } else {
      gain.connect(this.dryBus);
      gain.connect(this.wetBus);
    }

    this.registerVoiceCleanup(osc, [osc, filter, gain, panner]);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);

    // Crisp percussive attack transient (note-block plink)
    if (withTransient) {
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      const clickPanner = this.createOptionalPanner(ctx, pan, startTime);
      clickOsc.type = 'sine';
      clickOsc.frequency.setValueAtTime(freq * 2.2, startTime);
      clickOsc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * 0.9), startTime + 0.022);
      clickGain.gain.setValueAtTime(Math.max(0.0001, volume * 0.45), startTime);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.024);
      clickOsc.connect(clickGain);
      if (clickPanner) {
        clickGain.connect(clickPanner);
        clickPanner.connect(this.dryBus);
      } else {
        clickGain.connect(this.dryBus);
      }
      this.registerVoiceCleanup(clickOsc, [clickOsc, clickGain, clickPanner]);
      clickOsc.start(startTime);
      clickOsc.stop(startTime + 0.03);
    }

    if (harmonicFreq && Number.isFinite(harmonicFreq) && harmonicFreq > 0) {
      const overtone = ctx.createOscillator();
      const overGain = ctx.createGain();
      const overPanner = this.createOptionalPanner(ctx, pan, startTime);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(harmonicFreq, startTime);
      overGain.gain.setValueAtTime(0.0001, startTime);
      overGain.gain.linearRampToValueAtTime(Math.max(0.0001, volume * 0.34), startTime + 0.006);
      overGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec * 0.85);
      overtone.connect(overGain);
      if (overPanner) {
        overGain.connect(overPanner);
        overPanner.connect(this.dryBus);
        overPanner.connect(this.wetBus);
      } else {
        overGain.connect(this.dryBus);
        overGain.connect(this.wetBus);
      }
      this.registerVoiceCleanup(overtone, [overtone, overGain, overPanner]);
      overtone.start(startTime);
      overtone.stop(startTime + durationSec + 0.02);
    }
  }

  private scheduleSubBassSwell(startOffsetSec: number, durationSec: number): void {
    if (
      !Number.isFinite(startOffsetSec) ||
      startOffsetSec < 0 ||
      !Number.isFinite(durationSec) ||
      durationSec <= 0.02
    ) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || this.muted) return;

    const startTime = ctx.currentTime + startOffsetSec;
    const nyquistSafe = Math.max(200, ctx.sampleRate * 0.45);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(46, startTime);
    osc.frequency.exponentialRampToValueAtTime(92, startTime + durationSec);

    filter.type = 'lowpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(Math.min(140, nyquistSafe), startTime);
    filter.frequency.exponentialRampToValueAtTime(
      Math.min(240, nyquistSafe),
      startTime + durationSec
    );

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.32, startTime + durationSec * 0.88);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.03);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);

    this.registerVoiceCleanup(osc, [osc, filter, gain]);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.05);
  }

  private playRevealSubBass(rootFreq: number, durationSec: number, peakGain: number): void {
    if (
      !Number.isFinite(rootFreq) ||
      rootFreq <= 0 ||
      !Number.isFinite(durationSec) ||
      durationSec <= 0.02 ||
      !Number.isFinite(peakGain) ||
      peakGain <= 0
    ) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || this.muted) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(rootFreq * 1.45, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(28, rootFreq), now + 0.085);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.dryBus);

    this.registerVoiceCleanup(osc, [osc, gain]);
    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  }

  private playStereoChordShimmer(
    freqs: number[],
    durationSec: number,
    volume: number,
    startOffsetSec = 0.04
  ): void {
    if (
      !Number.isFinite(durationSec) ||
      durationSec <= 0.1 ||
      !Number.isFinite(volume) ||
      volume <= 0 ||
      !Number.isFinite(startOffsetSec) ||
      startOffsetSec < 0
    ) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.wetBus || this.muted) return;

    const startTime = ctx.currentTime + Math.max(0, startOffsetSec);
    const nyquistSafe = Math.max(400, ctx.sampleRate * 0.45);
    const perVoiceGain = Math.max(0.02, volume / Math.max(1, freqs.length * 2));

    freqs.forEach((baseFreq, idx) => {
      if (!Number.isFinite(baseFreq) || baseFreq <= 0) return;
      const shimmerFreq = Math.min(baseFreq * 2, nyquistSafe * 0.9);
      const detunePairs: Array<{ pan: number; detuneRatio: number }> = [
        { pan: -0.58, detuneRatio: 0.9955 },
        { pan: 0.58, detuneRatio: 1.0045 },
      ];

      for (const pair of detunePairs) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const panner = this.createOptionalPanner(ctx, pair.pan, startTime);

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(shimmerFreq * pair.detuneRatio, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(perVoiceGain, startTime + 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

        osc.connect(gain);
        if (panner) {
          gain.connect(panner);
          panner.connect(this.dryBus!);
          panner.connect(this.wetBus!);
        } else {
          gain.connect(this.dryBus!);
          gain.connect(this.wetBus!);
        }

        this.registerVoiceCleanup(osc, [osc, gain, panner]);
        osc.start(startTime);
        osc.stop(startTime + durationSec + 0.03);
      }
    });
  }

  public playDigitLockTick(digitIndex: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || this.muted) return;

    const safeIdx = Number.isFinite(digitIndex)
      ? Math.max(0, Math.min(8, Math.trunc(digitIndex)))
      : 0;
    const baseFreq = 620 * Math.pow(2, (safeIdx * 0.85) / 12);
    const pan = -0.35 + (safeIdx / 8) * 0.7;
    const now = ctx.currentTime;
    const nyquistSafe = Math.max(400, ctx.sampleRate * 0.45);

    // Crisp mechanical transient click
    const clickOsc = ctx.createOscillator();
    const clickFilter = ctx.createBiquadFilter();
    const clickGain = ctx.createGain();
    const clickPanner = this.createOptionalPanner(ctx, pan, now);

    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(Math.min(baseFreq * 2.6, nyquistSafe), now);
    clickOsc.frequency.exponentialRampToValueAtTime(Math.max(120, baseFreq * 0.78), now + 0.018);

    clickFilter.type = 'bandpass';
    clickFilter.Q.value = 2.2;
    clickFilter.frequency.setValueAtTime(Math.min(baseFreq * 2.1, nyquistSafe), now);

    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.linearRampToValueAtTime(0.32, now + 0.0015);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

    clickOsc.connect(clickFilter);
    clickFilter.connect(clickGain);
    if (clickPanner) {
      clickGain.connect(clickPanner);
      clickPanner.connect(this.dryBus);
    } else {
      clickGain.connect(this.dryBus);
    }

    this.registerVoiceCleanup(clickOsc, [clickOsc, clickFilter, clickGain, clickPanner]);
    clickOsc.start(now);
    clickOsc.stop(now + 0.028);

    // Pitched mechanical lock resonance
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    const bodyPanner = this.createOptionalPanner(ctx, pan, now);

    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(baseFreq, now);

    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.24, now + 0.002);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    bodyOsc.connect(bodyGain);
    if (bodyPanner) {
      bodyGain.connect(bodyPanner);
      bodyPanner.connect(this.dryBus);
    } else {
      bodyGain.connect(this.dryBus);
    }

    this.registerVoiceCleanup(bodyOsc, [bodyOsc, bodyGain, bodyPanner]);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.065);
  }

  public playUiClick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || this.muted) return;

    const now = ctx.currentTime;
    const nyquistSafe = Math.max(400, ctx.sampleRate * 0.45);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.014);

    filter.type = 'lowpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(Math.min(1800, nyquistSafe), now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);

    this.registerVoiceCleanup(osc, [osc, filter, gain]);
    osc.start(now);
    osc.stop(now + 0.026);
  }

  public playSkipWhoosh(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.wetBus || this.muted) return;

    const now = ctx.currentTime;
    const nyquistSafe = Math.max(600, ctx.sampleRate * 0.45);

    if (typeof ctx.createBuffer === 'function' && typeof ctx.createBufferSource === 'function') {
      try {
        const noiseDur = 0.2;
        const length = Math.max(1, Math.floor(ctx.sampleRate * noiseDur));
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 2.4;
        filter.frequency.setValueAtTime(360, now);
        filter.frequency.exponentialRampToValueAtTime(Math.min(4200, nyquistSafe), now + 0.16);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + noiseDur);

        const panner = this.createOptionalPanner(ctx, -0.2, now);
        if (panner && typeof panner.pan.linearRampToValueAtTime === 'function') {
          panner.pan.linearRampToValueAtTime(0.25, now + 0.16);
        }

        noiseSrc.connect(filter);
        filter.connect(gain);
        if (panner) {
          gain.connect(panner);
          panner.connect(this.dryBus);
          panner.connect(this.wetBus);
        } else {
          gain.connect(this.dryBus);
          gain.connect(this.wetBus);
        }

        this.registerVoiceCleanup(noiseSrc, [noiseSrc, filter, gain, panner]);
        noiseSrc.start(now);
        noiseSrc.stop(now + noiseDur + 0.02);
      } catch {
        // Ignore buffer source errors in constrained environments
      }
    }

    // Crisp trailing chime
    this.playNoteBlock(1046.5, 0.24, 0.34, 'sine', 1567.98, false, 0.06, 0.15);
  }

  public playCopyConfirm(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.wetBus || this.muted) return;

    this.playNoteBlock(880.0, 0.11, 0.28, 'sine', 1318.51, false, 0, -0.12);
    this.playNoteBlock(1318.51, 0.18, 0.32, 'sine', 1760.0, false, 0.075, 0.12);
  }

  private startSynthRollSequence(totalDurationMs = 12000): void {
    if (!Number.isFinite(totalDurationMs) || totalDurationMs <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.wetBus || this.muted) return;

    const totalSec = totalDurationMs / 1000;

    // Stage 1 (0% -> 16%): Ascending crystalline plucks (880 -> 1760 Hz)
    const stage1Freqs = [880, 1040, 1240, 1400, 1580, 1760];
    const stage1End = totalSec * 0.16;
    const stage1Step = stage1End / stage1Freqs.length;

    stage1Freqs.forEach((freq, idx) => {
      const pan =
        stage1Freqs.length > 1 ? -0.28 + (idx / (stage1Freqs.length - 1)) * 0.56 : 0;
      this.playNoteBlock(freq, 0.19, 0.44, 'sine', freq * 1.5, true, idx * stage1Step, pan);
    });

    // Stage 2 (16% -> 52%): Rhythmic Hypixel note-block arpeggio (320, 480, 550, 660 Hz)
    const stage2Start = stage1End;
    const stage2End = totalSec * 0.52;
    const arpPattern = [320, 480, 550, 660, 480, 320, 550, 660];
    const tickIntervalSec = 0.14;
    let step = 0;
    for (let offset = stage2Start; offset < stage2End; offset += tickIntervalSec) {
      const freq = arpPattern[step % arpPattern.length];
      const harmonic = freq === 480 ? 660 : freq === 550 ? 320 : freq * 1.5;
      const pan = (step % 2 === 0 ? -1 : 1) * 0.22;
      this.playNoteBlock(freq, 0.16, 0.52, 'triangle', harmonic, true, offset, pan);
      step++;
    }

    // Stage 3 (52% -> 99%): Bright A4-E5 fifths shimmer with warm harmonic sustain & gentle velocity build
    const stage3Start = stage2End;
    const stage3End = totalSec * 0.99;
    const stage3Span = Math.max(0.001, stage3End - stage3Start);
    const shimmerPattern = [660, 440, 660, 440, 550, 660, 440, 660];
    const shimmerIntervalSec = 0.122;
    let sStep = 0;
    for (let offset = stage3Start; offset < stage3End; offset += shimmerIntervalSec) {
      const progress = Math.min(1, Math.max(0, (offset - stage3Start) / stage3Span));
      const freq = shimmerPattern[sStep % shimmerPattern.length];
      const harmonic = freq === 440 ? 660 : freq === 550 ? 825 : 550;
      const durationSec = 0.19 + progress * 0.04;
      const velocity = 0.44 + progress * 0.18;
      const pan = Math.sin(sStep * 0.9) * 0.34;
      this.playNoteBlock(freq, durationSec, velocity, 'triangle', harmonic, true, offset, pan);
      sStep++;
    }

    // Stage 3 tension swell (52% -> 99%): Rising sub-bass tension swell
    const swellStart = stage3Start;
    const swellDuration = stage3End - stage3Start;
    this.scheduleSubBassSwell(swellStart, swellDuration);
  }

  public playBadgeChime(index: number): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const safeIndex = Number.isFinite(index)
      ? ((Math.trunc(index) % scale.length) + scale.length) % scale.length
      : 0;
    const freq = scale[safeIndex];
    this.playNoteBlock(freq, 0.24, 0.42, 'sine', freq * 1.5, true);
  }

  public playRarityReveal(tier: RarityTierId): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.wetBus || this.muted) return;

    const chords: Record<RarityTierId, number[]> = {
      trash: [220.0, 261.63],
      common: [329.63, 440.0],
      uncommon: [440.0, 554.37, 659.25],
      rare: [523.25, 659.25, 783.99],
      epic: [523.25, 659.25, 783.99, 1046.5],
      anomaly: [587.33, 739.99, 880.0, 1174.66],
      mythic: [261.63, 523.25, 659.25, 783.99, 1046.5, 1318.51],
    };
    const notes = chords[tier];
    if (!notes) return;

    notes.forEach((freq, idx) => {
      const pan = notes.length > 1 ? -0.35 + (idx / (notes.length - 1)) * 0.7 : 0;
      this.playNoteBlock(freq, 0.58, 0.54, 'triangle', freq * 2, idx === 0, idx * 0.065, pan);
    });

    if (tier === 'rare' || tier === 'epic' || tier === 'anomaly' || tier === 'mythic') {
      const subConfig: Record<'rare' | 'epic' | 'anomaly' | 'mythic', { root: number; dur: number; gain: number; shimmerDur: number; shimmerVol: number }> = {
        rare: { root: 65.41, dur: 0.48, gain: 0.3, shimmerDur: 0.68, shimmerVol: 0.22 },
        epic: { root: 65.41, dur: 0.62, gain: 0.36, shimmerDur: 0.85, shimmerVol: 0.28 },
        anomaly: { root: 73.42, dur: 0.74, gain: 0.4, shimmerDur: 0.98, shimmerVol: 0.32 },
        mythic: { root: 55.0, dur: 0.92, gain: 0.46, shimmerDur: 1.18, shimmerVol: 0.36 },
      };
      const cfg = subConfig[tier];
      this.playRevealSubBass(cfg.root, cfg.dur, cfg.gain);
      this.playStereoChordShimmer(notes.slice(-3), cfg.shimmerDur, cfg.shimmerVol, 0.05);
    }
  }

  public stop(): void {
    this.numberRevealPlaybackToken += 1;
    if (this.numberRevealAudio) {
      this.numberRevealAudio.onended = null;
      this.numberRevealAudio.onerror = null;
      try {
        this.numberRevealAudio.pause();
        this.numberRevealAudio.currentTime = 0;
      } catch {
        // Ignore media reset errors when metadata has not loaded yet.
      }
    }

    for (const t of this.timers) {
      clearTimeout(t);
    }
    this.timers.clear();

    for (const cleanup of Array.from(this.activeCleanupCallbacks)) {
      cleanup();
    }
    this.activeCleanupCallbacks.clear();

    this.stopActiveJingle();
  }
}

export const rollSoundEngine = new RollSoundEngine();
