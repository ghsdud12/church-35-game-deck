#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PORT="${PORT:-8799}"

if [ ! -d "dist" ]; then
  echo "📦 dist/ 폴더가 없어 프로덕션 빌드를 실행합니다..."
  npm run build
fi

echo "🚀 35교구 실시간 게임 서버를 시작합니다 (포트 $PORT)..."
node server.mjs --host 0.0.0.0 --port "$PORT" &
SERVER_PID=$!

TUNNEL_PID=""
cleanup() {
  echo ""
  echo "🛑 서버와 터널을 종료합니다..."
  [ -n "$TUNNEL_PID" ] && kill "$TUNNEL_PID" 2>/dev/null || true
  kill "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

sleep 1

if command -v cloudflared >/dev/null 2>&1; then
  echo "🌐 LTE/5G 외부 접속용 HTTPS 터널(cloudflared)을 연결하는 중..."
  LOG_FILE="$(mktemp)"
  cloudflared tunnel --config /dev/null --url "http://127.0.0.1:${PORT}" --no-autoupdate >"$LOG_FILE" 2>&1 &
  TUNNEL_PID=$!

  PUBLIC_URL=""
  for _ in $(seq 1 30); do
    PUBLIC_URL="$(grep -Eo 'https://[a-zA-Z0-9-]+\.trycloudflare\.com' "$LOG_FILE" | head -n 1 || true)"
    if [ -n "$PUBLIC_URL" ]; then
      break
    fi
    sleep 0.5
  done

  if [ -n "$PUBLIC_URL" ]; then
    curl -s -X POST "http://127.0.0.1:${PORT}/api/host/public-url" \
      -H "Content-Type: application/json" \
      -d "{\"publicUrl\":\"${PUBLIC_URL}\"}" >/dev/null || true
    echo ""
    echo "============================================================"
    echo "  ✅ 35교구 게임 한마당 준비 완료!"
    echo "  📺 진행자 화면 (프로젝터): http://127.0.0.1:${PORT}/"
    echo "  📱 셀원 접속 주소 (LTE/5G): ${PUBLIC_URL}/play"
    echo "  (표지 슬라이드에 QR 코드가 자동으로 표시됩니다)"
    echo "============================================================"
    echo "  종료하려면 Ctrl+C 를 누르세요."
  else
    echo "⚠️  cloudflared 연결 실패 — 보조 HTTPS 터널(localhost.run)로 전환합니다..."
    kill "$TUNNEL_PID" 2>/dev/null || true
    ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R "80:127.0.0.1:${PORT}" nokey@localhost.run >"$LOG_FILE" 2>&1 &
    TUNNEL_PID=$!
    for _ in $(seq 1 20); do
      PUBLIC_URL="$(grep -Eo 'https://[a-zA-Z0-9.-]+\.lhr\.life' "$LOG_FILE" | head -n 1 || true)"
      [ -n "$PUBLIC_URL" ] && break
      sleep 0.5
    done
    if [ -n "$PUBLIC_URL" ]; then
      curl -s -X POST "http://127.0.0.1:${PORT}/api/host/public-url" \
        -H "Content-Type: application/json" \
        -d "{\"publicUrl\":\"${PUBLIC_URL}\"}" >/dev/null || true
      echo "  ✅ 보조 터널 연결 완료!"
      echo "  📺 진행자 화면: ${PUBLIC_URL}/"
      echo "  📱 셀원 접속 주소: ${PUBLIC_URL}/play"
    else
      echo "⚠️  외부 터널 연결에 실패했습니다. 로컬 주소: http://127.0.0.1:${PORT}/"
    fi
  fi
  rm -f "$LOG_FILE"
else
  echo "ℹ️  cloudflared가 없어 로컬 서버만 실행됩니다: http://127.0.0.1:${PORT}/"
fi

wait "$SERVER_PID"
