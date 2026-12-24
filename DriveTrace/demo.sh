#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug
cmake --build build --parallel 2
(cd build && ctest -V)
./build/replay data/camera.csv data/gps.csv nearest 15
./build/trace data/incident.csv 3900 4100 4 scan
echo "See build/reports/summary.csv and build/reports/pressure.json"
