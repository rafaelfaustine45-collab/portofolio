import { useCallback, useEffect, useRef, useState } from 'react';
import { MUSIC_MOODS, WEATHER_CITIES } from '../data/portfolioData';
import {
  playMcSound,
  startMinecraftBgm,
  stopMinecraftBgm,
  unlockAudio,
} from '../utils/mcAudio';
import { WeatherIcon } from './Icons';

const SYNTH_TRACK = {
  id: 'mc-calm-synth',
  title: 'Sweden / Calm Piano (Built-in)',
  artist: 'Minecraft Note Block · Web Audio',
  artwork: '',
  previewUrl: '',
};

function describeWeatherCode(code) {
  if (code === 0) return 'Cerah';
  if (code === 1 || code === 2) return 'Cerah Berawan';
  if (code === 3) return 'Berawan';
  if (code === 45 || code === 48) return 'Berkabut';
  if (code >= 51 && code <= 57) return 'Gerimis';
  if (code >= 61 && code <= 67) return 'Hujan';
  if (code >= 71 && code <= 77) return 'Salju';
  if (code >= 80 && code <= 82) return 'Hujan Ringan';
  if (code >= 95) return 'Badai Petir';
  return 'Berawan';
}

function formatClockParts(date) {
  try {
    const time = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
      .format(date)
      .replace(/\./g, ':');

    const dayDate = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);

    return { time, dayDate };
  } catch {
    return {
      time: date.toTimeString().slice(0, 8),
      dayDate: date.toDateString(),
    };
  }
}

function formatSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function LiveBar({
  sfxEnabled = true,
  onEnsureSoundOn,
  onUnlock,
  musicCtrlRef,
  onPlayingChange,
}) {
  /* ---- 1. LIVE CLOCK ---- */
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const { time: clockTime, dayDate: clockDate } = formatClockParts(now);

  /* ---- 2. LIVE WEATHER API (Open-Meteo) ---- */
  const [cityIndex, setCityIndex] = useState(0);
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);

  const selectedCity = WEATHER_CITIES[cityIndex];

  const fetchWeather = useCallback(async (city) => {
    const reqId = ++weatherReqRef.current;
    setWeatherLoading(true);
    setWeatherError(false);
    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
        `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FJakarta`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      if (reqId !== weatherReqRef.current) return;
      const cur = data?.current;
      if (!cur) throw new Error('Empty weather payload');
      setWeather({
        temp: Math.round(cur.temperature_2m),
        humidity: cur.relative_humidity_2m,
        wind: Math.round(cur.wind_speed_10m),
        code: cur.weather_code,
        condition: describeWeatherCode(cur.weather_code),
      });
    } catch {
      if (reqId !== weatherReqRef.current) return;
      setWeatherError(true);
    } finally {
      if (reqId === weatherReqRef.current) {
        setWeatherLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchWeather(selectedCity);
  }, [selectedCity, fetchWeather]);

  /* ---- 3. LIVE MUSIC PLAYER (iTunes Search API + Web Audio Ambient Fallback) ---- */
  const [moodIdx, setMoodIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [tracks, setTracks] = useState([]);
  const [trackIdx, setTrackIdx] = useState(0);
  const [musicLoading, setMusicLoading] = useState(true);
  const [musicOfflineMode, setMusicOfflineMode] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);

  const audioRef = useRef(null);
  const autoPlayNextRef = useRef(false);
  const manualPausedRef = useRef(false);
  const weatherReqRef = useRef(0);
  const musicReqRef = useRef(0);
  const playFnRef = useRef(null);
  const pauseFnRef = useRef(null);
  const unlockPlayFnRef = useRef(null);

  const activeMood = MUSIC_MOODS[moodIdx];

  const fetchTracks = useCallback(async (queryText, autoStartAfterLoad = false) => {
    const reqId = ++musicReqRef.current;
    setIsPlaying(false);
    setCurrentTime(0);
    autoPlayNextRef.current = false;
    stopMinecraftBgm();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    if (queryText === '__mc_calm_synth__') {
      setMusicOfflineMode(true);
      setTracks([SYNTH_TRACK]);
      setTrackIdx(0);
      setMusicLoading(false);
      if (autoStartAfterLoad) {
        startMinecraftBgm();
        setIsPlaying(true);
      }
      return;
    }

    autoPlayNextRef.current = autoStartAfterLoad;
    setMusicLoading(true);
    setMusicOfflineMode(false);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    try {
      const url =
        `https://itunes.apple.com/search?term=${encodeURIComponent(queryText)}` +
        `&media=music&entity=song&limit=8`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error('Music API error');
      const data = await res.json();
      if (reqId !== musicReqRef.current) return;

      const playable = (data?.results || [])
        .filter((item) => item.previewUrl)
        .map((item) => ({
          id: item.trackId,
          title: item.trackName,
          artist: item.artistName,
          artwork: item.artworkUrl100,
          previewUrl: item.previewUrl,
        }));

      if (playable.length === 0) throw new Error('No playable tracks');
      setTracks(playable);
      setTrackIdx(0);
    } catch {
      if (reqId !== musicReqRef.current) return;
      setMusicOfflineMode(true);
      setTracks([SYNTH_TRACK]);
      setTrackIdx(0);
      if (autoStartAfterLoad) {
        startMinecraftBgm();
        setIsPlaying(true);
      }
    } finally {
      clearTimeout(timeoutId);
      if (reqId === musicReqRef.current) {
        setMusicLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchTracks(activeMood.query);
  }, [activeMood.query, fetchTracks]);

  useEffect(() => {
    onPlayingChange?.(isPlaying);
  }, [isPlaying, onPlayingChange]);

  useEffect(() => {
    if (!musicCtrlRef) return;
    musicCtrlRef.current = {
      play: () => playFnRef.current?.(),
      pause: () => pauseFnRef.current?.(false),
      unlockPlay: () => unlockPlayFnRef.current?.(),
    };
  }, [musicCtrlRef]);

  useEffect(() => {
    if (!sfxEnabled) {
      pauseFnRef.current?.(false);
    }
  }, [sfxEnabled]);

  useEffect(() => {
    return () => {
      stopMinecraftBgm();
    };
  }, []);

  const currentTrack = tracks[trackIdx] || null;

  function fallbackToSynthPlay() {
    musicReqRef.current += 1;
    setShowSearch(false);
    setMusicLoading(false);
    setMusicOfflineMode(true);
    setTracks([SYNTH_TRACK]);
    setTrackIdx(0);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    startMinecraftBgm();
    setIsPlaying(true);
    onUnlock?.('music', 'Music Disc: C418!', '💿');
  }

  function pauseMusic(isManual = false) {
    if (isManual) manualPausedRef.current = true;
    autoPlayNextRef.current = false;
    stopMinecraftBgm();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }

  function startPlay() {
    manualPausedRef.current = false;
    onEnsureSoundOn?.();
    unlockAudio();

    if (musicLoading || !currentTrack) {
      fallbackToSynthPlay();
      return;
    }

    if (musicOfflineMode || !currentTrack.previewUrl) {
      if (audioRef.current) audioRef.current.pause();
      startMinecraftBgm();
      setIsPlaying(true);
      onUnlock?.('music', 'Music Disc: C418!', '💿');
      return;
    }

    const audio = audioRef.current;
    if (!audio) {
      fallbackToSynthPlay();
      return;
    }

    stopMinecraftBgm();
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        onUnlock?.('music', 'Music Disc: C418!', '💿');
      })
      .catch(() => {
        fallbackToSynthPlay();
      });
  }

  function unlockPlay() {
    if (isPlaying || manualPausedRef.current) return;
    startPlay();
  }

  function togglePlay() {
    playMcSound('click', true);
    if (isPlaying) {
      pauseMusic(true);
    } else {
      startPlay();
    }
  }

  playFnRef.current = startPlay;
  pauseFnRef.current = pauseMusic;
  unlockPlayFnRef.current = unlockPlay;

  function changeTrack(delta) {
    if (tracks.length <= 1) return;
    playMcSound('click', sfxEnabled);
    const nextIdx = (trackIdx + delta + tracks.length) % tracks.length;
    autoPlayNextRef.current = isPlaying;
    setTrackIdx(nextIdx);
    setCurrentTime(0);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    fetchTracks(q);
    setShowSearch(false);
  }

  function handleSeek(e) {
    if (musicOfflineMode || !audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const nextTime = ratio * duration;
    audioRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  const progressPct =
    duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

  return (
    <section className="live-bar-section" aria-label="Jam, Cuaca & Pemutar Musik">
      <div className="container">
        <div className="live-bar-grid">
          {/* 1. LIVE CLOCK */}
          <div className="live-panel live-clock-panel">
            <div className="live-panel-top">
              <span className="live-panel-label">
                <span className="live-dot" aria-hidden="true"></span>
                <span>01 · Local Clock</span>
              </span>
              <span className="live-badge">WIB · UTC+7</span>
            </div>

            <div className="live-clock-time" aria-live="off">
              {clockTime}
            </div>
            <div className="live-panel-meta">
              {clockDate} · Karanganyar
            </div>
          </div>

          {/* 2. LIVE WEATHER API */}
          <div className="live-panel live-weather-panel">
            <div className="live-panel-top">
              <span className="live-panel-label">02 · Weather API</span>
              <div className="live-weather-controls">
                <select
                  className="live-city-select"
                  aria-label="Pilih kota cuaca"
                  value={cityIndex}
                  onChange={(e) => setCityIndex(Number(e.target.value))}
                >
                  {WEATHER_CITIES.map((city, idx) => (
                    <option key={city.id} value={idx}>
                      {city.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="live-icon-btn"
                  aria-label="Muat ulang cuaca"
                  title="Muat ulang cuaca"
                  onClick={() => fetchWeather(selectedCity)}
                >
                  ↻
                </button>
              </div>
            </div>

            {weatherLoading ? (
              <div className="live-weather-main">
                <span className="live-weather-temp">--°C</span>
                <span className="live-weather-cond">Memuat cuaca...</span>
              </div>
            ) : weatherError || !weather ? (
              <div className="live-weather-main">
                <span className="live-weather-cond">
                  Cuaca belum tersedia
                </span>
              </div>
            ) : (
              <div className="live-weather-main">
                <span className="live-weather-icon">
                  <WeatherIcon code={weather.code} />
                </span>
                <span className="live-weather-temp">{weather.temp}°C</span>
                <span className="live-weather-cond">{weather.condition}</span>
              </div>
            )}

            <div className="live-panel-meta">
              {weather && !weatherError
                ? `Kelembaban ${weather.humidity}% · Angin ${weather.wind} km/j · Open-Meteo`
                : 'Open-Meteo Real-Time Forecast'}
            </div>
          </div>

          {/* 3. MUSIC PLAYER / MINECRAFT JUKEBOX */}
          <div className="live-panel live-music-panel">
            <div className="live-panel-top">
              <span className="live-panel-label">03 · Minecraft Jukebox</span>
              <div className="live-mood-row">
                {MUSIC_MOODS.map((mood, idx) => (
                  <button
                    key={mood.id}
                    type="button"
                    className={`live-mood-btn${
                      moodIdx === idx && !showSearch ? ' active' : ''
                    }`}
                    onClick={() => {
                      playMcSound('click', sfxEnabled);
                      setShowSearch(false);
                      if (idx === moodIdx) {
                        fetchTracks(mood.query);
                      } else {
                        setMoodIdx(idx);
                      }
                    }}
                  >
                    {mood.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`live-mood-btn${showSearch ? ' active' : ''}`}
                  aria-label="Cari lagu"
                  title="Cari lagu via iTunes API"
                  onClick={() => {
                    playMcSound('click', sfxEnabled);
                    setShowSearch((prev) => !prev);
                  }}
                >
                  Cari
                </button>
              </div>
            </div>

            {showSearch ? (
              <form className="live-music-search" onSubmit={handleSearchSubmit}>
                <input
                  type="search"
                  className="live-search-input"
                  placeholder="Ketik judul lagu atau artis..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Cari lagu"
                />
                <button type="submit" className="live-search-submit">
                  Putar
                </button>
              </form>
            ) : (
              <div className="live-music-body">
                {currentTrack?.artwork ? (
                  <img
                    src={currentTrack.artwork}
                    alt={currentTrack.title}
                    className={`live-album-art${isPlaying ? ' is-playing' : ''}`}
                  />
                ) : (
                  <div
                    className={`live-album-placeholder${isPlaying ? ' is-playing' : ''}`}
                    aria-hidden="true"
                  >
                    💿
                  </div>
                )}

                <div className="live-track-info">
                  <div className="live-track-title">
                    {musicLoading
                      ? 'Memuat playlist...'
                      : currentTrack?.title || 'Tidak ada lagu'}
                  </div>
                  <div className="live-track-artist">
                    {musicLoading
                      ? 'iTunes Music API'
                      : currentTrack?.artist || '—'}
                  </div>
                </div>

                <div className="live-player-controls">
                  <button
                    type="button"
                    className="live-ctrl-btn"
                    aria-label="Lagu sebelumnya"
                    onClick={() => changeTrack(-1)}
                    disabled={tracks.length <= 1}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className={`live-ctrl-btn primary${
                      isPlaying ? ' playing' : ''
                    }`}
                    aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
                    onClick={togglePlay}
                    disabled={musicLoading || !currentTrack}
                  >
                    {isPlaying ? '❚❚' : '▶'}
                  </button>
                  <button
                    type="button"
                    className="live-ctrl-btn"
                    aria-label="Lagu berikutnya"
                    onClick={() => changeTrack(1)}
                    disabled={tracks.length <= 1}
                  >
                    ›
                  </button>
                </div>
              </div>
            )}

            <div className="live-music-footer">
              <div
                className="live-progress-track"
                role="slider"
                aria-label="Progres lagu"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                tabIndex={0}
                onClick={handleSeek}
                onKeyDown={(e) => {
                  if (musicOfflineMode || !audioRef.current) return;
                  if (e.key === 'ArrowRight') {
                    const next = Math.min(duration, currentTime + 5);
                    audioRef.current.currentTime = next;
                    setCurrentTime(next);
                  } else if (e.key === 'ArrowLeft') {
                    const next = Math.max(0, currentTime - 5);
                    audioRef.current.currentTime = next;
                    setCurrentTime(next);
                  }
                }}
              >
                <div
                  className="live-progress-fill"
                  style={{
                    width: musicOfflineMode && isPlaying ? '100%' : `${progressPct}%`,
                  }}
                />
              </div>
              <span className="live-time-readout">
                {musicOfflineMode
                  ? isPlaying
                    ? '♪ Note Block Live'
                    : 'Calm Synth Ready'
                  : `${formatSeconds(currentTime)} / ${formatSeconds(duration)} · iTunes API`}
              </span>
            </div>

            {currentTrack?.previewUrl && (
              <audio
                ref={audioRef}
                src={currentTrack.previewUrl}
                preload="metadata"
                onCanPlay={(e) => {
                  if (autoPlayNextRef.current) {
                    autoPlayNextRef.current = false;
                    e.currentTarget
                      .play()
                      .then(() => setIsPlaying(true))
                      .catch(() => fallbackToSynthPlay());
                  }
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) =>
                  setDuration(e.currentTarget.duration || 30)
                }
                onEnded={() => {
                  if (tracks.length > 1) {
                    autoPlayNextRef.current = true;
                    setTrackIdx((prev) => (prev + 1) % tracks.length);
                    setCurrentTime(0);
                  } else {
                    fallbackToSynthPlay();
                  }
                }}
                onError={() => {
                  if (isPlaying || autoPlayNextRef.current) {
                    fallbackToSynthPlay();
                  } else {
                    setMusicOfflineMode(true);
                    setIsPlaying(false);
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
