import Deck from './deck/Deck';
import Slide from './deck/Slide';
import Section from './components/Section';
import CoverQrSlide from './components/CoverQrSlide';
import BalanceSlide from './components/BalanceSlide';
import QuizSlide from './components/QuizSlide';
import ResultSlide from './components/ResultSlide';
import FinalSlide from './components/FinalSlide';
import PlayerApp from './components/PlayerApp';
import { HostGameProvider } from './hooks/useGameSync';
import { BALANCE_QUESTIONS, QUIZ_QUESTIONS } from './data/gameData';

function isPlayerRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  return path === '/play' || path.endsWith('/play') || params.has('play');
}

function HostDeck() {
  // Slide numbering:
  // #1 Cover, #2 Guide, #3 Part 1 Section
  // #4..#17 Balance Q1..Q7 (each pair: question = 4 + i*2, result = 5 + i*2)
  // #18 Part 2 Section
  // #19..#32 Quiz Q1..Q7 (each pair: question = 19 + i*2, result = 20 + i*2)
  // #33 Final Hall of Fame
  const balanceSlides = BALANCE_QUESTIONS.flatMap((round, idx) => {
    const resultSlideNumber = 5 + idx * 2;
    return [
      <BalanceSlide
        key={`${round.id}-q`}
        round={round}
        resultSlideNumber={resultSlideNumber}
        nav={`밸런스 Q${round.partNumber}`}
        notes={round.mcNotes}
      />,
      <ResultSlide
        key={`${round.id}-r`}
        question={round}
        nav={`밸런스 Q${round.partNumber} 결과`}
        notes={`밸런스 ${round.partNumber}번 결과 페이지입니다. 왼쪽에서 이번 문제 빠른 득점자 1~10위를, 오른쪽에서 누적 1~10위를 함께 확인해 주세요!`}
      />,
    ];
  });

  const quizSlides = QUIZ_QUESTIONS.flatMap((quiz, idx) => {
    const resultSlideNumber = 20 + idx * 2;
    return [
      <QuizSlide
        key={`${quiz.id}-q`}
        quiz={quiz}
        resultSlideNumber={resultSlideNumber}
        nav={`교구 퀴즈 Q${quiz.partNumber}`}
        notes={quiz.mcNotes}
      />,
      <ResultSlide
        key={`${quiz.id}-r`}
        question={quiz}
        nav={`교구 퀴즈 Q${quiz.partNumber} 결과`}
        notes={`35교구 퀴즈 ${quiz.partNumber}번 정답 및 순위 페이지입니다! ${quiz.explanation}`}
      />,
    ];
  });

  return (
    <HostGameProvider>
      <Deck>
        {/* #1 표지 + 실시간 입장 QR */}
        <CoverQrSlide
          nav="표지 · QR 입장"
          notes="QR 코드를 스캔해 소속 셀과 이름을 입력하고 입장하도록 안내해 주세요. 입장 인원이 다 모이면 다음 슬라이드로 넘어갑니다."
        />

        {/* #2 게임 진행 안내 */}
        <Slide
          center
          nav="진행 안내"
          notes="총 14문제(소수결 밸런스 7문제 + 35교구 퀴즈 7문제)입니다. 문제는 큰 화면으로 보고 휴대폰으로 답만 제출하며, 바로 다음 페이지에서 이번 문제 1~10위와 전체 누적 1~10위를 동시에 공개합니다!"
        >
          <div className="kv-board">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <span className="kv-stamp">GAME RULE · 진행 안내</span>
              <span className="kv-live-badge">문제 페이지 → 다음 페이지 결과·순위 공개</span>
            </div>

            <div className="game-guide-grid">
              <div
                style={{
                  background: '#2454FF',
                  color: '#FFFFFF',
                  border: '4px solid #111111',
                  boxShadow: '8px 8px 0 #111111',
                  padding: 'clamp(20px, 2.6vw, 32px)',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <span
                  style={{
                    alignSelf: 'flex-start',
                    background: '#FFD60A',
                    color: '#111111',
                    border: '2px solid #111111',
                    padding: '3px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  PART 01 · 7문제
                </span>
                <h3
                  style={{
                    fontFamily: "'Do Hyeon', sans-serif",
                    fontSize: 'clamp(28px, 3vw, 40px)',
                    color: '#FFFFFF',
                    margin: 0,
                  }}
                >
                  소수결 밸런스 게임
                </h3>
                <p style={{ fontSize: 'clamp(15px, 1.5vw, 19px)', fontWeight: 700, lineHeight: 1.5 }}>
                  A와 B 중 <strong>더 적은 인원이 선택한 쪽(소수파)</strong>에게 +1점!
                  <br />
                  50:50 동률이면 모두 +1점!
                </p>
              </div>

              <div
                style={{
                  background: '#FF4D2E',
                  color: '#FFFFFF',
                  border: '4px solid #111111',
                  boxShadow: '8px 8px 0 #111111',
                  padding: 'clamp(20px, 2.6vw, 32px)',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <span
                  style={{
                    alignSelf: 'flex-start',
                    background: '#FFD60A',
                    color: '#111111',
                    border: '2px solid #111111',
                    padding: '3px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  PART 02 · 7문제
                </span>
                <h3
                  style={{
                    fontFamily: "'Do Hyeon', sans-serif",
                    fontSize: 'clamp(28px, 3vw, 40px)',
                    color: '#FFFFFF',
                    margin: 0,
                  }}
                >
                  35교구 4지선다 퀴즈
                </h3>
                <p style={{ fontSize: 'clamp(15px, 1.5vw, 19px)', fontWeight: 700, lineHeight: 1.5 }}>
                  정답을 맞히면 +1점!
                  <br />
                  매 문제 다음 페이지에 <strong>이번 문제 1~10위</strong>와{' '}
                  <strong>누적 1~10위</strong>를 함께 공개합니다.
                </p>
              </div>
            </div>
          </div>
        </Slide>

        {/* #3 PART 01 섹션 표지 */}
        <Section
          nav="PART 01 밸런스"
          notes="밸런스 게임 7문제 시작을 선언해 주세요!"
          n={1}
          kicker="PART 01 · BALANCE Q1 – Q7"
          title={
            <>
              <span className="accent-text">밸런스 게임</span>
              <span
                style={{
                  display: 'block',
                  marginTop: 16,
                  fontSize: 'clamp(20px, 2.4vw, 32px)',
                  fontWeight: 600,
                  color: '#FFF9EB',
                }}
              >
                소수파에게 +1점! (동률 시 모두 +1점)
              </span>
            </>
          }
        />

        {/* #4~#17 밸런스 7문제 × (문제 + 결과) */}
        {balanceSlides}

        {/* #18 PART 02 섹션 표지 */}
        <Section
          nav="PART 02 교구 퀴즈"
          notes="이제 35교구 4지선다 퀴즈 7문제로 넘어갑니다!"
          n={2}
          kicker="PART 02 · QUIZ Q1 – Q7"
          title={
            <>
              <span className="accent-text">35교구 퀴즈</span>
              <span
                style={{
                  display: 'block',
                  marginTop: 16,
                  fontSize: 'clamp(20px, 2.4vw, 32px)',
                  fontWeight: 600,
                  color: '#FFF9EB',
                }}
              >
                우리 교구를 맞혀라! (정답자 +1점)
              </span>
            </>
          }
        />

        {/* #19~#32 교구 퀴즈 7문제 × (문제 + 결과) */}
        {quizSlides}

        {/* #33 최종 명예의 전당 */}
        <FinalSlide
          nav="최종 랭킹 · 마무리"
          notes="최종 1~10위 명예의 전당 발표 및 감사 인사로 마무리합니다!"
        />
      </Deck>
    </HostGameProvider>
  );
}

export default function App() {
  return isPlayerRoute() ? <PlayerApp /> : <HostDeck />;
}
