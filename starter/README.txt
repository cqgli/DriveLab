DriveLab | 多传感器日志回放
用编辑器打开解压目录，在此处打开终端。只改 replay.hpp 的三个 TODO。
数据约定：合法整数，单位毫秒，非负且升序。-1 为缺失。初始测试失败是预期现象。
任务 2：实现 match，在 PowerShell 中逐行运行
g++ -std=c++17 -static tests.cpp -o tests.exe
.\tests.exe match
任务 3：实现 read_times 和 replay，在 PowerShell 中运行
g++ -std=c++17 -static main.cpp -o replay.exe
.\replay.exe camera.txt gps.txt
任务 4：重新编译并执行所有测试
g++ -std=c++17 -static tests.cpp -o tests.exe
.\tests.exe
Linux 或 Git Bash 可在项目目录运行 bash check.sh
若使用 CMake 和 Ninja，可用以下命令代替上面的测试命令
cmake -S . -B build -G Ninja
cmake --build build
ctest --test-dir build -V
请先确认编译成功，再运行刚生成的程序。对照 expected.txt 查找错误。
这是离线练习，数据全为模拟，不用于实际车辆。
