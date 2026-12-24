import React, { useState } from 'react';
import {
  Check,
  Download,
  Edit3,
  FileAudio,
  Mic,
  Music,
  Pause,
  Play,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { formatTakeTimer, useGlobalRecorder } from '../services/globalRecorder';

interface SavedTakesModalProps {
  onBeforeStartRecording?: () => void;
}

export const SavedTakesModal: React.FC<SavedTakesModalProps> = ({ onBeforeStartRecording }) => {
  const {
    isTakesDrawerOpen,
    setIsTakesDrawerOpen,
    savedTakes,
    autoSaveToDevice,
    setAutoSaveToDevice,
    exportNotice,
    isRecording,
    elapsedSec,
    activeTakeId,
    isPlayingTake,
    playbackTimeSec,
    playbackDurationSec,
    startRecording,
    stopRecording,
    togglePlayTake,
    renameTake,
    deleteTake,
    downloadTake,
  } = useGlobalRecorder();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  if (!isTakesDrawerOpen) return null;

  const beginEdit = (id: string, currentTitle: string) => {
    setEditingId(id);
    setEditValue(currentTitle);
  };

  const commitEdit = (id: string) => {
    if (editValue.trim()) {
      renameTake(id, editValue.trim());
    }
    setEditingId(null);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-fadeIn"
      onClick={() => setIsTakesDrawerOpen(false)}
    >
      <div
        className="w-full max-w-xl max-h-[85vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#f15a24]/15 border border-[#f15a24]/30 flex items-center justify-center text-[#f15a24]">
              <FileAudio className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>SAVED RECORDINGS</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#f15a24]/15 text-[#f15a24] border border-[#f15a24]/30 font-bold">
                  {savedTakes.length}
                </span>
              </h2>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Offline vocal &amp; song takes stored safely on your device
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (isRecording) {
                  stopRecording();
                } else {
                  startRecording({ sourceTab: 'recordings', onBeforeStart: onBeforeStartRecording });
                }
              }}
              style={{ color: '#ffffff' }}
              className={`px-3 py-1.5 rounded-xl font-mono font-black text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm ${
                isRecording
                  ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                  : 'bg-[#f15a24] hover:bg-[#d94816] text-white'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-white" />
                  <span>{formatTakeTimer(elapsedSec)}</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">NEW REC</span>
                </>
              )}
            </button>

            <button
              onClick={() => setIsTakesDrawerOpen(false)}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Close Saved Recordings"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auto-Save to Phone Toggle Bar */}
        <div className="mt-2.5 flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
              Auto-save to phone storage
            </div>
            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
              {autoSaveToDevice
                ? 'Saves a copy to Documents / Downloads when you stop'
                : 'Keeps recordings inside the app only'}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoSaveToDevice}
            onClick={() => setAutoSaveToDevice(!autoSaveToDevice)}
            className={`relative w-10 h-5.5 rounded-full transition cursor-pointer shrink-0 ${
              autoSaveToDevice ? 'bg-[#f15a24]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
            title="Toggle auto-save to phone storage"
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                autoSaveToDevice ? 'translate-x-4.5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {exportNotice && (
          <div className="mt-2 px-3 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono font-semibold flex items-center gap-1.5 shrink-0">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{exportNotice}</span>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto mt-3 pr-1 space-y-2.5">
          {savedTakes.length === 0 ? (
            <div className="py-12 px-4 text-center flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
              <Mic className="w-9 h-9 mb-2 text-[#f15a24]/60" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                No vocal recordings saved yet
              </p>
              <p className="text-xs mt-1 max-w-sm leading-relaxed">
                Tap the <strong className="text-[#f15a24]">REC</strong> button in the top bar or inside any open song sheet while auto-scrolling to capture your singing.
              </p>
            </div>
          ) : (
            savedTakes.map((take) => {
              const isCurrent = activeTakeId === take.id;
              const isPlaying = isCurrent && isPlayingTake;
              const totalDur = isCurrent && playbackDurationSec > 0 ? playbackDurationSec : take.durationSec || 1;
              const progressPct = isCurrent ? Math.min(100, (playbackTimeSec / totalDur) * 100) : 0;

              return (
                <div
                  key={take.id}
                  className={`p-3 rounded-2xl border transition flex flex-col gap-2 ${
                    isCurrent
                      ? 'bg-[#f15a24]/10 border-[#f15a24]/40'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    {/* Play / Pause Button */}
                    <button
                      onClick={() => togglePlayTake(take)}
                      style={{ color: '#ffffff' }}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition cursor-pointer shadow-xs ${
                        isPlaying
                          ? 'bg-[#f15a24] text-white'
                          : 'bg-slate-800 dark:bg-slate-800 hover:bg-[#f15a24] text-white'
                      }`}
                      title={isPlaying ? 'Pause Take' : 'Play Take'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                    </button>

                    {/* Title & Meta */}
                    <div className="flex-1 min-w-0">
                      {editingId === take.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitEdit(take.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            autoFocus
                            className="w-full px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-[#f15a24] text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                          />
                          <button
                            onClick={() => commitEdit(take.id)}
                            className="p-1 rounded-lg bg-[#f15a24] text-white cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                            {take.title}
                          </span>
                          <button
                            onClick={() => beginEdit(take.id, take.title)}
                            className="p-0.5 text-slate-400 hover:text-[#f15a24] cursor-pointer shrink-0"
                            title="Rename take"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                        <span className="font-bold text-[#f15a24]">
                          {isCurrent
                            ? `${formatTakeTimer(playbackTimeSec)} / ${formatTakeTimer(totalDur)}`
                            : formatTakeTimer(take.durationSec)}
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(take.createdAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {take.songTitle && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold">
                            <Music className="w-2.5 h-2.5" />
                            <span>{take.songTitle}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => downloadTake(take)}
                        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#f15a24] hover:border-[#f15a24]/50 transition cursor-pointer"
                        title="Download Audio File"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteTake(take.id)}
                        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500 hover:border-rose-500/40 transition cursor-pointer"
                        title="Delete Recording"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Playback progress bar when active */}
                  {isCurrent && (
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#f15a24] transition-all duration-150"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
