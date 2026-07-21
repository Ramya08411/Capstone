const resultEl = document.getElementById('result');
const historyEl = document.getElementById('history');

let current = '0';
let previous = null;
let operator = null;
let justEvaluated = false;

function updateScreen() {
  resultEl.textContent = current;
  historyEl.textContent = previous !== null ? `${previous} ${operator}` : '\u00A0';
}

function inputNumber(num) {
  if (justEvaluated) {
    current = num;
    justEvaluated = false;
  } else {
    current = current === '0' ? num : current + num;
  }
  if (current.replace('-', '').length > 12) return;
  updateScreen();
}

function inputDecimal() {
  if (justEvaluated) {
    current = '0';
    justEvaluated = false;
  }
  if (!current.includes('.')) current += '.';
  updateScreen();
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  justEvaluated = false;
  updateScreen();
}

function negate() {
  current = (parseFloat(current) * -1).toString();
  updateScreen();
}

function percent() {
  current = (parseFloat(current) / 100).toString();
  updateScreen();
}

function compute(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function chooseOperator(op) {
  if (operator && previous !== null && !justEvaluated) {
    current = trimResult(compute(previous, current, operator));
  }
  previous = current;
  operator = op;
  justEvaluated = true;
  updateScreen();
}

function equals() {
  if (operator === null || previous === null) return;
  const value = compute(previous, current, operator);
  current = trimResult(value);
  previous = null;
  operator = null;
  justEvaluated = true;
  updateScreen();
}

function trimResult(value) {
  if (Number.isNaN(value)) return 'Error';
  let str = value.toString();
  if (str.includes('.') && str.length > 12) {
    str = parseFloat(value.toFixed(8)).toString();
  }
  return str;
}

document.querySelectorAll('.key').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    if (action === 'num') inputNumber(btn.dataset.num);
    else if (action === 'decimal') inputDecimal();
    else if (action === 'clear') clearAll();
    else if (action === 'negate') negate();
    else if (action === 'percent') percent();
    else if (action === 'op') chooseOperator(btn.dataset.op);
    else if (action === 'equals') equals();
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') inputNumber(e.key);
  else if (e.key === '.') inputDecimal();
  else if (e.key === '+') chooseOperator('+');
  else if (e.key === '-') chooseOperator('−');
  else if (e.key === '*') chooseOperator('×');
  else if (e.key === '/') { e.preventDefault(); chooseOperator('÷'); }
  else if (e.key === 'Enter' || e.key === '=') equals();
  else if (e.key === 'Escape') clearAll();
  else if (e.key === 'Backspace') {
    current = current.length > 1 ? current.slice(0, -1) : '0';
    updateScreen();
  }
});