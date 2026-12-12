#!/usr/bin/env node
/**
 * 35교구 게임 한마당 — 실시간 참여 게임 서버 + 정적 dist/ 서빙
 * - 외부 npm 의존성 0개 (Node.js 내장 모듈만 사용)
 * - SSE(Server-Sent Events) 기반 실시간 동기화 (LTE/5G 자동 재연결 최적화)
 * - 참가자 스트림에는 순위표/타인 점수를 절대 내려주지 않음 (호스트 화면 전용 공개)
 */

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// CLI args
const args = process.argv.slice(2);
function getArg(name, fallback) {
  const idx = args.indexOf(name);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  return fallback;
}

const HOST = getArg('--host', '0.0.0.0');
const PORT = Number(getArg('--port', process.env.PORT || '8799'));
const ROOT_DIR = path.resolve(__dirname, getArg('--root', 'dist'));
const GUIDE_DIR = path.resolve(__dirname, 'guide');
const STATE_FILE = path.resolve(
  __dirname,
  getArg('--state', 'data/session-state.json')
);

// Authoritative question metadata (matches src/data/gameData.ts)
const QUESTIONS = [
  { id: 'b1', kind: 'balance', order: 1, partNumber: 1, totalInPart: 7 },
  { id: 'b2', kind: 'balance', order: 2, partNumber: 2, totalInPart: 7 },
  { id: 'b3', kind: 'balance', order: 3, partNumber: 3, totalInPart: 7 },
  { id: 'b4', kind: 'balance', order: 4, partNumber: 4, totalInPart: 7 },
  { id: 'b5', kind: 'balance', order: 5, partNumber: 5, totalInPart: 7 },
  { id: 'b6', kind: 'balance', order: 6, partNumber: 6, totalInPart: 7 },
  { id: 'b7', kind: 'balance', order: 7, partNumber: 7, totalInPart: 7 },
  { id: 'q1', kind: 'quiz', order: 8, partNumber: 1, totalInPart: 7, correctOption: '2' },
  { id: 'q2', kind: 'quiz', order: 9, partNumber: 2, totalInPart: 7, correctOption: '3' },
  { id: 'q3', kind: 'quiz', order: 10, partNumber: 3, totalInPart: 7, correctOption: '3' },
  { id: 'q4', kind: 'quiz', order: 11, partNumber: 4, totalInPart: 7, correctOption: '2' },
  { id: 'q5', kind: 'quiz', order: 12, partNumber: 5, totalInPart: 7, correctOption: '2' },
  { id: 'q6', kind: 'quiz', order: 13, partNumber: 6, totalInPart: 7, correctOption: '1' },
  { id: 'q7', kind: 'quiz', order: 14, partNumber: 7, totalInPart: 7, correctOption: '3' },
];
const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

// In-memory state
let state = {
  publicUrl: process.env.PUBLIC_URL || '',
  activeQuestionId: null, // 'b1'..'q7' | null
  questionOpenedAt: {}, // questionId -> timestamp ms
  players: {}, // playerId -> { id, cell, name, joinedAt }
  answers: {}, // questionId -> { [playerId]: { choice, answeredAt } }
  closedQuestions: {}, // questionId -> { closedAt, counts, totalResponses, winningChoices, isTie, roundWinnerCount, roundTop10 }
};

function loadStateSync() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state = {
          publicUrl: process.env.PUBLIC_URL || parsed.publicUrl || '',
          activeQuestionId: parsed.activeQuestionId || null,
          questionOpenedAt: parsed.questionOpenedAt || {},
          players: parsed.players || {},
          answers: parsed.answers || {},
          closedQuestions: parsed.closedQuestions || {},
        };
      }
    }
  } catch (err) {
    console.warn('[state] Could not load saved state:', err.message);
  }
}

let saveTimer = null;
function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    try {
      await fsp.mkdir(path.dirname(STATE_FILE), { recursive: true });
      const tmp = STATE_FILE + '.tmp';
      await fsp.writeFile(tmp, JSON.stringify(state, null, 2), 'utf8');
      await fsp.rename(tmp, STATE_FILE);
    } catch (err) {
      console.warn('[state] Save failed:', err.message);
    }
  }, 150);
}

loadStateSync();

function getAnswerChoice(raw) {
  if (!raw) return null;
  return typeof raw === 'string' ? raw : raw.choice || null;
}

function getAnswerTime(raw) {
  if (!raw || typeof raw === 'string') return Number.MAX_SAFE_INTEGER;
  return typeof raw.answeredAt === 'number' ? raw.answeredAt : Number.MAX_SAFE_INTEGER;
}

function computeQuestionResult(qId) {
  const q = QUESTION_MAP.get(qId);
  if (!q) return null;
  const qAnswers = state.answers[qId] || {};
  const counts =
    q.kind === 'balance'
      ? { A: 0, B: 0 }
      : { '1': 0, '2': 0, '3': 0, '4': 0 };

  let totalResponses = 0;
  for (const raw of Object.values(qAnswers)) {
    const choice = getAnswerChoice(raw);
    if (choice && choice in counts) {
      counts[choice] += 1;
      totalResponses += 1;
    }
  }

  let winningChoices = [];
  let isTie = false;

  if (q.kind === 'balance') {
    if (totalResponses > 0) {
      if (counts.A === counts.B) {
        // 50:50 동률 시 모두 +1점
        winningChoices = ['A', 'B'];
        isTie = true;
      } else if (counts.A < counts.B) {
        winningChoices = ['A'];
      } else {
        winningChoices = ['B'];
      }
    }
  } else {
    winningChoices = [q.correctOption];
  }

  // 이번 문제 득점자 1~10위 (빠른 제출순)
  const openedAt = state.questionOpenedAt[qId] || Date.now();
  const winners = [];
  for (const [playerId, raw] of Object.entries(qAnswers)) {
    const choice = getAnswerChoice(raw);
    if (!choice || !winningChoices.includes(choice)) continue;
    const player = state.players[playerId];
    if (!player) continue;
    const answeredAt = getAnswerTime(raw);
    const elapsedSec = Math.max(0.1, Math.round(((answeredAt - openedAt) / 1000) * 10) / 10);
    winners.push({
      id: player.id,
      cell: player.cell,
      name: player.name,
      choice,
      answeredAt,
      elapsedSec,
    });
  }
  winners.sort((a, b) => {
    if (a.answeredAt !== b.answeredAt) return a.answeredAt - b.answeredAt;
    return a.name.localeCompare(b.name, 'ko');
  });

  const roundTop10 = winners.slice(0, 10).map((w, idx) => ({
    id: w.id,
    cell: w.cell,
    name: w.name,
    choice: w.choice,
    elapsedSec: w.elapsedSec,
    rank: idx + 1,
  }));

  return {
    closedAt: Date.now(),
    counts,
    totalResponses,
    winningChoices,
    isTie,
    roundWinnerCount: winners.length,
    roundTop10,
  };
}

/**
 * Compute cumulative TOP 10 leaderboard with competition ranking (공동 순위: 1, 1, 3...)
 * considering all closed questions with order <= upToOrder.
 */
function computeLeaderboard(upToOrder) {
  const players = Object.values(state.players);
  if (players.length === 0) return [];

  const relevantQuestions = QUESTIONS.filter(
    (q) => q.order <= upToOrder && state.closedQuestions[q.id]
  );

  const scored = players.map((p) => {
    let score = 0;
    let lastDelta = 0;
    for (const q of relevantQuestions) {
      const closed = state.closedQuestions[q.id];
      const choice = getAnswerChoice(state.answers[q.id]?.[p.id]);
      const gained =
        choice && closed.winningChoices.includes(choice) ? 1 : 0;
      score += gained;
      if (q.order === upToOrder) lastDelta = gained;
    }
    return {
      id: p.id,
      cell: p.cell,
      name: p.name,
      score,
      lastDelta,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const nameCmp = a.name.localeCompare(b.name, 'ko');
    if (nameCmp !== 0) return nameCmp;
    return a.cell.localeCompare(b.cell, 'ko');
  });

  const ranked = [];
  let prevScore = null;
  let prevRank = 0;
  for (let i = 0; i < scored.length; i++) {
    const item = scored[i];
    const rank = prevScore === item.score ? prevRank : i + 1;
    prevScore = item.score;
    prevRank = rank;
    if (rank <= 10) {
      ranked.push({ ...item, rank });
    } else {
      break;
    }
  }
  return ranked;
}

function getActivePhase() {
  const qId = state.activeQuestionId;
  if (!qId) return 'idle';
  return state.closedQuestions[qId] ? 'closed' : 'open';
}

function buildHostSnapshot() {
  const closedResults = {};
  for (const q of QUESTIONS) {
    const closed = state.closedQuestions[q.id];
    if (closed) {
      closedResults[q.id] = {
        ...closed,
        leaderboardTop10: computeLeaderboard(q.order),
      };
    }
  }

  const responseCounts = {};
  for (const q of QUESTIONS) {
    responseCounts[q.id] = liveAnswerCount(q.id);
  }

  const activeId = state.activeQuestionId;
  return {
    publicUrl: state.publicUrl,
    playerCount: livePlayerCount(),
    activeQuestionId: activeId,
    activePhase: getActivePhase(),
    activeResponseCount: activeId ? responseCounts[activeId] || 0 : 0,
    responseCounts,
    closedResults,
    overallLeaderboardTop10: computeLeaderboard(14),
    closedCount: Object.keys(state.closedQuestions).length,
  };
}

function buildPlayerSnapshot(playerId) {
  const activeId = state.activeQuestionId;
  const q = activeId ? QUESTION_MAP.get(activeId) : null;
  const phase = getActivePhase();
  const myChoice =
    activeId && playerId ? getAnswerChoice(state.answers[activeId]?.[playerId]) : null;
  const player = playerId ? state.players[playerId] || null : null;

  // Notice: strictly NO leaderboard, NO other players' scores, NO vote counts!
  return {
    registered: Boolean(player),
    player: player ? { id: player.id, cell: player.cell, name: player.name } : null,
    activeQuestionId: activeId,
    activeKind: q ? q.kind : null,
    activeOrder: q ? q.order : null,
    activePartNumber: q ? q.partNumber : null,
    activeTotalInPart: q ? q.totalInPart : null,
    activePhase: phase,
    myChoice,
  };
}

// SSE client registry
const hostClients = new Set();
const playerClients = new Set(); // { res, playerId }
const PRESENCE_GRACE_MS = 3500;
const disconnectTimers = new Map();

function playerIsConnected(playerId) {
  if (!playerId || !state.players[playerId]) return false;
  for (const client of playerClients) {
    if (client.playerId === playerId) return true;
  }
  return false;
}

function playerIsLive(playerId) {
  return playerIsConnected(playerId) || disconnectTimers.has(playerId);
}

function livePlayerCount() {
  const ids = new Set();
  for (const client of playerClients) {
    if (playerIsConnected(client.playerId)) ids.add(client.playerId);
  }
  for (const playerId of disconnectTimers.keys()) {
    if (state.players[playerId]) ids.add(playerId);
  }
  return ids.size;
}

function liveAnswerCount(questionId) {
  const answers = state.answers[questionId] || {};
  let count = 0;
  for (const playerId of Object.keys(answers)) {
    if (playerIsLive(playerId)) count += 1;
  }
  return count;
}

function clearPresenceTimers() {
  for (const timer of disconnectTimers.values()) clearTimeout(timer);
  disconnectTimers.clear();
}

function markPlayerPresent(playerId) {
  if (!state.players[playerId]) return;
  const timer = disconnectTimers.get(playerId);
  if (timer) {
    clearTimeout(timer);
    disconnectTimers.delete(playerId);
  }
}

function markPlayerGone(playerId) {
  if (!state.players[playerId]) return;
  if (playerIsConnected(playerId) || disconnectTimers.has(playerId)) return;
  const timer = setTimeout(() => {
    disconnectTimers.delete(playerId);
    if (!playerIsConnected(playerId)) broadcastAll();
  }, PRESENCE_GRACE_MS);
  disconnectTimers.set(playerId, timer);
}

function sendSse(res, eventName, data) {
  try {
    res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
  } catch {
    /* client disconnected */
  }
}

function broadcastAll() {
  const hostPayload = buildHostSnapshot();
  for (const res of hostClients) {
    sendSse(res, 'state', hostPayload);
  }
  for (const client of playerClients) {
    sendSse(client.res, 'state', buildPlayerSnapshot(client.playerId));
  }
}

// Periodic heartbeat to keep LTE/Cloudflare SSE connections alive
setInterval(() => {
  for (const res of hostClients) {
    try { res.write(': ping\n\n'); } catch { /* ignore */ }
  }
  for (const client of playerClients) {
    try { client.res.write(': ping\n\n'); } catch { /* ignore */ }
  }
}, 20000);

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        reject(new Error('Body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

// Safe static file resolver (blocks directory listing, symlinks, and traversal)
function resolveSafeStatic(rawPathname) {
  const decoded = decodeURIComponent(rawPathname);
  const normalized = path.posix.normalize(decoded);
  const parts = normalized.split('/').filter((p) => p && p !== '.');
  if (parts.some((p) => p === '..')) return null;

  // SPA entrypoints: / or /play -> dist/index.html
  if (parts.length === 0 || (parts.length === 1 && parts[0] === 'play')) {
    const idx = path.join(ROOT_DIR, 'index.html');
    try {
      if (fs.lstatSync(idx).isSymbolicLink()) return null;
      return idx;
    } catch {
      return null;
    }
  }

  let cur = ROOT_DIR;
  for (const part of parts) {
    cur = path.join(cur, part);
    try {
      const st = fs.lstatSync(cur);
      if (st.isSymbolicLink()) return null;
    } catch {
      return null;
    }
  }

  try {
    const st = fs.statSync(cur);
    if (st.isDirectory()) return null; // Directory listing disabled
    const real = fs.realpathSync(cur);
    const realRoot = fs.realpathSync(ROOT_DIR);
    if (!real.startsWith(realRoot + path.sep) && real !== realRoot) return null;
    return real;
  } catch {
    return null;
  }
}

// Explanation slides live outside dist/, at /guide/
function resolveGuide(rawPathname) {
  const decoded = decodeURIComponent(rawPathname);
  const normalized = path.posix.normalize(decoded);
  if (normalized !== '/guide' && !normalized.startsWith('/guide/')) return null;

  let rel = normalized.slice('/guide'.length);
  if (rel === '' || rel === '/') rel = '/index.html';
  const parts = rel.split('/').filter((p) => p && p !== '.');
  if (parts.some((p) => p === '..')) return null;

  let cur = GUIDE_DIR;
  for (const part of parts) {
    cur = path.join(cur, part);
    try {
      if (fs.lstatSync(cur).isSymbolicLink()) return null;
    } catch {
      return null;
    }
  }

  try {
    const st = fs.statSync(cur);
    if (st.isDirectory()) return null;
    const real = fs.realpathSync(cur);
    const realRoot = fs.realpathSync(GUIDE_DIR);
    if (!real.startsWith(realRoot + path.sep) && real !== realRoot) return null;
    return real;
  } catch {
    return null;
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // ── SSE Stream ────────────────────────────────────────────────────────
  if (req.method === 'GET' && pathname === '/api/events') {
    const role = url.searchParams.get('role') || 'player';
    const playerId = url.searchParams.get('playerId') || '';

    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write('retry: 2000\n\n');

    if (role === 'host') {
      hostClients.add(res);
      sendSse(res, 'state', buildHostSnapshot());
      req.on('close', () => hostClients.delete(res));
    } else {
      const entry = { res, playerId };
      playerClients.add(entry);
      markPlayerPresent(playerId);
      if (state.players[playerId]) broadcastAll();
      else sendSse(res, 'state', buildPlayerSnapshot(playerId));
      req.on('close', () => {
        playerClients.delete(entry);
        markPlayerGone(playerId);
      });
    }
    return;
  }

  // ── Health / API Endpoints ────────────────────────────────────────────
  if ((req.method === 'GET' || req.method === 'HEAD') && (pathname === '/api/host/state' || pathname === '/healthz')) {
    if (req.method === 'HEAD') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': '0',
      });
      return res.end();
    }
    return sendJson(res, 200, buildHostSnapshot());
  }

  if (req.method === 'GET' && pathname === '/api/player/state') {
    const playerId = url.searchParams.get('playerId') || '';
    return sendJson(res, 200, buildPlayerSnapshot(playerId));
  }

  if (req.method === 'POST' && pathname === '/api/join') {
    try {
      const body = await readJsonBody(req);
      const cell = String(body.cell || '').trim().slice(0, 20);
      const name = String(body.name || '').trim().slice(0, 20);
      if (!cell || !name) {
        return sendJson(res, 400, { error: '셀과 이름을 모두 입력해 주세요.' });
      }

      // Reuse existing player if same cell+name reconnects
      const existing = Object.values(state.players).find(
        (p) =>
          p.cell.toLowerCase() === cell.toLowerCase() &&
          p.name.toLowerCase() === name.toLowerCase()
      );
      if (existing) {
        return sendJson(res, 200, {
          playerId: existing.id,
          cell: existing.cell,
          name: existing.name,
          rejoined: true,
        });
      }

      const id = crypto.randomBytes(6).toString('hex');
      state.players[id] = { id, cell, name, joinedAt: Date.now() };
      scheduleSave();
      broadcastAll();
      return sendJson(res, 200, { playerId: id, cell, name, rejoined: false });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/answer') {
    try {
      const body = await readJsonBody(req);
      const playerId = String(body.playerId || '');
      const questionId = String(body.questionId || '');
      const choice = String(body.choice || '');

      if (!state.players[playerId]) {
        return sendJson(res, 401, { error: '입장 정보가 없습니다. 다시 입장해 주세요.' });
      }
      const q = QUESTION_MAP.get(questionId);
      if (!q) {
        return sendJson(res, 400, { error: '유효하지 않은 문제입니다.' });
      }
      if (state.activeQuestionId !== questionId) {
        return sendJson(res, 409, { error: '현재 진행 중인 문제가 아닙니다.' });
      }
      if (state.closedQuestions[questionId]) {
        return sendJson(res, 409, { error: '이미 마감된 문제입니다.' });
      }

      const validChoices = q.kind === 'balance' ? ['A', 'B'] : ['1', '2', '3', '4'];
      if (!validChoices.includes(choice)) {
        return sendJson(res, 400, { error: '유효하지 않은 선택입니다.' });
      }

      if (!state.answers[questionId]) state.answers[questionId] = {};
      state.answers[questionId][playerId] = { choice, answeredAt: Date.now() };
      scheduleSave();
      broadcastAll();
      return sendJson(res, 200, { ok: true, questionId, choice });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/host/activate') {
    try {
      const body = await readJsonBody(req);
      const questionId = body.questionId ? String(body.questionId) : null;
      if (questionId !== null && !QUESTION_MAP.has(questionId)) {
        return sendJson(res, 400, { error: 'Unknown questionId' });
      }
      state.activeQuestionId = questionId;
      if (questionId && !state.questionOpenedAt[questionId]) {
        state.questionOpenedAt[questionId] = Date.now();
      }
      scheduleSave();
      broadcastAll();
      return sendJson(res, 200, buildHostSnapshot());
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/host/close') {
    try {
      const body = await readJsonBody(req);
      const questionId = String(body.questionId || '');
      if (!QUESTION_MAP.has(questionId)) {
        return sendJson(res, 400, { error: 'Unknown questionId' });
      }
      state.closedQuestions[questionId] = computeQuestionResult(questionId);
      state.activeQuestionId = questionId;
      scheduleSave();
      broadcastAll();
      return sendJson(res, 200, buildHostSnapshot());
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/host/reopen') {
    try {
      const body = await readJsonBody(req);
      const questionId = String(body.questionId || '');
      if (!QUESTION_MAP.has(questionId)) {
        return sendJson(res, 400, { error: 'Unknown questionId' });
      }
      delete state.closedQuestions[questionId];
      state.activeQuestionId = questionId;
      scheduleSave();
      broadcastAll();
      return sendJson(res, 200, buildHostSnapshot());
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/host/public-url') {
    try {
      const body = await readJsonBody(req);
      const publicUrl = String(body.publicUrl || '').trim().replace(/\/+$/, '');
      state.publicUrl = publicUrl;
      scheduleSave();
      broadcastAll();
      return sendJson(res, 200, { ok: true, publicUrl });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/host/reset') {
    try {
      const body = await readJsonBody(req);
      const keepPlayers = Boolean(body.keepPlayers);
      state.activeQuestionId = null;
      state.questionOpenedAt = {};
      state.answers = {};
      state.closedQuestions = {};
      if (!keepPlayers) {
        state.players = {};
      }
      clearPresenceTimers();
      scheduleSave();
      broadcastAll();
      return sendJson(res, 200, buildHostSnapshot());
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // ── Static File Serving (GET / HEAD only) ─────────────────────────────
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Method Not Allowed');
  }

  if (pathname === '/guide') {
    res.writeHead(308, { Location: '/guide/', 'Content-Length': '0' });
    return res.end();
  }

  const filePath = pathname.startsWith('/guide/')
    ? resolveGuide(pathname)
    : resolveSafeStatic(pathname);
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not Found');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const stat = fs.statSync(filePath);
  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': stat.size,
    'Cache-Control': pathname.startsWith('/guide/')
      ? 'no-cache'
      : ext === '.html'
        ? 'no-cache'
        : 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(
    `[35교구 게임 서버] http://${HOST}:${PORT}/ (root: ${ROOT_DIR})`,
    state.publicUrl ? `| publicUrl: ${state.publicUrl}` : ''
  );
});

process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
