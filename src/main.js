import './style.css';

const app = document.getElementById('app');

// 封筒を作成ボタン
const createBtn = document.createElement('button');
createBtn.textContent = '封筒を作成';
app.appendChild(createBtn);

// 入力フォーム（非表示）
const inputContainer = document.createElement('div');
inputContainer.id = 'envelope-inputs';
inputContainer.style.display = 'none';

const nameInput = document.createElement('input');
nameInput.type = 'text';
nameInput.id = 'envelope-name-input';
nameInput.placeholder = '封筒名';
inputContainer.appendChild(nameInput);

const amountInput = document.createElement('input');
amountInput.type = 'number';
amountInput.id = 'envelope-amount-input';
amountInput.placeholder = '割り当て金額';
amountInput.min = '1';
inputContainer.appendChild(amountInput);

const addBtn = document.createElement('button');
addBtn.textContent = '追加';
addBtn.id = 'add-envelope-btn';
inputContainer.appendChild(addBtn);

app.appendChild(inputContainer);

// サマリーエリア（封筒一覧の上に配置）
const summaryArea = document.createElement('div');
summaryArea.id = 'summary-area';

const totalBalanceEl = document.createElement('p');
totalBalanceEl.id = 'total-balance';
summaryArea.appendChild(totalBalanceEl);

const totalIncomeEl = document.createElement('p');
totalIncomeEl.id = 'total-income';
summaryArea.appendChild(totalIncomeEl);

const unallocatedEl = document.createElement('p');
unallocatedEl.id = 'unallocated';
summaryArea.appendChild(unallocatedEl);

app.appendChild(summaryArea);

// 封筒一覧コンテナ
const envelopeListEl = document.createElement('div');
envelopeListEl.id = 'envelope-list';
app.appendChild(envelopeListEl);

// データ
let envelopes = [];

// 封筒データを読み込み
function loadEnvelopes() {
  const stored = localStorage.getItem('envelopes');
  if (stored) {
    try {
      envelopes = JSON.parse(stored);
    } catch (e) {
      envelopes = [];
    }
  } else {
    envelopes = [];
  }
}

// 封筒データを保存
function saveEnvelopes() {
  localStorage.setItem('envelopes', JSON.stringify(envelopes));
}

// サマリーを更新
function updateSummary() {
  const totalBalance = envelopes.reduce((sum, env) => sum + env.balance, 0);
  const totalAllocated = envelopes.reduce((sum, env) => sum + env.allocation, 0);
  // 現時点では総収入 = 割り当て合計と仮定（後日、別途総収入の入力欄などが追加されるまで未割り当ては0）
  const unallocated = totalAllocated - totalAllocated; // 0

  totalBalanceEl.textContent = `総残高: ¥${totalBalance.toLocaleString()}`;
  totalIncomeEl.textContent = `総収入（割り当て済）: ¥${totalAllocated.toLocaleString()}`;
  unallocatedEl.textContent = `未割り当て額: ¥${unallocated.toLocaleString()}`;
}

// 封筒一覧を描画
function renderEnvelopeList() {
  envelopeListEl.innerHTML = '';
  envelopes.forEach((env, index) => {
    const card = document.createElement('div');
    card.className = 'envelope-card';

    const nameEl = document.createElement('h3');
    nameEl.textContent = env.name;
    card.appendChild(nameEl);

    const allocationEl = document.createElement('p');
    allocationEl.textContent = `割り当て額: ¥${env.allocation.toLocaleString()}`;
    card.appendChild(allocationEl);

    const balanceEl = document.createElement('p');
    balanceEl.textContent = `残高: ¥${env.balance.toLocaleString()}`;
    if (env.balance < 0) {
      balanceEl.classList.add('negative');
    }
    card.appendChild(balanceEl);

    // 支出を記録ボタン（クラス record-expense を付与）
    const spendBtn = document.createElement('button');
    spendBtn.textContent = '支出を記録';
    spendBtn.className = 'record-expense';
    card.appendChild(spendBtn);

    // 支出入力ダイアログ（クラス expense-dialog）
    const dialog = document.createElement('div');
    dialog.className = 'expense-dialog';
    dialog.style.display = 'none';

    const expenseInputLocal = document.createElement('input');
    expenseInputLocal.type = 'number';
    expenseInputLocal.min = '1';
    expenseInputLocal.placeholder = '金額';

    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = '確定';
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'キャンセル';

    dialog.appendChild(expenseInputLocal);
    dialog.appendChild(confirmBtn);
    dialog.appendChild(cancelBtn);
    card.appendChild(dialog);

    // 支出を記録ボタンのクリック：全ダイアログを非表示にし、このダイアログのみ表示
    spendBtn.addEventListener('click', () => {
      document.querySelectorAll('.expense-dialog').forEach(d => {
        d.style.display = 'none';
      });
      dialog.style.display = 'block';
    });

    // 確定ボタン
    confirmBtn.addEventListener('click', () => {
      const amount = parseInt(expenseInputLocal.value, 10);
      if (isNaN(amount) || amount <= 0) {
        alert('正の金額を入力してください。');
        return;
      }
      envelopes[index].balance -= amount;
      saveEnvelopes();
      updateDisplay();
    });

    // キャンセルボタン
    cancelBtn.addEventListener('click', () => {
      dialog.style.display = 'none';
      expenseInputLocal.value = '';
    });

    envelopeListEl.appendChild(card);
  });
}

// 表示更新（合計 & 一覧）
function updateDisplay() {
  updateSummary();
  renderEnvelopeList();
}

// 追加ボタン処理
addBtn.addEventListener('click', () => {
  const name = nameInput.value.trim();
  const amount = parseInt(amountInput.value, 10);

  if (name === '' || isNaN(amount) || amount <= 0) {
    alert('封筒名と正の金額を入力してください。');
    return;
  }

  const newEnvelope = {
    name,
    allocation: amount,
    balance: amount, // 残高は割り当て額と同額で始まる
  };

  envelopes.push(newEnvelope);
  saveEnvelopes();
  updateDisplay();

  // 入力欄をクリア
  nameInput.value = '';
  amountInput.value = '';
});

// 封筒を作成ボタンで入力フォームの表示／非表示を切り替え
createBtn.addEventListener('click', () => {
  const isHidden = inputContainer.style.display === 'none';
  inputContainer.style.display = isHidden ? 'block' : 'none';
  if (isHidden) {
    createBtn.textContent = '入力欄を閉じる';
  } else {
    createBtn.textContent = '封筒を作成';
  }
});

// 初期化：データ読み込み → 表示
loadEnvelopes();
updateDisplay();
