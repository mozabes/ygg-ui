import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { useSliderTouch } from '../../internal/sliderDrag';
import styles from './MediaPlayer.module.css';

export type MediaPlayerProps = Omit<PropsOf<'div'>, 'children'> & {
  /** File address. */
  src: string;
  /** Default: inferred from the extension (audio for mp3/wav/ogg/flac/m4a/aac/opus). */
  type?: 'audio' | 'video';
  /** Picture shown before a video starts. */
  poster?: string;
  /** Shown beside the controls for audio, and names the player. */
  title?: string;
  /** Browsers usually only allow this together with `muted`. */
  autoPlay?: boolean;
  loop?: boolean;
  /** Start muted (needed for autoplaying video in most browsers). */
  muted?: boolean;
  /**
   * Video only: whether your page is showing the player large (a theater mode). You do the resizing;
   * the player only has the button.
   */
  expanded?: boolean;
  /** Puts an expand button beside fullscreen. Fires with the new state when it is pressed. */
  onExpandedChange?: (expanded: boolean) => void;
};

const AUDIO = /\.(mp3|wav|ogg|oga|flac|m4a|aac|opus)(\?|#|$)/i;

function clock(s: number) {
  if (!Number.isFinite(s)) return '0:00';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return h ? `${h}:${m.toString().padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
);
const PLAY = 'M8 5v14l11-7z';
const PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z';
const VOLUME = 'M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z';
const MUTED = 'M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4L15.2 10.6 12.5 7.9l-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z';
const FULL = 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z';
const EXPAND = 'M21 11V3h-8l3.29 3.29-10 10L3 13v8h8l-3.29-3.29 10-10z';
const SHRINK = 'M22 3.41 16.71 8.7 20 12h-8V4l3.29 3.29L20.59 2zM3.41 22l5.29-5.29L12 20v-8H4l3.29 3.29L2 20.59z';

/** Seconds a double tap on the side of the picture jumps. */
const JUMP = 10;
/** How long a tap on the side waits for a second one before it counts as play/pause, in ms. */
const DOUBLE_TAP = 250;
/** Once jumping, further taps this close together each jump again. */
const KEEP_JUMPING = 600;

type Cue = 'play' | 'pause' | 'back' | 'forward';

/**
 * One player for audio and video with consistent custom controls: play/pause, scrub, time,
 * volume, speed and (video) fullscreen. Space/K toggles, ←/→ seek 5 s, M mutes, F fullscreen.
 * On video, a click plays or pauses and a double tap on the left or right third jumps 10 s.
 *
 * Parts, for styling: `media-player-media`, `media-player-controls`, `media-player-seek`,
 * `media-player-volume`, `media-player-cue` (the brief play/pause icon, or the shimmer of a jump).
 */
export function MediaPlayer({ src, type, poster, title, autoPlay = false, loop = false, muted: startMuted = false, expanded = false, onExpandedChange, className, onKeyDown, ref, ...rest }: MediaPlayerProps) {
  const kind = type ?? (AUDIO.test(src) ? 'audio' : 'video');
  const media = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const seekTouch = useSliderTouch(0.75);
  const volumeTouch = useSliderTouch(0.75);
  const volumeSlider = useRef<HTMLInputElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(startMuted);
  const [rate, setRate] = useState(1);
  const [cue, setCue] = useState<{ kind: Cue; id: number } | null>(null);
  const tap = useRef({ side: '', at: 0, jumping: false, timer: 0 });
  useEffect(() => () => clearTimeout(tap.current.timer), []);

  useEffect(() => {
    const m = media.current;
    if (!m) return;
    const sync = () => {
      setPlaying(!m.paused);
      setTime(m.currentTime);
      setDuration(m.duration);
      setVolume(m.volume);
      setMuted(m.muted);
    };
    sync();
    const events = ['play', 'pause', 'timeupdate', 'durationchange', 'loadedmetadata', 'volumechange', 'ended'];
    events.forEach((ev) => m.addEventListener(ev, sync));
    return () => events.forEach((ev) => m.removeEventListener(ev, sync));
  }, [src]);

  // A new id each time, so the same cue twice in a row plays twice.
  const show = (next: Cue) => setCue((last) => ({ kind: next, id: (last?.id ?? 0) + 1 }));
  const toggle = () => {
    const m = media.current;
    if (!m) return;
    // Refused (not allowed yet, or the file won't load): it stays paused, which the button shows.
    if (kind === 'video') show(m.paused ? 'play' : 'pause');
    if (m.paused) m.play().catch(() => {});
    else m.pause();
  };
  const seek = (t: number) => {
    if (media.current) media.current.currentTime = Math.max(0, Math.min(duration || 0, t));
  };
  const onPictureClick = (e: MouseEvent<HTMLVideoElement>) => {
    const m = media.current;
    if (!m) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const side = x < 1 / 3 ? 'back' : x > 2 / 3 ? 'forward' : '';
    const last = tap.current;
    const again = side !== '' && side === last.side && e.timeStamp - last.at < (last.jumping ? KEEP_JUMPING : DOUBLE_TAP);
    // A tap still waiting on the other side was a play/pause that this one replaces.
    clearTimeout(last.timer);
    tap.current = { side, at: e.timeStamp, jumping: again, timer: 0 };
    if (again) {
      // From the media itself: `time` is up to a quarter of a second behind.
      seek(m.currentTime + (side === 'back' ? -JUMP : JUMP));
      show(side as Cue);
    } else if (side) tap.current.timer = window.setTimeout(toggle, DOUBLE_TAP);
    else toggle();
  };
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen();
  };
  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <div
      role="group"
      aria-label={title}
      data-slot="media-player"
      {...rest}
      ref={mergeRefs(ref, root)}
      className={cx(styles.player, styles[kind], playing && styles.playing, className)}
      tabIndex={-1}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        // Ctrl+F is the browser's find, not fullscreen.
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
        const on = e.target as HTMLElement;
        // Space presses the button it is on, and the volume slider keeps its own arrows.
        if (on.tagName === 'BUTTON' && e.key === ' ') return;
        if (on === volumeSlider.current && e.key.startsWith('Arrow')) return;
        const k = e.key.toLowerCase();
        if (k === ' ' || k === 'k') toggle();
        else if (k === 'arrowright') seek(time + 5);
        else if (k === 'arrowleft') seek(time - 5);
        else if (k === 'm' && media.current) media.current.muted = !muted;
        else if (k === 'f' && kind === 'video') fullscreen();
        else return;
        e.preventDefault();
      }}
    >
      {kind === 'video' ? (
        <video ref={media} data-slot="media-player-media" className={styles.video} src={src} poster={poster} autoPlay={autoPlay} loop={loop} muted={startMuted} playsInline onClick={onPictureClick} />
      ) : (
        <audio ref={media} data-slot="media-player-media" src={src} autoPlay={autoPlay} loop={loop} muted={startMuted} />
      )}
      <div data-slot="media-player-controls" className={styles.controls}>
        <button type="button" className={styles.play} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          <Icon d={playing ? PAUSE : PLAY} />
        </button>
        {kind === 'audio' && title && <span className={styles.title}>{title}</span>}
        <span className={styles.time}>{clock(time)}</span>
        <input
          {...seekTouch}
          type="range"
          data-slot="media-player-seek"
          className={styles.scrub}
          min={0}
          max={duration || 0}
          step={0.1}
          value={time}
          aria-label="Seek"
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          style={{ '--ygg-media-pct': `${pct}%` } as typeof rest.style}
          onChange={(e) => seek(Number(e.target.value))}
        />
        <span className={styles.time}>{clock(duration)}</span>
        <button type="button" className={styles.icon} onClick={() => media.current && (media.current.muted = !muted)} aria-label={muted ? 'Unmute' : 'Mute'}>
          <Icon d={muted || volume === 0 ? MUTED : VOLUME} />
        </button>
        <input
          {...volumeTouch}
          type="range"
          ref={volumeSlider}
          data-slot="media-player-volume"
          className={styles.volume}
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          aria-label="Volume"
          style={{ '--ygg-media-pct': `${(muted ? 0 : volume) * 100}%` } as typeof rest.style}
          onChange={(e) => {
            const m = media.current;
            if (!m) return;
            m.volume = Number(e.target.value);
            m.muted = m.volume === 0;
          }}
        />
        <button
          type="button"
          className={styles.rate}
          aria-label={`Playback speed ${rate}x`}
          onClick={() => {
            const next = [1, 1.25, 1.5, 2, 0.75][([1, 1.25, 1.5, 2, 0.75].indexOf(rate) + 1) % 5];
            setRate(next);
            // The default too, or loading another file would put it back to 1.
            if (media.current) media.current.defaultPlaybackRate = media.current.playbackRate = next;
          }}
        >
          {rate}×
        </button>
        {kind === 'video' && onExpandedChange && (
          <button type="button" className={cx(styles.icon, styles.expand)} onClick={() => onExpandedChange(!expanded)} aria-label="Expand" aria-pressed={expanded}>
            <Icon d={expanded ? SHRINK : EXPAND} />
          </button>
        )}
        {kind === 'video' && (
          <button type="button" className={styles.icon} onClick={fullscreen} aria-label="Fullscreen">
            <Icon d={FULL} />
          </button>
        )}
      </div>
      {cue && (
        <div key={cue.id} data-slot="media-player-cue" data-cue={cue.kind} className={cx(styles.cue, styles[cue.kind])} aria-hidden="true" onAnimationEnd={() => setCue(null)}>
          {(cue.kind === 'play' || cue.kind === 'pause') && <Icon d={cue.kind === 'play' ? PLAY : PAUSE} />}
        </div>
      )}
    </div>
  );
}
