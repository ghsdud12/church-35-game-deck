import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export interface LeaderboardEntry {
  id: string;
  cell: string;
  name: string;
  score: number;
  lastDelta: number;
  rank: number;
}

export interface RoundWinnerEntry {
  id: string;
  cell: string;
  name: string;
  choice: string;
  elapsedSec: number;
  rank: number;
}

export interface ClosedResult {
  closedAt: number;
  counts: Record<string, number>;
  totalResponses: number;
  winningChoices: string[];
  isTie: boolean;
  roundWinnerCount: number;
  roundTop10: RoundWinnerEntry[];
  leaderboardTop10: LeaderboardEntry[];
}

export interface HostSnapshot {
  publicUrl: string;
  playerCount: number;
  activeQuestionId: string | null;
  activePhase: 'idle' | 'open' | 'closed';
  activeResponseCount: number;
  responseCounts: Record<string, number>;
  closedResults: Record<string, ClosedResult>;
  overallLeaderboardTop10: LeaderboardEntry[];
  closedCount: number;
}

export interface PlayerSnapshot {
  registered: boolean;
  player: { id: string; cell: string; name: string } | null;
  activeQuestionId: string | null;
  activeKind: 'balance' | 'quiz' | null;
  activeOrder: number | null;
  activePartNumber: number | null;
  activeTotalInPart: number | null;
  activePhase: 'idle' | 'open' | 'closed';
  myChoice: string | null;
}

const EMPTY_HOST: HostSnapshot = {
  publicUrl: '',
  playerCount: 0,
  activeQuestionId: null,
  activePhase: 'idle',
  activeResponseCount: 0,
  responseCounts: {},
  closedResults: {},
  overallLeaderboardTop10: [],
  closedCount: 0,
};

interface HostContextValue {
  state: HostSnapshot;
  connected: boolean;
  activateQuestion: (questionId: string | null) => Promise<void>;
  closeQuestion: (questionId: string) => Promise<void>;
  reopenQuestion: (questionId: string) => Promise<void>;
  resetGame: (keepPlayers?: boolean) => Promise<void>;
  setPublicUrl: (publicUrl: string) => Promise<void>;
}

const HostGameCtx = createContext<HostContextValue>({
  state: EMPTY_HOST,
  connected: false,
  activateQuestion: async () => {},
  closeQuestion: async () => {},
  reopenQuestion: async () => {},
  resetGame: async () => {},
  setPublicUrl: async () => {},
});

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`);
  }
  return data as T;
}

export function HostGameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<HostSnapshot>(EMPTY_HOST);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/events?role=host');
      es.addEventListener('open', () => setConnected(true));
      es.addEventListener('error', () => setConnected(false));
      es.addEventListener('state', (ev) => {
        try {
          const parsed = JSON.parse((ev as MessageEvent).data) as HostSnapshot;
          setState(parsed);
          setConnected(true);
        } catch {
          /* ignore */
        }
      });
    } catch {
      setConnected(false);
    }
    return () => {
      es?.close();
    };
  }, []);

  const activateQuestion = useCallback(async (questionId: string | null) => {
    try {
      const next = await postJson<HostSnapshot>('/api/host/activate', {
        questionId,
      });
      setState(next);
    } catch {
      /* offline static fallback */
    }
  }, []);

  const closeQuestion = useCallback(async (questionId: string) => {
    const next = await postJson<HostSnapshot>('/api/host/close', {
      questionId,
    });
    setState(next);
  }, []);

  const reopenQuestion = useCallback(async (questionId: string) => {
    const next = await postJson<HostSnapshot>('/api/host/reopen', {
      questionId,
    });
    setState(next);
  }, []);

  const resetGame = useCallback(async (keepPlayers = false) => {
    const next = await postJson<HostSnapshot>('/api/host/reset', {
      keepPlayers,
    });
    setState(next);
  }, []);

  const setPublicUrl = useCallback(async (publicUrl: string) => {
    await postJson('/api/host/public-url', { publicUrl });
  }, []);

  const value = useMemo(
    () => ({
      state,
      connected,
      activateQuestion,
      closeQuestion,
      reopenQuestion,
      resetGame,
      setPublicUrl,
    }),
    [
      state,
      connected,
      activateQuestion,
      closeQuestion,
      reopenQuestion,
      resetGame,
      setPublicUrl,
    ]
  );

  return createElement(HostGameCtx.Provider, { value }, children);
}

export const useHostGame = () => useContext(HostGameCtx);

const PLAYER_STORAGE_KEY = 'cell-game-deck:player-v1';

interface SavedPlayer {
  playerId: string;
  cell: string;
  name: string;
}

export function usePlayerGame() {
  const [saved, setSaved] = useState<SavedPlayer | null>(() => {
    try {
      const raw = localStorage.getItem(PLAYER_STORAGE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (p?.playerId && p?.cell && p?.name) return p as SavedPlayer;
    } catch {
      /* ignore */
    }
    return null;
  });

  const [snapshot, setSnapshot] = useState<PlayerSnapshot>({
    registered: false,
    player: null,
    activeQuestionId: null,
    activeKind: null,
    activeOrder: null,
    activePartNumber: null,
    activeTotalInPart: null,
    activePhase: 'idle',
    myChoice: null,
  });
  const [connected, setConnected] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!saved?.playerId) return;
    const url = `/api/events?role=player&playerId=${encodeURIComponent(
      saved.playerId
    )}`;
    const es = new EventSource(url);
    es.addEventListener('open', () => {
      setConnected(true);
      setError(null);
    });
    es.addEventListener('error', () => setConnected(false));
    es.addEventListener('state', (ev) => {
      try {
        const next = JSON.parse((ev as MessageEvent).data) as PlayerSnapshot;
        setSnapshot(next);
        setConnected(true);
        // If server was reset, clear stale local registration so player can re-join cleanly
        if (!next.registered) {
          localStorage.removeItem(PLAYER_STORAGE_KEY);
          setSaved(null);
        }
      } catch {
        /* ignore */
      }
    });
    return () => es.close();
  }, [saved?.playerId]);

  const join = useCallback(async (cell: string, name: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await postJson<{
        playerId: string;
        cell: string;
        name: string;
      }>('/api/join', { cell, name });
      const next: SavedPlayer = {
        playerId: res.playerId,
        cell: res.cell,
        name: res.name,
      };
      localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(next));
      setSaved(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : '입장에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  }, []);

  const submitAnswer = useCallback(
    async (choice: string) => {
      if (!saved?.playerId || !snapshot.activeQuestionId) return;
      setError(null);
      setSubmitting(true);
      try {
        await postJson('/api/answer', {
          playerId: saved.playerId,
          questionId: snapshot.activeQuestionId,
          choice,
        });
        setSnapshot((prev) => ({ ...prev, myChoice: choice }));
      } catch (err) {
        setError(err instanceof Error ? err.message : '제출에 실패했습니다.');
      } finally {
        setSubmitting(false);
      }
    },
    [saved?.playerId, snapshot.activeQuestionId]
  );

  const leave = useCallback(() => {
    localStorage.removeItem(PLAYER_STORAGE_KEY);
    setSaved(null);
    setError(null);
  }, []);

  return {
    saved,
    snapshot,
    connected,
    submitting,
    error,
    join,
    submitAnswer,
    leave,
  };
}
