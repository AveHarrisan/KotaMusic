'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function report(log) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kotamusic-report-'));
  const input = path.join(dir, 'build.log');
  const output = path.join(dir, 'output');
  fs.writeFileSync(input, log);
  execFileSync('bash', [path.join(__dirname, '../scripts/build-failure-report.sh'), input], {
    env: { ...process.env, GITHUB_OUTPUT: output },
  });
  return fs.readFileSync(output, 'utf8');
}

test('уведомление получает версию клиента и причину сбоя из журнала', () => {
  const output = report('Клиент Яндекс Музыки: 5.133.2 (linux)\n  ✗ settings-ui: точка врезки не найдена\nСборка не удалась: Не применились патчи: settings-ui.\n');
  assert.match(output, /Клиент Яндекс Музыки: 5\.133\.2/);
  assert.match(output, /✗ settings-ui: точка врезки не найдена/);
  assert.match(output, /Сборка не удалась:/);
  assert.match(output, /network_failure=false/);
});

test('сетевой сбой распознаётся, а пустой журнал даёт ссылку на прогон', () => {
  assert.match(report('Сборка не удалась: Сбой сети до раздачи Яндекса'), /network_failure=true/);
  assert.match(report(''), /Подробности сбоя доступны в журнале прогона/);
});
