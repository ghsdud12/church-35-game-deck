export type BalanceIconKey =
  | 'calendar'
  | 'coffee'
  | 'prayer'
  | 'clock'
  | 'music'
  | 'mic'
  | 'heart';

export interface BalanceQuestion {
  id: string;
  kind: 'balance';
  order: number; // 1..14 (overall sequence)
  partNumber: number; // 1..7
  totalInPart: number;
  category: string;
  icon: BalanceIconKey;
  optionA: string;
  optionB: string;
  mcNotes: string;
}

export interface QuizQuestion {
  id: string;
  kind: 'quiz';
  order: number; // 1..14 (overall sequence)
  partNumber: number; // 1..7
  totalInPart: number;
  category: string;
  question: string;
  options: [string, string, string, string]; // 1, 2, 3, 4
  correctOption: '1' | '2' | '3' | '4';
  explanation: string;
  mcNotes: string;
}

export type GameQuestion = BalanceQuestion | QuizQuestion;

export const BALANCE_QUESTIONS: BalanceQuestion[] = [
  {
    id: 'b1',
    kind: 'balance',
    order: 1,
    partNumber: 1,
    totalInPart: 7,
    category: '직장·일상',
    icon: 'calendar',
    optionA: '월요일 휴무',
    optionB: '오후 3시 퇴근',
    mcNotes:
      '첫 소수결 워밍업! "다수가 고를 것 같은 쪽을 피해서 소수파를 노려야 +1점입니다!" 응답자 수를 보다가 마감 버튼을 눌러주세요.',
  },
  {
    id: 'b2',
    kind: 'balance',
    order: 2,
    partNumber: 2,
    totalInPart: 7,
    category: '식탐·취향',
    icon: 'coffee',
    optionA: '커피 금지',
    optionB: '야식 금지',
    mcNotes:
      '눈치 싸움 시작! "남들이 커피를 더 못 끊을까, 야식을 더 못 끊을까?" 심리전을 유도해 주세요.',
  },
  {
    id: 'b3',
    kind: 'balance',
    order: 3,
    partNumber: 3,
    totalInPart: 7,
    category: '신앙·열정',
    icon: 'prayer',
    optionA: '매일 새벽기도',
    optionB: '철야예배',
    mcNotes:
      '아침형 vs 올빼미형 영적 대결! "과연 35교구에서 더 적은 쪽은 어디일까요?"',
  },
  {
    id: 'b4',
    kind: 'balance',
    order: 4,
    partNumber: 4,
    totalInPart: 7,
    category: '워라밸',
    icon: 'clock',
    optionA: '점심 1시간30분인데 퇴근 30분 늦게',
    optionB: '점심 30분인데 퇴근 30분 빨리',
    mcNotes:
      '점심 여유파 vs 칼퇴파! "다들 칼퇴를 누를 것 같아서 일부러 A를 누르는 분들도 나오기 시작할 겁니다!"',
  },
  {
    id: 'b5',
    kind: 'balance',
    order: 5,
    partNumber: 5,
    totalInPart: 7,
    category: '금요성령집회',
    icon: 'music',
    optionA: '금요 성령집회 찬양 시간에 혼자 앉아있기',
    optionB: '혼자 서있기',
    mcNotes:
      '상상만 해도 땀나는 시선 집중 라운드! "모두 서있는데 나만 앉기 vs 모두 앉았는데 나만 두 손 들고 서기!"',
  },
  {
    id: 'b6',
    kind: 'balance',
    order: 6,
    partNumber: 6,
    totalInPart: 7,
    category: '수련회·용기',
    icon: 'mic',
    optionA: '수련회 때 모르는 사람 손 잡고 기도하기',
    optionB: '마이크 잡고 모든 사람 앞에서 내 기도제목 말하기',
    mcNotes:
      '내향인 대위기 라운드! "초면 손잡기 vs 전 교구 앞 마이크 독백!" 가장 웃음이 터지는 구간입니다.',
  },
  {
    id: 'b7',
    kind: 'balance',
    order: 7,
    partNumber: 7,
    totalInPart: 7,
    category: '부부·소통',
    icon: 'heart',
    optionA: '부부싸움 후 그날 밤 바로 대화해서 풀기',
    optionB: '하루 푹 자고 다음 날 풀기',
    mcNotes:
      '밸런스 게임 마지막 7라운드! "옆에 있는 배우자 눈치 보지 말고 소신껏(?) 소수파를 노려보세요!"',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    kind: 'quiz',
    order: 8,
    partNumber: 1,
    totalInPart: 7,
    category: '교회 생활',
    question:
      '출산 후 산모와 아기가 처음으로 교회에 나와 예배드리고 담임목사님과 성도들 앞에서 축복받는 시간의 명칭은?',
    options: ['아기축복식', '첫예배', '새생명예배', '감사기도회'],
    correctOption: '2',
    explanation: '정답은 ② 첫예배! 새로운 생명을 주신 하나님께 감사하며 온 교회가 축복하는 시간입니다.',
    mcNotes:
      '교구 퀴즈 1번! 35교구 젊은 부부라면 꼭 알아야 할 따뜻한 단어입니다. 휴대폰에서 1~4번 중 선택하게 해주세요.',
  },
  {
    id: 'q2',
    kind: 'quiz',
    order: 9,
    partNumber: 2,
    totalInPart: 7,
    category: '35교구 상식',
    question:
      '우리 35교구는 총 몇 셀까지 있을까요? (안수집사·권사부부셀 제외)',
    options: ['9셀', '10셀', '11셀', '12셀'],
    correctOption: '3',
    explanation: '정답은 ③ 11셀! (안수집사·권사부부셀 제외 기준 1셀~11셀까지 함께하고 있습니다.)',
    mcNotes:
      '우리 교구 규모 체크! "10셀인가 11셀인가 12셀인가?" 헷갈리는 분이 많을 겁니다.',
  },
  {
    id: 'q3',
    kind: 'quiz',
    order: 10,
    partNumber: 3,
    totalInPart: 7,
    category: '교구 규정',
    question: '35교구에서 25교구로 올라가게 되는 기준 나이는?',
    options: [
      '부부 중 연장자 만 40세',
      '남성 배우자 나이 만 40세',
      '여성 배우자 나이 만 40세',
      '부부 평균 나이 만 40세',
    ],
    correctOption: '3',
    explanation: '정답은 ③ 부부 중 여성 배우자 나이 만 40세입니다!',
    mcNotes:
      '의외로 정확히 모르시는 분들이 많은 문제! 정답 공개 후 "아~ 여성 배우자 기준이었구나!" 반응이 나올 겁니다.',
  },
  {
    id: 'q4',
    kind: 'quiz',
    order: 11,
    partNumber: 4,
    totalInPart: 7,
    category: '목사님 TMI',
    question: '우리 교구 담당 목사님의 키는 몇 cm일까요?',
    options: ['168cm', '170cm', '173cm', '176cm'],
    correctOption: '2',
    explanation: '정답은 ② 170cm! 목사님을 사랑하는 마음으로 눈썰미를 발휘해 주셨나요?',
    mcNotes:
      '분위기 반전 웃음 퀴즈! 목사님을 잠깐 앞으로 모시거나 손 흔들어 주시면 현장이 빵 터집니다.',
  },
  {
    id: 'q5',
    kind: 'quiz',
    order: 12,
    partNumber: 5,
    totalInPart: 7,
    category: '우리 교구 리더',
    question: '우리 35교구 장로님 성함으로 올바른 조합은?',
    options: [
      '박해남, 김문수 장로님',
      '박해남, 김문일 장로님',
      '박하남, 김문일 장로님',
      '박해일, 김문남 장로님',
    ],
    correctOption: '2',
    explanation: '정답은 ② 박해남, 김문일 장로님! 늘 35교구를 위해 기도하고 섬겨주셔서 감사합니다.',
    mcNotes:
      '한 글자 차이 함정 보기! "평소에 장로님께 인사 잘 드렸다면 바로 맞히실 수 있습니다!"',
  },
  {
    id: 'q6',
    kind: 'quiz',
    order: 13,
    partNumber: 6,
    totalInPart: 7,
    category: '축하 소식',
    question: '우리 교구에서 가장 어린 아기는 태어난 지 얼마나 되었을까요?',
    options: ['생후 2주', '생후 1개월', '생후 2개월', '생후 3개월'],
    correctOption: '1',
    explanation:
      '정답은 ① 생후 2주! 11/30에 태어난 하유리 아기(6셀 박화원/하지우 성도님 가정) 진심으로 축하합니다!',
    mcNotes:
      '감동과 축하의 문제! 정답 공개 후 다 같이 6셀 박화원/하지우 성도님 가정과 하유리 아기를 위해 큰 박수를 보내주세요.',
  },
  {
    id: 'q7',
    kind: 'quiz',
    order: 14,
    partNumber: 7,
    totalInPart: 7,
    category: '말씀 결산',
    question:
      '9월부터 함께 한 말씀묵상은 성경 어느 권에서 시작해서 어느 권에서 끝났을까요?',
    options: [
      '사도행전 ~ 요한계시록',
      '로마서 ~ 히브리서',
      '로마서 ~ 유다서',
      '고린도전서 ~ 유다서',
    ],
    correctOption: '3',
    explanation:
      '정답은 ③ 로마서 ~ 유다서! 한 학기 동안 말씀으로 함께 걸어온 35교구 모든 지체분들 수고 많으셨습니다.',
    mcNotes:
      '대망의 마지막 14번 문제! 이 문제 마감 후 최종 1~10위와 1등이 결정됩니다. 긴장감을 높여주세요!',
  },
];

/**
 * 예비 문제 (필요 시 위 QUIZ_QUESTIONS 중 하나와 교체 가능):
 * - 총무권사님 성함은? 정답: 지상현 권사님
 * - 35교구 권사님, 안수집사님은 총 몇 분일까요? 정답: 24명
 */

export const ALL_QUESTIONS: GameQuestion[] = [
  ...BALANCE_QUESTIONS,
  ...QUIZ_QUESTIONS,
];

export const QUESTION_BY_ID: Record<string, GameQuestion> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);
