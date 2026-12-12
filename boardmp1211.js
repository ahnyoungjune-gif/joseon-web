/* ==== boardmp1211.js (12/11 공통 시스템 6단계): 대국 5종 멀티 틀 — 오목·오델로·장기·체스·바둑
   공통시스템_설계서 9절 · 5-3:
   - 시간 제한(각자): 오목 3분 · 오델로 5분 · 장기·체스 10분 + 한 수마다 5초 더함 · 바둑 10분. 시간 다 쓰면 짐.
   - 수 기록: { n 수 번호, side 0·1, m 자리, ms 걸린 시간 } 만. 사람 대 사람은 시드 없음. AI 판은 시드 AI(Board1207.aiMoveSeeded)라 다시 둘 수 있음.
   - 서버 수 검사: 모든 수를 서버가 규칙대로 다시 둠. 차례가 아니거나 규칙에 맞지 않는 수는 받지 않음(불법 수 = 기록, 5-3 운영자 검토).
   - 가짜 서버(createRoom) 하나에 두 손님(같은 창 함수 호출, 또는 BroadcastChannel 로 두 창). 진짜 서버는 8단계에서 같은 규칙으로.
   - 돈 없음(점수·순위는 8단계 서버). 무르기 없음.
   새 글은 ko·en(26칸 파이프, 나머지 en 임시). 이모지·괄호 없음. */
(function () {
'use strict';
const root = typeof window !== 'undefined' ? window : globalThis;
const BD = () => root.Board1207;
const P2 = (ko, en) => [ko, en].concat(Array(24).fill(en)).join('|');
const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/* ---------- 시간 제한(초) ---------- */
const TC = {
  omok:    { base: 180, inc: 0 },
  othello: { base: 300, inc: 0 },
  janggi:  { base: 600, inc: 5 },
  chess:   { base: 600, inc: 5 },
  baduk:   { base: 600, inc: 0 },
  baduk13: { base: 600, inc: 0 },
  baduk19: { base: 600, inc: 0 }
};

/* 대국 시계: start(차례 side) · press(둔 side) — 둔 쪽에 더함 시간을 주고 차례를 넘김(같은 쪽 두 번 눌러도 한 번만) ·
   remaining(side) 남은 ms · flagged() 시간 다 쓴 side 또는 null. now 를 넣으면 가짜 시간으로 시험 */
function makeClock(key, now, tcOver) {
  const tc = tcOver || TC[key] || { base: 600, inc: 0 };
  now = now || nowMs;
  const left = [tc.base * 1000, tc.base * 1000];
  let turn = -1, t0 = 0, flag = null;
  const spend = () => { if (turn < 0 || flag !== null) return; const t = now(); left[turn] -= t - t0; t0 = t; if (left[turn] <= 0) { left[turn] = 0; flag = turn; } };
  return {
    tc,
    start(side) { if (turn >= 0) return; turn = side | 0; t0 = now(); },
    press(side) { spend(); if (flag !== null || side !== turn) return false; left[side] += tc.inc * 1000; turn = 1 - side; return true; },
    remaining(side) { if (side === turn && flag === null) return Math.max(0, left[side] - (now() - t0)); return left[side]; },
    flagged() { spend(); return flag; },
    stop() { spend(); turn = -1; },
    turn: () => turn
  };
}

/* ---------- 수 검사·다시 두기 ---------- */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const stKey = st => JSON.stringify(st, (k, v) => (ArrayBuffer.isView(v) ? Array.from(v) : v));
function legal(key, st, m) { const g = BD().ENGINES[key]; return g.result(st) === null && g.moves(st).some(x => same(x, m)); }
function newRec(key, o) { o = o || {}; return { v: 1, game: key, tc: o.tc || TC[key], ai: o.ai || null, moves: [], result: null, flagMs: null }; }

/* 수 기록 다시 두기: 수마다 차례·규칙 확인, 시간도 다시 셈 → { ok, st, n, result: { winner, reason }, err, at } */
function replay(rec) {
  const g = BD().ENGINES[rec.game]; if (!g) return { ok: false, err: 'game' };
  const tc = rec.tc || TC[rec.game]; let st = g.init(); const used = [0, 0], moved = [0, 0];
  for (let i = 0; i < rec.moves.length; i++) {
    const mv = rec.moves[i];
    if (mv.n !== i) return { ok: false, err: 'order', at: i };
    if (g.result(st) !== null) return { ok: false, err: 'after-end', at: i };
    if (mv.side !== st.turn) return { ok: false, err: 'turn', at: i };
    if (!legal(rec.game, st, mv.m)) return { ok: false, err: 'illegal', at: i };
    used[mv.side] += mv.ms || 0;
    if (used[mv.side] > tc.base * 1000 + moved[mv.side] * tc.inc * 1000) return { ok: false, err: 'time', at: i };   // 시간 넘긴 뒤에 둔 수
    moved[mv.side]++;
    st = g.play(st, mv.m);
  }
  let r = g.result(st), result = r === null ? null : { winner: r, reason: r === 'draw' ? 'draw' : 'end' };
  if (r === null && rec.result && rec.result.reason === 'time') {   // 시간패: 차례인 쪽이 남은 시간을 다 씀
    const s = st.turn, cap = tc.base * 1000 + moved[s] * tc.inc * 1000;
    if (used[s] + (rec.flagMs || 0) >= cap) result = { winner: 1 - s, reason: 'time' };
    else return { ok: false, err: 'time-claim', at: rec.moves.length };
  }
  if (r === null && rec.result && (rec.result.reason === 'resign' || rec.result.reason === 'opp-left')) result = rec.result;
  return { ok: true, st, n: rec.moves.length, result, key: stKey(st) };
}

/* ---------- 가짜 서버 방 ---------- */
function createRoom(key, o) {
  o = o || {};
  const g = BD().ENGINES[key]; if (!g) throw new Error('game ' + key);
  const now = o.now || nowMs;
  let st = g.init(), lastT = 0, started = false;
  const clock = makeClock(key, now, o.tc), rec = newRec(key, o), subs = [], flags = [];
  const emit = e => subs.slice().forEach(f => { try { f(e); } catch (er) { } });
  const end = (winner, reason) => { if (rec.result) return; clock.stop(); rec.result = { winner, reason }; emit({ k: 'end', winner, reason }); };
  const checkFlag = () => { const f = clock.flagged(); if (f !== null && !rec.result) { rec.flagMs = Math.round(now() - lastT); end(1 - f, 'time'); } return f; };
  const room = {
    key, rec, clock, flags,
    state: () => st,
    start() { if (started) return; started = true; lastT = now(); clock.start(0); emit({ k: 'start' }); },
    /* 서버 수 검사: 받으면 { ok:true, n }, 안 받으면 { ok:false, err } (판·시계는 그대로) */
    submit(side, m) {
      if (!started) return { ok: false, err: 'not-started' };
      if (rec.result) return { ok: false, err: 'over' };
      if (checkFlag() !== null) return { ok: false, err: 'time' };
      if (side !== st.turn) return { ok: false, err: 'turn' };
      if (!legal(key, st, m)) { flags.push({ side, n: rec.moves.length, m }); return { ok: false, err: 'illegal' }; }
      const t = now(), n = rec.moves.length;
      rec.moves.push({ n, side, m, ms: Math.round(t - lastT) }); lastT = t;
      clock.press(side); st = g.play(st, m);
      emit({ k: 'move', n, side, m });
      const r = g.result(st); if (r !== null) end(r, r === 'draw' ? 'draw' : 'end');
      return { ok: true, n };
    },
    resign(side) { if (!rec.result) end(1 - side, 'resign'); },
    leave(side) { if (!rec.result) end(1 - side, 'opp-left'); },
    tick: checkFlag,
    on(f) { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; },
    /* 다음 상대 수를 기다림(side 가 아닌 쪽의 move, 판이 끝나면 null) */
    next(side) {
      return new Promise(res => {
        const off = room.on(e => { if (e.k === 'move' && e.side !== side) { off(); res(e.m); } else if (e.k === 'end') { off(); res(null); } });
        if (rec.result) { off(); res(null); }
      });
    }
  };
  return room;
}

/* 시드 AI 손님: 방의 side 자리에서 차례가 오면 시드 수를 둠(같은 시드 = 같은 수) */
function seatAI(room, side, lv, seed, delayMs) {
  const key = room.key;
  room.rec.ai = { side, lv, seed };
  const go = () => {
    if (room.rec.result) return;
    const st = room.state(); if (st.turn !== side) return;
    const m = BD().aiMoveSeeded(key, st, lv, seed, room.rec.moves.length);
    if (m === null || m === undefined) { room.resign(side); return; }
    room.submit(side, m);
  };
  const off = room.on(e => { if (e.k === 'move' && e.side !== side) setTimeout(go, delayMs || 0); if (e.k === 'end') off(); });
  if (room.state().turn === side) setTimeout(go, delayMs || 0);
  return off;
}

/* 두 창(같은 기기) 가짜 서버: 주인 창이 방을 갖고 BroadcastChannel 로 수를 나눔 */
function hostChannel(room, name) {
  const ch = new BroadcastChannel(name);
  ch.onmessage = ev => {
    const d = ev.data || {};
    if (d.t === 'submit') {
      // 12/12 고침: 답은 채널의 모든 창에 퍼지므로 보낸 창의 cid 를 함께 돌려줘야 다른 창이 남의 답을 가로채지 않는다
      const r = room.submit(d.side, d.m), to = { id: d.id, cid: d.cid, side: d.side };
      ch.postMessage(r.ok ? Object.assign({ t: 'ack', n: r.n }, to) : Object.assign({ t: 'reject', err: r.err }, to));
    }
    else if (d.t === 'resign') room.resign(d.side);
    else if (d.t === 'hello') ch.postMessage({ t: 'sync', rec: room.rec });
  };
  const off = room.on(e => ch.postMessage(Object.assign({ t: 'ev' }, e)));
  return { close() { off(); ch.close(); } };
}
/* 창 이름표: 화면용이라 계산 난수(시드)와 상관없다. crypto 가 없으면 시각+난수로 만든다. */
const CID_RADIX = 36, CID_LEN = 8;
let cidSeq = 0;
function newCid(side) {
  let r = '';
  try { if (typeof crypto !== 'undefined' && crypto && typeof crypto.randomUUID === 'function') r = crypto.randomUUID(); } catch (e) { r = ''; }
  if (!r) r = Date.now().toString(CID_RADIX) + Math.random().toString(CID_RADIX).slice(2, 2 + CID_LEN);
  return 's' + (side | 0) + '-' + (++cidSeq) + '-' + r;
}
function joinChannel(name, side) {
  const ch = new BroadcastChannel(name), subs = [];
  let id = 0; const wait = {};
  const cid = newCid(side);   // 이 창만의 이름표 — 같은 채널의 다른 창과 요청 번호가 겹쳐도 답이 섞이지 않게
  ch.onmessage = ev => { const d = ev.data || {}; if ((d.t === 'ack' || d.t === 'reject') && d.cid === cid && wait[d.id]) { wait[d.id](d.t === 'ack' ? { ok: true, n: d.n } : { ok: false, err: d.err }); delete wait[d.id]; } else if (d.t === 'ev' || d.t === 'sync') subs.slice().forEach(f => f(d)); };
  const on = f => { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; };
  return {
    side,
    submit: m => new Promise(res => { const k = ++id; wait[k] = res; ch.postMessage({ t: 'submit', side, m, id: k, cid }); }),
    resign: () => ch.postMessage({ t: 'resign', side }),
    next: () => new Promise(res => { const off = on(d => { if (d.t === 'ev' && d.k === 'move' && d.side !== side) { off(); res(d.m); } else if (d.t === 'ev' && d.k === 'end') { off(); res(null); } }); }),
    hello: () => ch.postMessage({ t: 'hello' }),
    on, close: () => ch.close()
  };
}

/* Board1207.playGame 의 mp 묶음 — 나는 side 0. 방이 같은 창이면 시계도 방 시계(서버 시간)를 그대로 보여 줌 */
function mpForRoom(room) {
  return {
    clock: room.clock, rec: room.rec,
    mine: m => room.submit(0, m),
    opp: () => room.next(0),
    end: (r, reason) => { if (reason === 'resign') room.resign(0); else room.tick(); }
  };
}

/* 결과 글 */
const STONE = { omok: 1, baduk: 1, baduk13: 1, baduk19: 1 };   // 돌 던지기는 바둑·오목 말. 체스·장기·오델로는 기권
function resultKey(res, me, key) {
  if (!res) return 'bm_r_none';
  const w = res.winner, why = res.reason;
  if (w === 'draw') return 'bm_r_draw';
  const won = w === (me | 0);
  if (why === 'time') return won ? 'bm_r_time_win' : 'bm_r_time_lose';
  if (why === 'resign') return (won ? 'bm_r_resign_win' : 'bm_r_resign_lose') + (STONE[key] ? '_stone' : '');
  if (why === 'opp-left') return 'bm_r_left';
  return won ? 'bm_r_win' : 'bm_r_lose';
}
const TX = {
  bm_title: P2('대국 겨루기', 'Board match'),
  bm_tc_omok: P2('각자 3분', '3 minutes each'),
  bm_tc_othello: P2('각자 5분', '5 minutes each'),
  bm_tc_janggi: P2('각자 10분 · 한 수마다 5초 더함', '10 minutes each · plus 5 seconds per move'),
  bm_tc_chess: P2('각자 10분 · 한 수마다 5초 더함', '10 minutes each · plus 5 seconds per move'),
  bm_tc_baduk: P2('각자 10분', '10 minutes each'),
  bm_rule: P2('시간을 다 쓰면 집니다. 무르기는 없습니다. 돈은 걸지 않고 점수만 오릅니다.', 'Run out of time and you lose. No take-backs. No money is staked, only rating points.'),
  bm_wait: P2('상대가 두기를 기다립니다', 'Waiting for the opponent'),
  bm_reject: P2('서버가 받지 않은 수입니다. 다시 두십시오.', 'The server did not accept that move. Please move again.'),
  bm_r_win: P2('이겼습니다', 'You won'),
  bm_r_lose: P2('졌습니다', 'You lost'),
  bm_r_draw: P2('비겼습니다', 'Draw'),
  bm_r_time_win: P2('상대의 시간이 다 되어 이겼습니다', 'You won on time'),
  bm_r_time_lose: P2('시간을 다 써서 졌습니다', 'You lost on time'),
  bm_r_resign_win: P2('상대가 기권하여 이겼습니다', 'Your opponent resigned. You win'),
  bm_r_resign_lose: P2('기권하여 졌습니다', 'You resigned'),
  bm_r_resign_win_stone: P2('상대가 돌을 던져 이겼습니다', 'Your opponent resigned. You win'),
  bm_r_resign_lose_stone: P2('돌을 던져 졌습니다', 'You resigned'),
  bm_resign_ask: P2('정말 기권하시겠습니까?', 'Do you really want to resign?'),
  bm_cancel: P2('취소', 'Cancel'),
  bm_r_left: P2('상대가 나가서 이겼습니다', 'Your opponent left. You win'),
  bm_r_none: P2('판이 끝나지 않았습니다', 'The game has not ended'),
  bm_replay: P2('수 기록 다시 보기', 'Replay the moves'),
  bm_replay_same: P2('수 기록을 다시 두어 같은 판으로 끝났습니다', 'Replaying the record ends in the same game')
};
if (root.Minigame1207) root.Minigame1207.addDict(TX);
else if (typeof addEventListener === 'function') addEventListener('load', () => { if (root.Minigame1207) root.Minigame1207.addDict(TX); });

const API = { TC, makeClock, legal, replay, newRec, createRoom, seatAI, hostChannel, joinChannel, mpForRoom, resultKey, stKey, TX, v: '1211c' };
root.BoardMp1211 = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})();
