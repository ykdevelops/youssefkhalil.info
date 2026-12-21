import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FiHeadphones, FiPause, FiPlay, FiSquare } from 'react-icons/fi';
import styles from '../styles/ArticleAudio.module.css';

function narration(post) {
  const lines = [post.title, post.excerpt];
  for (const block of post.body) {
    if (block.type === 'subheading' && block.content === 'Selected sources') break;
    if (block.type === 'list') lines.push(...block.items);
    else if (block.type === 'flow') lines.push(block.items.join(', to '));
    else if (block.type === 'table') {
      for (const [name, ...cells] of block.rows) {
        lines.push([name, ...cells.map((cell, i) => block.headers[i + 1] + ': ' + cell)].join('. '));
      }
    } else if (['heading', 'subheading', 'paragraph'].includes(block.type)) {
      lines.push(Array.isArray(block.content) ? block.content.map(s => s.text).join('') : block.content);
    }
  }

  // Short utterances also provide restart points on devices without word events.
  const chunks = [];
  for (const line of lines.filter(Boolean)) {
    let rest = line.replace(/\s+/g, ' ').replace(/\bnpm\b/gi, 'N P M').trim();
    while (rest.length > 155) {
      const prefix = rest.slice(0, 155);
      const sentence = Math.max(...['. ', '? ', '! '].map(mark => prefix.lastIndexOf(mark)));
      const cut = sentence > 25 ? sentence + 1 : prefix.lastIndexOf(' ') + 1 || 155;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) chunks.push(rest);
  }
  return chunks;
}

function cancel(active) {
  if (!active.current) return;
  active.current = null;
  window.speechSynthesis.cancel();
}

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export default function ArticleAudio({ post }) {
  const audio = useRef(null);
  const [failed, setFailed] = useState(false);
  const [state, setState] = useState('idle');
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [error, setError] = useState('');
  const playing = state === 'playing';

  if (!post.narration || failed) return <BrowserVoice post={post} />;

  function stop() {
    audio.current.pause();
    audio.current.currentTime = 0;
    setPosition(0);
    setState('idle');
  }

  function toggle() {
    const player = audio.current;
    if (!player.paused) return player.pause();
    setError('');
    player.playbackRate = rate;
    player.play().catch(reason => {
      if (reason.name !== 'AbortError') setError('Playback could not start. Try again.');
    });
  }

  const Icon = playing ? FiPause : state === 'paused' ? FiPlay : FiHeadphones;
  return (
    <div role="group" aria-label="Article narration" className={styles.player}>
      <audio ref={audio} preload="none" src={post.narration}
        onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
        onTimeUpdate={e => setPosition(e.currentTarget.currentTime)}
        onPlay={() => setState('playing')}
        onPause={() => setState(current => current === 'playing' ? 'paused' : current)}
        onEnded={stop} onError={() => setFailed(true)} />
      <button type="button" onClick={toggle} className={styles.primary}
        aria-label={state === 'idle' ? post.audioLabel : undefined}>
        <Icon aria-hidden="true" size={18} />
        {playing ? 'Pause' : state === 'paused' ? 'Resume' : <span>Listen<span className={styles.detail}>{(post.audioLabel || 'Listen to this article').slice('Listen'.length)}</span></span>}
      </button>
      {state !== 'idle' && (
        <>
          <button type="button" onClick={stop} aria-label="Stop narration" title="Stop narration" className={styles.stop}>
            <FiSquare aria-hidden="true" size={16} />
          </button>
          <input type="range" aria-label="Narration position" className={styles.range}
            min={0} max={duration || 1} value={position} step={0.1}
            aria-valuetext={clock(position) + ' of ' + clock(duration)}
            onChange={event => {
              audio.current.currentTime = Number(event.target.value);
              setPosition(audio.current.currentTime);
            }} />
          <span className={styles.time}>{clock(position)} / {clock(duration)}</span>
        </>
      )}
      <div className={styles.rate}>
        <select aria-label="Narration speed" className={styles.speed} value={rate}
        onChange={event => {
          const speed = Number(event.target.value);
          setRate(speed);
          audio.current.defaultPlaybackRate = speed;
          audio.current.playbackRate = speed;
        }}>
        {[0.75, 1, 1.25, 1.5, 1.75, 2].map(speed => <option key={speed} value={speed}>{speed}×</option>)}
        </select>
      </div>
      {error && <span role="status" className={styles.note}>{error}</span>}
    </div>
  );
}

function BrowserVoice({ post }) {
  const chunks = useMemo(() => narration(post), [post]);
  const active = useRef(null);
  const offset = useRef(0);
  const [state, setState] = useState('idle');
  const [index, setIndex] = useState(0);
  const [rate, setRate] = useState(1);
  const [error, setError] = useState('');
  const playing = state === 'playing';

  useEffect(() => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) setState('unsupported');
    return () => cancel(active);
  }, []);

  function stop() {
    cancel(active);
    offset.current = 0;
    setIndex(0);
    setState('idle');
    setError('');
  }

  function speak(i, speed) {
    cancel(active);
    if (i >= chunks.length) return stop();
    const start = offset.current;
    const utterance = new window.SpeechSynthesisUtterance(chunks[i].slice(start));
    active.current = utterance;
    utterance.lang = 'en-US';
    utterance.rate = speed;
    utterance.onboundary = event => {
      if (active.current === utterance && event.name === 'word' && event.charIndex < utterance.text.length) {
        offset.current = start + event.charIndex;
      }
    };
    utterance.onend = () => {
      if (active.current !== utterance) return;
      active.current = null;
      offset.current = 0;
      speak(i + 1, speed);
    };
    utterance.onerror = () => {
      if (active.current !== utterance) return;
      active.current = null;
      setState('paused');
      setError('Could not start narration. Check your device’s English speech voices or try another browser.');
    };
    setIndex(i);
    setState('playing');
    setError('');
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      utterance.onerror();
    }
  }

  function toggle() {
    if (!playing) return speak(index, rate);
    cancel(active);
    setState('paused');
  }

  if (state === 'unsupported') return <p className={styles.note}>Audio narration is unavailable in this browser.</p>;
  const Icon = playing ? FiPause : state === 'paused' ? FiPlay : FiHeadphones;
  return (
    <div role="group" aria-label="Article narration" className={styles.player}>
      <button type="button" onClick={toggle} className={styles.primary}
        aria-label={state === 'idle' ? post.audioLabel : undefined}>
        <Icon aria-hidden="true" size={18} />
        {playing ? 'Pause' : state === 'paused' ? 'Resume' : <span>Listen<span className={styles.detail}>{(post.audioLabel || 'Listen to this article').slice('Listen'.length)}</span></span>}
      </button>
      {state !== 'idle' && (
        <>
          <button type="button" onClick={stop} aria-label="Stop narration" title="Stop narration" className={styles.stop}>
            <FiSquare aria-hidden="true" size={16} />
          </button>
          <input type="range" aria-label="Narration position" className={styles.range}
            min={0} max={chunks.length - 1} value={index}
            aria-valuetext={Math.round(index / (chunks.length - 1) * 100) + '%'}
            onChange={event => {
              const next = Number(event.target.value);
              offset.current = 0;
              setIndex(next);
              if (playing) speak(next, rate);
            }} />
        </>
      )}
      <div className={styles.rate}>
        <select aria-label="Narration speed" className={styles.speed} value={rate}
        onChange={event => {
          const speed = Number(event.target.value);
          setRate(speed);
          if (playing) speak(index, speed);
        }}>
        {[0.75, 1, 1.25, 1.5, 1.75, 2].map(speed => <option key={speed} value={speed}>{speed}×</option>)}
        </select>
      </div>
      {error && <span role="status" className={styles.note}>{error}</span>}
    </div>
  );
}
