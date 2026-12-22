#!/bin/bash
# 씨앗을 바꿔가며 판을 뽑아 통에 모은다.  사용: engine/batch.sh <초> [시작씨앗]
cd "$(dirname "$0")/.."
BUDGET=${1:-540}; SEED=${2:-1}; S=$(date +%s)
while [ $(( $(date +%s)-S )) -lt $BUDGET ]; do
  SEED=$((SEED+1))
  SEED=$SEED timeout 200 node engine/make.js engine/zonepath.js 60 >/dev/null 2>&1
  timeout 200 node engine/make.js engine/fixzone.js >/dev/null 2>&1
  node engine/make.js engine/pool.js 2>&1 | tail -1
done
echo "씨앗 $SEED 까지 돌림 ($(( $(date +%s)-S ))초)"
