"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Volume2, VolumeX } from "lucide-react";

const YOUTUBE_VIDEO_ID = process.env.NEXT_PUBLIC_YOUTUBE_TRACK_ID || "0VyEl731C3k";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface MelodyStep {
  freq: number;
  bass?: number;
  dur: number;
}

// Fallback Web Audio Jingle Bells in case YouTube embed is blocked/offline
const FALLBACK_JINGLE: MelodyStep[] = [
  { freq: 659.25, bass: 130.81, dur: 0.42 },
  { freq: 659.25, dur: 0.42 },
  { freq: 659.25, bass: 196.0, dur: 0.84 },
  { freq: 659.25, bass: 130.81, dur: 0.42 },
  { freq: 659.25, dur: 0.42 },
  { freq: 659.25, bass: 196.0, dur: 0.84 },
  { freq: 659.25, bass: 130.81, dur: 0.42 },
  { freq: 783.99, dur: 0.42 },
  { freq: 523.25, bass: 164.81, dur: 0.63 },
  { freq: 587.33, dur: 0.21 },
  { freq: 659.25, bass: 130.81, dur: 1.2 },
];

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const ytFailedRef = useRef(false);
  const wantsPlayRef = useRef(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const noteIndexRef = useRef(0);
  const playingRef = useRef(false);
  const mutedRef = useRef(false);

  const stopFallbackAudio = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleFallbackNote = useCallback(() => {
    const ctx = ctxRef.current;
    const masterGain = gainRef.current;
    if (!ctx || !masterGain || !playingRef.current || ctx.state !== "running") return;

    const step = FALLBACK_JINGLE[noteIndexRef.current % FALLBACK_JINGLE.length];
    noteIndexRef.current += 1;

    if (!mutedRef.current) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(step.freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.38, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + step.dur * 0.94);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + step.dur);
    }

    timerRef.current = window.setTimeout(scheduleFallbackNote, step.dur * 1000);
  }, []);

  const startFallbackAudio = useCallback(async () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current || ctxRef.current.state === "closed") {
      ctxRef.current = new AudioCtx();
      gainRef.current = ctxRef.current.createGain();
      gainRef.current.gain.value = mutedRef.current ? 0 : 0.85;
      gainRef.current.connect(ctxRef.current.destination);
    }
    if (ctxRef.current.state === "suspended") {
      try {
        await ctxRef.current.resume();
      } catch {
        return;
      }
    }
    if (ctxRef.current.state !== "running") return;
    playingRef.current = true;
    setPlaying(true);
    scheduleFallbackNote();
  }, [scheduleFallbackNote]);

  const startPlayback = useCallback(async () => {
    wantsPlayRef.current = true;
    if (playingRef.current) return;

    if (ytPlayerRef.current && ytReadyRef.current && !ytFailedRef.current) {
      try {
        if (mutedRef.current) {
          ytPlayerRef.current.mute();
        } else {
          ytPlayerRef.current.unMute();
          ytPlayerRef.current.setVolume(100);
        }
        ytPlayerRef.current.playVideo();
        playingRef.current = true;
        setPlaying(true);
        return;
      } catch {
        // fallback below
      }
    }

    // If YouTube API is still loading, mark playing optimistically so onReady fires playVideo()
    if (!ytFailedRef.current) {
      playingRef.current = true;
      setPlaying(true);
      return;
    }

    await startFallbackAudio();
  }, [startFallbackAudio]);

  const stopPlayback = useCallback(() => {
    wantsPlayRef.current = false;
    playingRef.current = false;
    setPlaying(false);
    try {
      ytPlayerRef.current?.pauseVideo();
    } catch {
      // ignore
    }
    stopFallbackAudio();
  }, [stopFallbackAudio]);

  useEffect(() => {
    let active = true;
    let userPaused = false;
    try {
      const savedMuted = sessionStorage.getItem("ssc_music_muted");
      if (savedMuted === "true") {
        mutedRef.current = true;
        setMuted(true);
      }
      userPaused = sessionStorage.getItem("ssc_music_paused") === "true";
    } catch {
      // ignore
    }

    const initYouTubePlayer = () => {
      if (!active || !ytMountRef.current || ytPlayerRef.current || !window.YT?.Player) return;
      try {
        ytPlayerRef.current = new window.YT.Player(ytMountRef.current, {
          height: "113",
          width: "200",
          videoId: YOUTUBE_VIDEO_ID,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            playlist: YOUTUBE_VIDEO_ID,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: (event) => {
              if (!active) return;
              ytReadyRef.current = true;
              if (mutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
                event.target.setVolume(100);
              }
              if (wantsPlayRef.current) {
                event.target.playVideo();
                playingRef.current = true;
                setPlaying(true);
              }
            },
            onStateChange: (event) => {
              if (!active) return;
              // 0 = ENDED -> replay loop safely
              if (event.data === 0 && wantsPlayRef.current) {
                ytPlayerRef.current?.playVideo();
              }
            },
            onError: () => {
              ytFailedRef.current = true;
              if (wantsPlayRef.current) {
                void startFallbackAudio();
              }
            },
          },
        });
      } catch {
        ytFailedRef.current = true;
      }
    };

    if (window.YT?.Player) {
      initYouTubePlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        initYouTubePlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        tag.onerror = () => {
          ytFailedRef.current = true;
        };
        document.head.appendChild(tag);
      }
    }

    const unlock = (event: Event) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        containerRef.current.contains(event.target)
      ) {
        return;
      }
      if (!userPaused && !playingRef.current && sessionStorage.getItem("ssc_music_paused") !== "true") {
        void startPlayback();
      }
    };

    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });

    return () => {
      active = false;
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      stopFallbackAudio();
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
      ytReadyRef.current = false;
      if (ctxRef.current && ctxRef.current.state !== "closed") {
        ctxRef.current.close().catch(() => {});
      }
      ctxRef.current = null;
      gainRef.current = null;
    };
  }, [startFallbackAudio, startPlayback, stopFallbackAudio]);

  const togglePlay = async () => {
    if (playingRef.current) {
      stopPlayback();
      try {
        sessionStorage.setItem("ssc_music_paused", "true");
      } catch {
        // ignore
      }
      return;
    }
    try {
      sessionStorage.setItem("ssc_music_paused", "false");
    } catch {
      // ignore
    }
    await startPlayback();
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    if (ytPlayerRef.current && ytReadyRef.current) {
      if (nextMuted) {
        ytPlayerRef.current.mute();
      } else {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(100);
      }
    }
    if (gainRef.current) {
      gainRef.current.gain.value = nextMuted ? 0 : 0.85;
    }
    try {
      sessionStorage.setItem("ssc_music_muted", String(nextMuted));
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Hidden official YouTube embed container for audio playback */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 right-0 h-[113px] w-[200px] opacity-[0.001] pointer-events-none -z-10 overflow-hidden"
      >
        <div ref={ytMountRef} />
      </div>

      <div
        ref={containerRef}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B66A]/45 bg-[#0B3027]/90 px-2.5 py-1 text-xs text-[#F8F3E8] backdrop-blur-md shadow-md"
        aria-label="Holiday background music controls"
      >
        <Music
          className={`h-3.5 w-3.5 text-[#D8B66A] ${playing && !muted ? "animate-bounce" : ""}`}
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause holiday music" : "Play holiday music"}
          className="rounded-full px-1.5 py-1 hover:bg-white/10 transition-colors cursor-pointer flex items-center gap-1"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span className="text-[11px] font-medium text-[#F5DDA0]">
            {playing ? "Jingle Bells" : "Play Jingle"}
          </span>
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute holiday music" : "Mute holiday music"}
          className="rounded-full p-1 hover:bg-white/10 transition-colors cursor-pointer"
        >
          {muted ? (
            <VolumeX className="h-3.5 w-3.5 text-[#B83232]" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </>
  );
}
