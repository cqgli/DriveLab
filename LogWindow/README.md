# LogWindow • C++17 车端日志切片与回归工具

接收有索引、含统计信息的未压缩 MCAP。按一个精确话题、半开纳秒区间提取，按 logTime 排序，保留同时间的不同消息。输出前对比话题、Schema、通道元信息、序号、两种时间、字节数和消息正文。适用于离线故障复盘和回归样本制作。LogWindow 是独立实现，未获上游或车企背书。

## 第一次运行

源码包在本目录构建。需 CMake 3.16+、C++17、Python 3.9+ 和 Ninja。Windows 使用 MinGW g++，Linux 使用 GCC。包内依赖已齐。在本目录运行，Windows PowerShell 可给命令前加 ./ 和可执行文件加 .exe，Linux 根据环境用 python3。

    cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=MinSizeRel
    cmake --build build -j 2
    ./build/baseline fixtures/TenMessages.mcap
    ./build/migrated fixtures/TenMessages.mcap
    ./build/logwindow info fixtures/TenMessages.mcap
    ./build/logwindow clip fixtures/TenMessages.mcap slice.mcap example 2 5
    ./build/logwindow info slice.mcap
    python tools/verify.py build

在自己构建的目录执行 ctest --test-dir build --output-on-failure（较旧 CMake 进入 build 后执行 ctest --output-on-failure）。预编译包请直接用 verify.py。二次执行切片请更换输出名。Windows 预编译版无需编译器，Python 仅用于测试和导出报告。

## 先改测试

1. tests/compare.cpp 对照旧版和新版。区间 [9,2) 旧版零条无回调，新版零条一次回调且状态为 InvalidMessageReadOptions。改成 [6,7) 再跑两个程序，应该都是合法空结果。恢复改动后再跑回归。
2. tests/contracts.py 添加 [1,4) 的断言，文件时间顺序为 0,2,1,3,3,5,4,7,8,9。验证两个 3 都保留。把 src/main.cpp 的 endingBefore 故意替换成 endingAt，保存失败输出，再恢复。不要在 vendor 中改上游测试来通过。
3. 自己新增可选参数 --closed-end。先定义 [3,3]、右边界最大整数和反向区间的预期，再同时修改参数检查、读取条件和结果检查。不能用 end+1 处理最大值。默认模式仍须通过已有测试。
4. 在独立分支完成代码评审材料，附输入、旧行为、新行为、自动化报告、回滚方法。上游已合并的变更不能算自己的贡献。

## KITTI 真实轨迹

从 https://www.cvlibs.net/datasets/kitti/eval_odometry.php 按数据集条款获取 odometry ground truth poses。原始数据不随包分发。将 dataset/poses/00.txt 作为参数，12 列为行主序 3×4 位姿，按行号合成 100 ms 时间轴。输出 JSON 数值数组，不是 ROS 2 CDR。无实车时间或传感器同步结论。

    ./build/logwindow ingest dataset/poses/00.txt poses.mcap
    ./build/logwindow clip poses.mcap fault.mcap /kitti/pose 3900000000 4100000000
    python tools/verify.py build dataset/poses/00.txt

verified.json 是本次 Windows x64 参考实测。build/report.json 由你自己运行生成。位姿内容哈希用于区分版本，报告不包含原始位姿。19 个上游用例中含 4 个时间和状态重点用例。关闭了 Zstd、LZ4，排除上游 2 GiB 大文件测试。未执行上游完整 CI。

## 运行契约

成功 0，参数错误 2，文件、格式或校验失败 3，无匹配 4。默认 [start,stop)，要求 start < stop。时间单位为纳秒。输出目录须支持硬链接并可写。先在同目录建立 .partial 暂存，写后复读通过才创建目标硬链接，普通异常清理暂存，拒绝覆盖。进程强杀后可能留下暂存目录，请人工确认。无断电持久性保证。只处理可信本地文件，测试的截断情形为尾部截断。仅复制选中消息及关联 Schema 和 Channel，不保留附件、独立元数据记录或空频道。此工具不承担车辆控制、录制服务和全文件完整性鉴定。

## 来源

* https://github.com/foxglove/mcap/tree/9b4d3e36c7f7742541df33e0cff35c95de6af2a1/cpp/mcap 和 https://github.com/foxglove/mcap/tree/1420296ffcfdcde4b6894c0c1aba0ad083f93dde/cpp/mcap 分别在 vendor/current 和 vendor/previous，MIT。前者附同一版本 cpp/test/unit_tests.cpp 原文件。
* fixtures/TenMessages.mcap 来自前一链接对应仓库的 tests/conformance/data/TenMessages/TenMessages-ch-chx-mx-rch-rsh-st-sum.mcap，按 Git LFS SHA-256 验证，许可见 vendor/current/LICENSE。
* https://github.com/catchorg/Catch2/tree/v2.13.8 的单头文件及许可位于 vendor/catch2。CMake 直接构建未压缩目标，免去 Conan 安装。
* https://github.com/foxglove/mcap/pull/1805 和 https://github.com/foxglove/mcap/pull/1865 是已合并的上游历史变更。工具和课程均非官方产品。

