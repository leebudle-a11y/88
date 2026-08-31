/**
 * 학습지 만들어 킹 👑 - 수학 연산 학습지 생성 엔진 (app.js)
 * 사칙연산 수식 파서, 20문제 난수 생성기, 2열 10행 렌더러, 인쇄 제어
 */

// ==========================================================================
// 1. 상태 및 상수 정의
// ==========================================================================
const CIRCLED_NUMBERS = [
  '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩',
  '⑪', '⑫', '⑬', '⑭', '⑮', '⑯', '⑰', '⑱', '⑲', '⑳'
];

let currentConfig = {
  op: '*',
  leftDigits: 2,
  rightDigits: 1,
  leftExample: 34,
  rightExample: 3,
  description: '두 자리 수 × 한 자리 수 곱셈'
};

let currentProblems = [];

// ==========================================================================
// 2. DOM 요소 참조
// ==========================================================================
const formulaInput = document.getElementById('formulaInput');
const btnGenerate = document.getElementById('btnGenerate');
const btnRegenerate = document.getElementById('btnRegenerate');
const btnPrint = document.getElementById('btnPrint');
const btnToggleAnswer = document.getElementById('btnToggleAnswer');
const toggleAnswerText = document.getElementById('toggleAnswerText');
const assistantBubble = document.getElementById('assistantBubble');
const presetButtons = document.querySelectorAll('.preset-btn');

const wsTitleInput = document.getElementById('wsTitleInput');
const wsDateInput = document.getElementById('wsDateInput');
const displayWsTitle = document.getElementById('displayWsTitle');
const displayWsTitleAns = document.getElementById('displayWsTitleAns');
const displayDate = document.getElementById('displayDate');
const displayDateAns = document.getElementById('displayDateAns');
const displayAnsMeta = document.getElementById('displayAnsMeta');

const colLeftQuestion = document.getElementById('colLeftQuestion');
const colRightQuestion = document.getElementById('colRightQuestion');
const colLeftAnswer = document.getElementById('colLeftAnswer');
const colRightAnswer = document.getElementById('colRightAnswer');
const pageAnswer = document.getElementById('pageAnswer');

// ==========================================================================
// 3. 스마트 수식 파서 (Smart Expression Parser)
// ==========================================================================
function parseExpression(expr) {
  const cleanExpr = expr.replace(/\s+/g, '');
  
  // 연산자 매칭 (+, -, *, x, X, ×, /, ÷)
  const opMatch = cleanExpr.match(/[\+\-\*xX×\/\÷]/);
  
  if (!opMatch) {
    // 연산자가 없을 때 기본 덧셈 처리 시도
    return {
      success: false,
      message: '수식에 연산자(+, -, *, /)를 포함해 주세요! (예: 1+2, 34*3, 54-18)'
    };
  }

  const rawOp = opMatch[0];
  let standardOp = '+';
  let opSymbol = '+';

  if (rawOp === '+' ) { standardOp = '+'; opSymbol = '+'; }
  else if (rawOp === '-') { standardOp = '-'; opSymbol = '−'; }
  else if (['*', 'x', 'X', '×'].includes(rawOp)) { standardOp = '*'; opSymbol = '×'; }
  else if (['/', '÷'].includes(rawOp)) { standardOp = '/'; opSymbol = '÷'; }

  const parts = cleanExpr.split(rawOp);
  if (parts.length < 2 || !parts[0] || !parts[1]) {
    return {
      success: false,
      message: '수식 형식이 올바르지 않아요. (예: 1+2, 34*3 형식으로 적어주세요!)'
    };
  }

  const leftNum = parseInt(parts[0], 10);
  const rightNum = parseInt(parts[1], 10);

  if (isNaN(leftNum) || isNaN(rightNum)) {
    return {
      success: false,
      message: '숫자를 올바르게 입력해 주세요! (예: 25+18)'
    };
  }

  const leftDigits = Math.max(1, String(Math.abs(leftNum)).length);
  const rightDigits = Math.max(1, String(Math.abs(rightNum)).length);

  // 한국어 설명 텍스트 생성
  const digitNames = { 1: '한 자리 수', 2: '두 자리 수', 3: '세 자리 수', 4: '네 자리 수' };
  const opNames = { '+': '덧셈', '-': '뺄셈', '*': '곱셈', '/': '나눗셈' };

  const leftName = digitNames[leftDigits] || `${leftDigits}자리 수`;
  const rightName = digitNames[rightDigits] || `${rightDigits}자리 수`;
  const opName = opNames[standardOp] || '연산';

  const description = `${leftName} ${opSymbol} ${rightName} ${opName}`;

  return {
    success: true,
    op: standardOp,
    opSymbol: opSymbol,
    leftDigits: leftDigits,
    rightDigits: rightDigits,
    leftExample: leftNum,
    rightExample: rightNum,
    description: description
  };
}

// ==========================================================================
// 4. 무작위 문제 생성기 (20문제 생성 & 중복 방지)
// ==========================================================================
function getRangeForDigits(digits) {
  if (digits === 1) return { min: 1, max: 9 };
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  return { min, max };
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateProblems(config) {
  const problems = [];
  const visited = new Set();
  const maxAttempts = 500;
  let attempts = 0;

  const leftRange = getRangeForDigits(config.leftDigits);
  const rightRange = getRangeForDigits(config.rightDigits);

  while (problems.length < 20 && attempts < maxAttempts) {
    attempts++;
    let a, b, answer, formulaStr;

    if (config.op === '+') {
      a = getRandomInt(leftRange.min, leftRange.max);
      b = getRandomInt(rightRange.min, rightRange.max);
      answer = a + b;
      formulaStr = `${a} + ${b}`;
    } else if (config.op === '-') {
      // 음수 방지 (A >= B)
      a = getRandomInt(leftRange.min, leftRange.max);
      
      // B의 상한선은 a 또는 rightRange.max 중 작은 값
      const maxB = Math.min(a, rightRange.max);
      const minB = rightRange.min;
      
      if (minB > maxB) {
        // 자릿수 구조상 a가 너무 작으면 a를 키움
        a = getRandomInt(minB, leftRange.max);
        b = getRandomInt(minB, a);
      } else {
        b = getRandomInt(minB, maxB);
      }
      
      answer = a - b;
      formulaStr = `${a} − ${b}`;
    } else if (config.op === '*') {
      // 1자리수 곱셈일 때는 0과 1을 가급적 피함 (2~9 우선)
      const minA = (config.leftDigits === 1) ? 2 : leftRange.min;
      const minB = (config.rightDigits === 1) ? 2 : rightRange.min;
      
      a = getRandomInt(minA, leftRange.max);
      b = getRandomInt(minB, rightRange.max);
      answer = a * b;
      formulaStr = `${a} × ${b}`;
    } else if (config.op === '/') {
      // 초등 나눗셈: 나누어 떨어지는 문제 자동 생성 (Q * Divisor = A)
      const minDivisor = (config.rightDigits === 1) ? 2 : rightRange.min;
      b = getRandomInt(minDivisor, rightRange.max); // 나누는 수 (Divisor)
      
      // 몫(Q)의 범위 계산: A = Q * b 가 leftRange 내에 들어오도록
      const minQ = Math.max(1, Math.ceil(leftRange.min / b));
      const maxQ = Math.max(minQ, Math.floor(leftRange.max / b));
      
      const q = getRandomInt(minQ, maxQ);
      a = q * b;
      answer = q;
      formulaStr = `${a} ÷ ${b}`;
    }

    const problemKey = `${a}_${config.op}_${b}`;
    if (!visited.has(problemKey) && a !== undefined && b !== undefined) {
      visited.add(problemKey);
      problems.push({
        num: problems.length + 1,
        symbol: CIRCLED_NUMBERS[problems.length] || `(${problems.length + 1})`,
        a: a,
        b: b,
        opSymbol: config.opSymbol,
        formulaStr: formulaStr,
        answer: answer
      });
    }
  }

  // 혹시 20개가 안 채워졌다면 중복 허용하여 20개 맞춤
  while (problems.length < 20) {
    const clone = { ...problems[problems.length % Math.max(1, problems.length)] };
    clone.num = problems.length + 1;
    clone.symbol = CIRCLED_NUMBERS[problems.length] || `(${problems.length + 1})`;
    problems.push(clone);
  }

  return problems;
}

// ==========================================================================
// 5. 2열 10행 렌더러 (1~10번 왼쪽, 11~20번 오른쪽)
// ==========================================================================
function renderWorksheet(problems, config) {
  // 1. 헤더 텍스트 갱신
  const title = wsTitleInput.value.trim() || '수학 연산 쑥쑥 학습지';
  const dateStr = wsDateInput.value.trim() || '202 년   월   일';

  displayWsTitle.textContent = title;
  displayWsTitleAns.textContent = `${title} [정답]`;
  displayDate.textContent = dateStr;
  displayAnsMeta.textContent = `${config.description} (총 20문제)`;

  // 2. 컬럼별 컨테이너 초기화
  colLeftQuestion.innerHTML = '';
  colRightQuestion.innerHTML = '';
  colLeftAnswer.innerHTML = '';
  colRightAnswer.innerHTML = '';

  // 3. 20문제 분할 배치 (0~9: 왼쪽, 10~19: 오른쪽)
  problems.forEach((p, idx) => {
    // 학생용 문제 카드
    const qCard = document.createElement('div');
    qCard.className = 'problem-card';
    qCard.innerHTML = `
      <span class="p-number">${p.symbol}</span>
      <span class="p-formula">${p.formulaStr} ＝ </span>
      <span class="p-answer-space"></span>
    `;

    // 정답지 카드
    const aCard = document.createElement('div');
    aCard.className = 'problem-card';
    aCard.innerHTML = `
      <span class="p-number">${p.symbol}</span>
      <span class="p-formula">${p.formulaStr} ＝ <strong class="ans-text-highlight">${p.answer}</strong></span>
    `;

    if (idx < 10) {
      colLeftQuestion.appendChild(qCard);
      colLeftAnswer.appendChild(aCard);
    } else {
      colRightQuestion.appendChild(qCard);
      colRightAnswer.appendChild(aCard);
    }
  });
}

// ==========================================================================
// 6. 이벤트 핸들러 & 초기화
// ==========================================================================
function handleCreateWorksheet(showBubbleAlert = true) {
  const inputVal = formulaInput.value.trim();
  const parsed = parseExpression(inputVal);

  if (!parsed.success) {
    assistantBubble.innerHTML = `⚠️ ${parsed.message}`;
    return;
  }

  currentConfig = parsed;
  currentProblems = generateProblems(parsed);
  renderWorksheet(currentProblems, parsed);

  if (showBubbleAlert) {
    assistantBubble.innerHTML = `✨ <strong>${parsed.description}</strong> 문제 20개를 만들었어요! 아래 <strong>[인쇄하기]</strong> 버튼을 누르면 A4 2장(문제지+정답지)으로 바로 출력돼요! 🎉`;
  }
}

// 문제지 제목 / 날짜 실시간 반영
wsTitleInput.addEventListener('input', () => {
  displayWsTitle.textContent = wsTitleInput.value || '수학 연산 쑥쑥 학습지';
  displayWsTitleAns.textContent = `${wsTitleInput.value || '수학 연산 쑥쑥 학습지'} [정답]`;
});

wsDateInput.addEventListener('input', () => {
  displayDate.textContent = wsDateInput.value || '202 년   월   일';
});

// 생성 버튼 클릭 및 엔터키
btnGenerate.addEventListener('click', () => handleCreateWorksheet(true));
formulaInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    handleCreateWorksheet(true);
  }
});

// 새 문제로 다시 뽑기
btnRegenerate.addEventListener('click', () => {
  currentProblems = generateProblems(currentConfig);
  renderWorksheet(currentProblems, currentConfig);
  assistantBubble.innerHTML = `🔄 새로운 <strong>${currentConfig.description}</strong> 20문제를 다시 뽑았어요!`;
});

// 퀵 프리셋 버튼 클릭
presetButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    presetButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    formulaInput.value = btn.dataset.formula;
    handleCreateWorksheet(true);
  });
});

// 인쇄 버튼 클릭
btnPrint.addEventListener('click', () => {
  window.print();
});

// 정답지 미리보기 스크롤 토글
let isAnswerVisible = false;
btnToggleAnswer.addEventListener('click', () => {
  isAnswerVisible = !isAnswerVisible;
  if (isAnswerVisible) {
    pageAnswer.scrollIntoView({ behavior: 'smooth' });
    btnToggleAnswer.classList.add('active');
    toggleAnswerText.textContent = '문제지로 올라가기';
  } else {
    document.getElementById('pageQuestion').scrollIntoView({ behavior: 'smooth' });
    btnToggleAnswer.classList.remove('active');
    toggleAnswerText.textContent = '정답지 미리보기';
  }
});

// ==========================================================================
// 7. 페이지 로드 시 첫 실행
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  handleCreateWorksheet(false);
});
