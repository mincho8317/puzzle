#!/bin/bash
# 긴 판(설비 5~6개)을 뽑아 통에 모은다.  사용: engine/batchlong.sh <초> <시작씨앗> [NC] [NAD]
cd "$(dirname "$0")/.."
BUDGET=${1:-500}; SEED=${2:-1}; NCV=${3:-5}; NADV=${4:-1}; S=$(date +%s)
while [ $(( $(date +%s)-S )) -lt $BUDGET ]; do
  SEED=$((SEED+1))
  SEED=$SEED NC=$NCV NAD=$NADV timeout 260 node engine/make.js engine/zonepath.js 150 >/dev/null 2>&1
  timeout 120 node engine/make.js engine/fixzone.js >/dev/null 2>&1
  node engine/make.js engine/pool.js 2>&1 | tail -1
done
