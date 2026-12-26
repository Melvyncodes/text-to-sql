import { compile, preview, sales } from './compiler.mjs';

const form = document.querySelector('form');
const output = document.querySelector('#response');
const status = document.querySelector('#status');
const sql = document.querySelector('#sql');
const table = document.querySelector('#preview');

function fillRows(body, rows, keys) {
  body.replaceChildren(...rows.map(record => {
    const row = document.createElement('tr');
    for (const key of keys) row.insertCell().textContent = record[key];
    return row;
  }));
}

function show(event) {
  event?.preventDefault();
  try {
    const plan = compile(form.elements.question.value);
    const rows = preview(plan);
    sql.textContent = plan.sql;
    document.querySelector('#parameters').textContent = 'Parameters: ' + JSON.stringify(plan.params);
    const keys = plan.group ? [plan.group, 'value'] : ['value'];
    const header = document.createElement('tr');
    for (const key of keys) {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = key === 'value' ? (plan.count ? 'Order count' : 'Total cents') : key;
      header.append(cell);
    }
    table.tHead.replaceChildren(header);
    fillRows(table.tBodies[0], rows, keys);
    table.hidden = rows.length === 0;
    document.querySelector('#no-rows').hidden = rows.length > 0;
    output.hidden = false;
    status.textContent = '';
  } catch (error) {
    status.textContent = error.message;
    output.hidden = true;
  }
}

for (const example of document.querySelectorAll('[data-question]')) {
  example.addEventListener('click', () => {
    form.elements.question.value = example.dataset.question;
    show();
  });
}
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(sql.textContent);
    status.textContent = 'SQL copied.';
  } catch {
    status.textContent = 'Clipboard access is unavailable. You can select the generated SQL and copy it.';
  }
});
form.addEventListener('submit', show);
fillRows(document.querySelector('#sample-rows'), sales, ['region', 'product', 'cents']);
show();

form.elements.question.addEventListener('input',()=>{
 output.hidden=true;
 status.textContent='Question changed. Translate to refresh the query and preview.';
});
