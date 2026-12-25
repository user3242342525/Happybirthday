/**
 * Smooth-Fade Original Studio Instrumental Audio Controller for "Ngiti" by The Juans
 *
 * - Plays the Original Studio OST recording with lead vocals removed:
 *   1. wRelwbCnnnA — "Ngiti - The Juans" Original Studio Audio (Vocals Removed)
 *   2. lEAMMv00lAY — "Ngiti - The Juans" Original Audio (Vocals Removed Backup)
 *   3. sfVTnawMKd4 — "The Juans - Ngiti (Stripped)" Original Audio (Vocals Removed)
 *
 * - Smooth Cinema-Style Volume Fades:
 *   - 2.4s smooth fade-in from 0% -> 65% whenever playback starts, resumes, or loops
 *   - 2.8s smooth fade-out near the end of the song before seamlessly looping
 *   - 0.7s smooth fade-out when paused so the music never cuts abruptly
 */

export interface MusicPlayerState {
  isPlaying: boolean;
  isReady: boolean;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  loadVideoById: (options: { videoId: string; startSeconds?: number }) => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        config: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
            onError?: (event: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface InstrumentalTrack {
  videoId: string;
  startSeconds: number;
  outroTrimSeconds: number;
}

const INSTRUMENTAL_TRACKS: readonly InstrumentalTrack[] = [
  // Ngiti - The Juans Original Studio OST (Vocals Removed) — skip ~7.5s channel intro -> straight to instrumental
  { videoId: 'wRelwbCnnnA', startSeconds: 8, outroTrimSeconds: 6 },
  // Ngiti - The Juans Original Audio (Vocals Removed Backup) — skip ~10s channel intro
  { videoId: 'lEAMMv00lAY', startSeconds: 11, outroTrimSeconds: 8 },
  // The Juans - Ngiti (Stripped) Original Audio (Vocals Removed)
  { videoId: 'sfVTnawMKd4', startSeconds: 6, outroTrimSeconds: 6 },
];

const TARGET_VOLUME = 65;
const FADE_IN_MS = 2400;
const FADE_OUT_PAUSE_MS = 700;
const FADE_OUT_END_MS = 2800;

type StateListener = (state: MusicPlayerState) => void;

class SmoothFadeNgitiInstrumental {
  private player: YTPlayerInstance | null = null;
  private scriptLoaded = false;
  private isReady = false;
  private isPlaying = false;
  private wantToPlay = false;
  private fallbackIndex = 0;
  private currentVolume = 0;
  private isEndingFadeTriggered = false;

  private fadeRafId: number | null = null;
  private endMonitorTimer: number | null = null;
  private listeners = new Set<StateListener>();

  // Subtle sparkle chime context strictly for tapping the glowing heart finale
  private chimeCtx: AudioContext | null = null;

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): MusicPlayerState {
    return {
      isPlaying: this.isPlaying,
      isReady: this.isReady,
    };
  }

  private emit() {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private getActiveTrack(): InstrumentalTrack {
    return INSTRUMENTAL_TRACKS[
      Math.min(this.fallbackIndex, INSTRUMENTAL_TRACKS.length - 1)
    ];
  }

  private cancelFade() {
    if (this.fadeRafId !== null) {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  /**
   * Smoothly ramps YouTube player volume from current level to target over durationMs.
   */
  private fadeVolumeTo(target: number, durationMs: number, onComplete?: () => void) {
    this.cancelFade();
    if (!this.isReady || !this.player) {
      this.currentVolume = target;
      onComplete?.();
      return;
    }

    const startVol = this.currentVolume;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / Math.max(1, durationMs));
      // Smooth sine ease-in-out curve for natural musical fade
      const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
      const nextVol = startVol + (target - startVol) * eased;
      this.currentVolume = nextVol;

      try {
        this.player?.setVolume(Math.round(nextVol));
      } catch {
        // Ignore transient state errors
      }

      if (progress < 1) {
        this.fadeRafId = window.requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        this.currentVolume = target;
        onComplete?.();
      }
    };

    this.fadeRafId = window.requestAnimationFrame(step);
  }

  private startEndFadeMonitor() {
    this.stopEndFadeMonitor();
    this.endMonitorTimer = window.setInterval(() => {
      if (!this.isReady || !this.player || !this.isPlaying || !this.wantToPlay) return;
      try {
        const track = this.getActiveTrack();
        const duration = this.player.getDuration();
        const current = this.player.getCurrentTime();
        if (duration > 20) {
          const endPoint = Math.max(track.startSeconds + 15, duration - track.outroTrimSeconds);
          const remaining = endPoint - current;
          if (remaining <= 3.2 && !this.isEndingFadeTriggered) {
            this.isEndingFadeTriggered = true;
            this.fadeVolumeTo(0, FADE_OUT_END_MS, () => {
              // Seamlessly loop straight back to the instrumental start (skipping any intro/outro)
              if (this.wantToPlay && this.player) {
                try {
                  this.isEndingFadeTriggered = false;
                  this.currentVolume = 0;
                  this.player.setVolume(0);
                  this.player.seekTo(track.startSeconds, true);
                  this.player.playVideo();
                  this.fadeVolumeTo(TARGET_VOLUME, FADE_IN_MS);
                } catch {
                  // Ignore
                }
              }
            });
          } else if (remaining > 6 && this.isEndingFadeTriggered) {
            this.isEndingFadeTriggered = false;
          }
        }
      } catch {
        // Ignore
      }
    }, 350);
  }

  private stopEndFadeMonitor() {
    if (this.endMonitorTimer !== null) {
      window.clearInterval(this.endMonitorTimer);
      this.endMonitorTimer = null;
    }
  }

  public init() {
    if (typeof window === 'undefined' || this.scriptLoaded) return;
    this.scriptLoaded = true;

    let holder = document.getElementById('ngiti-yt-host');
    if (!holder) {
      holder = document.createElement('div');
      holder.id = 'ngiti-yt-host';
      holder.setAttribute('aria-hidden', 'true');
      holder.style.position = 'fixed';
      holder.style.bottom = '-260px';
      holder.style.right = '-260px';
      holder.style.width = '200px';
      holder.style.height = '200px';
      holder.style.opacity = '0.001';
      holder.style.pointerEvents = 'none';
      holder.style.overflow = 'hidden';
      holder.style.zIndex = '-1';

      const target = document.createElement('div');
      target.id = 'ngiti-yt-iframe-target';
      holder.appendChild(target);
      document.body.appendChild(holder);
    }

    const mountPlayer = () => {
      if (!window.YT || !window.YT.Player || this.player) return;

      const track = this.getActiveTrack();

      this.player = new window.YT.Player('ngiti-yt-iframe-target', {
        width: 200,
        height: 200,
        videoId: track.videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          enablejsapi: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          start: track.startSeconds,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            this.isReady = true;
            this.currentVolume = 0;
            event.target.setVolume(0);
            this.emit();

            if (this.wantToPlay) {
              try {
                const active = this.getActiveTrack();
                event.target.unMute();
                event.target.setVolume(0);
                if (event.target.getCurrentTime() < active.startSeconds - 0.5) {
                  event.target.seekTo(active.startSeconds, true);
                }
                event.target.playVideo();
                this.fadeVolumeTo(TARGET_VOLUME, FADE_IN_MS);
                this.startEndFadeMonitor();
              } catch {
                // Will start on first tap
              }
            }
          },
          onStateChange: (event) => {
            const active = this.getActiveTrack();
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (event.data === 1) {
              // Hard guard: never let the channel intro bumper play audibly
              try {
                const nowSec = event.target.getCurrentTime();
                if (nowSec < active.startSeconds - 0.8) {
                  this.cancelFade();
                  this.currentVolume = 0;
                  event.target.setVolume(0);
                  event.target.seekTo(active.startSeconds, true);
                  return;
                }
              } catch {
                // Ignore
              }

              this.isPlaying = true;
              this.isEndingFadeTriggered = false;
              this.startEndFadeMonitor();
              if (this.currentVolume < TARGET_VOLUME * 0.5 && this.fadeRafId === null) {
                this.fadeVolumeTo(TARGET_VOLUME, FADE_IN_MS);
              }
              this.emit();
            } else if (event.data === 2) {
              this.isPlaying = false;
              this.stopEndFadeMonitor();
              this.emit();
            } else if (event.data === 0) {
              // Seamless loop straight back to the instrumental start with smooth fade-in
              this.isEndingFadeTriggered = false;
              this.currentVolume = 0;
              event.target.setVolume(0);
              event.target.seekTo(active.startSeconds, true);
              event.target.playVideo();
              this.fadeVolumeTo(TARGET_VOLUME, FADE_IN_MS);
            }
          },
          onError: () => {
            if (this.fallbackIndex + 1 < INSTRUMENTAL_TRACKS.length) {
              this.fallbackIndex++;
              const nextTrack = this.getActiveTrack();
              this.currentVolume = 0;
              this.player?.loadVideoById({
                videoId: nextTrack.videoId,
                startSeconds: nextTrack.startSeconds,
              });
            } else {
              this.isPlaying = false;
              this.emit();
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      mountPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevReady) prevReady();
        mountPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    }
  }

  /**
   * Synchronously starts unmuted instrumental playback with a smooth fade-in,
   * skipping any channel intro bumper.
   */
  public play() {
    this.init();
    this.wantToPlay = true;

    if (this.isReady && this.player) {
      try {
        const active = this.getActiveTrack();
        this.isEndingFadeTriggered = false;
        this.currentVolume = 0;
        this.player.setVolume(0);
        if (this.player.getCurrentTime() < active.startSeconds - 0.5) {
          this.player.seekTo(active.startSeconds, true);
        }
        this.player.unMute();
        this.player.playVideo();
        this.isPlaying = true;
        this.fadeVolumeTo(TARGET_VOLUME, FADE_IN_MS);
        this.startEndFadeMonitor();
        this.emit();
      } catch {
        // Ignore transient state errors
      }
    }
  }

  /**
   * Gently fades volume down before pausing so the music never stops abruptly.
   */
  public pause() {
    this.wantToPlay = false;
    this.stopEndFadeMonitor();

    if (this.isReady && this.player) {
      this.fadeVolumeTo(0, FADE_OUT_PAUSE_MS, () => {
        if (!this.wantToPlay) {
          try {
            this.player?.pauseVideo();
          } catch {
            // Ignore
          }
          this.isPlaying = false;
          this.emit();
        }
      });
    } else {
      this.isPlaying = false;
      this.emit();
    }
  }

  public togglePlay() {
    if (this.isPlaying && this.wantToPlay) {
      this.pause();
    } else {
      this.play();
    }
  }

  public playHeartSparkle() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.chimeCtx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.chimeCtx = new AudioCtx();
      }
      if (this.chimeCtx.state === 'suspended') {
        this.chimeCtx.resume().catch(() => {});
      }

      const now = this.chimeCtx.currentTime;
      const notes = [783.99, 987.77, 1174.66];
      notes.forEach((freq, i) => {
        const ctx = this.chimeCtx!;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.0001, now + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.04, now + i * 0.055 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0003, now + i * 0.055 + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.75);
      });
    } catch {
      // Ignore
    }
  }
}

export const romanticMusic = new SmoothFadeNgitiInstrumental();
