# DriveTrace · 离线回放与故障诊断

## 复现 DT-040

运行 bash demo.sh 后，在同一工程目录执行下列命令。data/incident.csv 是与网页共用的 120 帧合成日志。每 100 ms 一帧，包含模拟车速、航向、距离与两列预置分类预测，没有真实摄像头、点云或模型推理。原始文件完整，故障由评测程序再注入。

    ./build/trace data/incident.csv 3900 4100 2 play
    python3 tools/incident.py ./build/replay drop 15
    python3 tools/incident.py ./build/replay drift 15

trace 按相机时间构建文件偏移索引，按闭区间输出原始行。scan 不等待，play 支持 0.5、1、2、4 倍速。暂停与拖动属于网页功能。索引在进程内，尚未做大文件持久化。

incident.py 接受 clean、drop、offset、drift。分别表示原始、移除 G40、定位加 20 ms 和第 i 帧加 floor(i/3) ms。输入阈值范围为 0 到 120 ms。结果在 build/reports 下。模型 A、B 的 TP/FP/FN 由原始行的预置标签独立统计。修改配对策略不改变预测。

分模块任务与验收详见 docs/roadmap.md。原有回放核心和 5 帧快速测试仍保留。
本包是教学参考实现，提供离线核心、模拟数据、TCP 回环样例、压测与回归工具。不能用于控制车辆。先独立完成任务，再与参考代码对照。

## 快速开始
在具备 Bash、CMake 3.16+、C++17 编译器、构建工具与 Python 3.9+ 的 Linux 目录解压，进入 DriveTrace 目录，运行 bash demo.sh。使用云端时可将压缩包拖入空白 Codespace 后解压。使用自己的账户并确认计算与存储额度。不要上传真实车辆数据。
若没有环境，先在网站代码台复制单文件练习，在 Programiz 中运行。

## 接口
./build/replay data/camera.csv data/gps.csv nearest 15
参数依次为相机文件、定位文件、策略、阈值毫秒、容量、模拟处理毫秒。前三个选项的默认值为 nearest、15 和相机行数加一。工作耗时默认 0。正值时模拟生产间隔 10 ms。index 为按序号对照，不使用阈值。past 禁止未来帧。nearest 等距离选较早，时间重复选首条，允许重复使用。
输入是无引号的两列 CSV，首行为 camera_id,time_ms 或 gps_id,time_ms。ID 为 1 至 48 个 ASCII 字母、数字、下划线或连字符，在单个输入内唯一。时间为相同原点的非负整数毫秒，最多 18 位，非递减。空流保留表头。
标准输出是逐帧 CSV，delta_ms 为定位减相机时间。未配对时定位三列留空。过载淘汰的相机不写结果行。标准错误为统计或诊断。输入及配置错误退出 2，计数不守恒退出 3。等待时间从推送前到弹出后，含入队同步开销。
回归入口为 tools/regression.py。build/reports/summary.csv 是按独立 ID 评测的表格。pressure.json 是 60 帧同负载容量对照，等待 P95 单位微秒。若未处理任何帧，P95 的占位 0 不能解读为零延迟。
## 修改顺序
1. 在 tests/unit.cpp 新增同差取晚的失败用例，再为 src/core.cpp 增加策略，保留原有行为。
2. 在 tools/regression.py 增加固定偏移与丢帧组合，记录预期 ID 列表。
3. 用 C++ poll 接收器替换 tools/tcp_demo.py 的 Python 示范，保持 CSV 契约。再接 ROS 2 时按话题导出相同接口。
4. 在 include/core.hpp 实现拒绝新帧的队列策略，比较丢弃对象和等待时间。
5. 把 ci.yml 作为示例复制到自己的 .github/workflows 目录再运行。工作流未在远端验证。
## 工程边界
内存中解析有限文件，回环测试只在本机。未实现真实车载网络、持久化服务、ROS 2 驱动或硬实时保证。生产接入还需资源上限、协议审查、故障恢复和目标环境测试。
