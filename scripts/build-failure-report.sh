#!/usr/bin/env bash
set -euo pipefail

log=$1
if [[ -f "$log" ]]; then
  details=$(grep -E '^ *([# ]*Клиент Яндекс Музыки:|Сборка не удалась:|✗|not ok|The input did not match|Error: )' "$log" |
    sed -E 's/^ +//; s/\. Input:$//' | cut -c1-300 | sort -u | head -20 || true)
else
  details=''
fi
if [[ -z "$details" ]]; then
  details='Подробности сбоя доступны в журнале прогона.'
fi
network_failure=false
if [[ -f "$log" ]] && grep -q 'Сбой сети до раздачи Яндекса' "$log"; then
  network_failure=true
fi
marker="KOTAMUSIC_$(cat /proc/sys/kernel/random/uuid)"
{
  printf 'details<<%s\n%s\n%s\n' "$marker" "$details" "$marker"
  printf 'network_failure=%s\n' "$network_failure"
} >> "$GITHUB_OUTPUT"
