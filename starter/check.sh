#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
g++ -std=c++17 tests.cpp -o tests
./tests
g++ -std=c++17 main.cpp -o replay
./replay camera.txt gps.txt > actual.txt
diff --strip-trailing-cr -u expected.txt actual.txt
echo "REPLAY OK"
