import './style.css';

const app = document.getElementById('app');

// 総収入表示エリア
const totalIncomeEl = document.createElement('div');
totalIncomeEl.id = 'total-income';
totalIncomeEl.textContent = '総収入: ¥0';
app.appendChild(totalIncomeEl);

// 封筒を作成ボタン
const createBtn = document.createElement('button');
createBtn.textContent = '封筒を作成';
createBtn.addEventListener('click', () => {
  console.log('封筒を作成がクリックされました');
  // TODO: 封筒作成ロジックを実装
});
app.appendChild(createBtn);
