const lib={
vector:['黑马 C++ · P185–188','https://www.bilibili.com/video/BV1et411b73Z?p=185','看 vector 存放数据、遍历容器，能读懂 Times 就停。'],
file:['黑马 C++ · 文件操作','https://www.bilibili.com/video/BV1et411b73Z?p=147','定位到文本文件的读写，先试着读出一行数字。'],
template:['黑马 C++ · P167–169','https://www.bilibili.com/video/BV1et411b73Z?p=167','把同一份队列逻辑用于两种消息时，再看函数模板的类型推导。类模板从 P174 接着看。'],
linux:['韦东山 · Linux 应用开发','https://www.bilibili.com/video/BV1kk4y117Tu/',''],
cmake:['CMake 官方教程','https://cmake.org/cmake/help/latest/guide/tutorial/','只做可执行目标、库、测试三个练习。'],
shell:['MIT · Shell 工具与脚本','https://missing.csail.mit.edu/2020/shell-tools/','只看参数、引号、重定向、退出状态。'],
git:['Pro Git 中文版','https://git-scm.com/book/zh/v2','第 2 章看记录变更、查看历史、打标签。'],
debug:['MIT · 调试与性能分析','https://missing.csail.mit.edu/2020/debugging-profiling/','看调试器与性能测量部分。'],
csv:['Python · CSV 文件读写','https://docs.python.org/3/library/csv.html','用 DictReader 按列名读取，writer 输出逐帧对照表。'],
kitti:['KITTI Raw · 官方数据集','https://www.cvlibs.net/datasets/kitti/raw_data.php','先读 synced 与 unsynced 的差异。选一段短场景的 synced+rectified 数据，下载可能需要登录。'],
raii:['LearnCpp · 现代 C++','https://www.learncpp.com/','搜 move semantics、RAII 和 std::unique_ptr，关注对象移动后谁释放资源。'],
thread:['C++ · 条件变量','https://en.cppreference.com/w/cpp/thread/condition_variable.html','看带谓词的 wait 示例，分清锁、条件、通知。'],
ros:['ROS 2 Jazzy · 安装','https://docs.ros.org/en/jazzy/Installation/Ubuntu-Install-Debs.html','对照 Ubuntu 24.04 的二进制安装步骤。在已有环境上沿用对应发行版的文档。'],
pub:['ROS 2 · C++ 发布与订阅','https://docs.ros.org/en/jazzy/Tutorials/Beginner-Client-Libraries/Writing-A-Simple-Cpp-Publisher-And-Subscriber.html','跑通最小发布端和订阅端，找到消息字段与回调函数。'],
bag:['ROS 2 · 录制与播放','https://docs.ros.org/en/jazzy/Tutorials/Beginner-CLI-Tools/Recording-And-Playing-Back-Data/Recording-And-Playing-Back-Data.html','只看录制指定话题、检查内容、回放三个操作。'],
source:['GitHub · rosbag2','https://github.com/ros2/rosbag2/tree/jazzy/rosbag2_transport/src/rosbag2_transport','找 player.cpp 的播放控制路径。对照安装版本阅读，不要求从头构建 ROS。'],
ci:['GitHub Actions · 官方指南','https://docs.github.com/zh/actions','看快速入门中的触发条件、工作目录和失败状态。'],
docker:['Docker · 入门','https://docs.docker.com/get-started/','仅在他人机器无法复现时，学习镜像构建和只读数据挂载。'],
driver:['韦东山 · Linux 驱动基础','https://www.bilibili.com/video/BV14f4y1Q7ti/','按模块、字符设备、阻塞与 poll、设备树、GPIO、中断的顺序选看。'],
kbuild:['Linux · 外部模块构建','https://docs.kernel.org/kbuild/modules.html','看 Kbuild 文件与匹配内核构建目录的要求。'],
pi:['树莓派 · 内核文档','https://www.raspberrypi.com/documentation/computers/linux_kernel.html','核对板型、架构与内核版本，在板上构建最小模块。'],
gpio:['Linux · GPIO 描述符','https://docs.kernel.org/driver-api/gpio/consumer.html','外接事件源时查资源获取、方向和中断映射。'],
can:['Linux 内核 · SocketCAN','https://docs.kernel.org/networking/can.html','只看虚拟 CAN、原始套接字及过滤器。'],
canutils:['GitHub · can-utils','https://github.com/linux-can/can-utils','只在本机 vcan0 上用 candump 与 cansend 生成可复现样例。'],
np:['NumPy · 数组入门','https://numpy.org/doc/stable/user/absolute_beginners.html','看 shape、dtype、切片和维度重排。'],
torch:['PyTorch · 导出 ONNX','https://docs.pytorch.org/tutorials/beginner/onnx/export_simple_model_to_onnx_tutorial.html','跟做小模型的导出与输出比较。'],
ort:['ONNX Runtime · Python','https://onnxruntime.ai/docs/get-started/with-python.html','从 CPU 推理开始，找到模型输入名与输出数组。']
};
// 每个小任务依次包含产物、操作、验收条件和检查提示。
const route=[
{
title:'多传感器日志回放',skills:'C++ · vector · 文件读取',hours:'3–5',file:'replay.hpp',in:'网页模拟数据与项目包',out:'一个能对齐两路时间戳的 C++ 程序',desc:'GPS 丢一条记录之后，怎样让下一帧重新对齐？',refs:['vector','file'],
steps:tasks.map(t=>[t[0]]),proof:'保存修改后的 replay.hpp 和 12 项测试的真实输出。能解释同差取早、超限拒绝和允许复用。'
},
{
title:'一键回归测试工具',skills:'Linux · Shell · Git · CMake · GDB',hours:'5–8',file:'run.sh + CMakeLists.txt',in:'回放器和 tests.cpp',out:'一条命令重建项目、比对输出、报告失败',desc:'换到干净目录后，如何证明这版还可以运行？',refs:[['linux','按目录找 GCC、Makefile 与调试。会区分编译、链接和运行错误即可。'],'cmake','shell','git','debug'],
steps:[
['在 Linux 里重建','将解压目录复制到自己的 Linux 或 WSL 工作目录。确认 g++、cmake、git、gdb 可用。先读自带 CMakeLists.txt，找出两个可执行目标，再在新目录构建。','保留第一次成功构建的命令、编译器版本和 12/12 输出。','在自己的练习仓库提交基线。只提交源码与小样本，构建文件留在仓库外。','cmake -S . -B build-lab -DCMAKE_BUILD_TYPE=Debug\ncmake --build build-lab\nctest --test-dir build-lab -V'],
['写一个能报错的脚本','先运行包里的 check.sh。新建 run.sh，依次完成上一步的构建、CTest、执行 replay 以及比较 expected.txt。用引号包裹参数，样例路径从脚本参数获取。','正常返回 0。将期望文件副本的第三行改成 301，脚本应在比较环节返回非零。另测缺文件和带空格的路径。','把 stdout 留给结果，stderr 留给报错。确认程序失败时不会继续对比上次的旧文件。','./build-lab/replay camera.txt gps.txt > build-lab/actual.txt\ndiff -u expected.txt build-lab/actual.txt'],
['定位一次真实失败','在练习分支把边界条件从允许等于改成拒绝等于，运行测试。对 Debug 构建的 tests 设置 match 断点，停在 camera 为 100 的边界用例，查看候选时间和 limit。','保存失败用例、变量值、修复前后两次输出和 git diff。修复后在第二个新目录重建。','如果断点不触发，检查编译目标、调试符号和运行的文件是否一致。','gdb ./build-lab/tests\n# 以下在 GDB 中输入\nbreak match if camera == 100\nrun match\nprint limit\nprint gps\nnext']
],proof:'运行脚本、故障复盘、可重建的 Git 提交。下一阶段复用脚本批量运行场景。'
},
{
title:'真实日志与故障评测器',skills:'Python · CSV · KITTI · 时间戳',hours:'8–12',file:'convert.py + evaluate.py',in:'回放器的命令行程序和测试脚本',out:'一份能复现丢帧、偏移和误配的对照报告',desc:'配上的帧更多，就一定更准确吗？',refs:['csv','kitti'],
steps:[
['先写一份独立答案','下载本阶段样例。truth.csv 保留原始帧 ID 对应关系，gps.csv 故意删掉 G2。先手算按序号与最近时间两种结果，再写 Python 读取输入，生成回放器所需的两个纯数字文件。','按序号应为 2 正确、2 错配、1 缺失。最近时间在 15 ms 下应为 4 正确、0 错配、1 缺失。','按相机 ID 对比预存的定位 ID。参考答案不能调用自己的匹配函数。时间戳重复时让程序输出行号或 ID。'],
['批跑四种故障','保留一份正常输入，复制出删帧、定位整体加 20 ms、相邻记录乱序三组。把阈值改成可配置参数，在 1、15、120 ms 下分别运行。乱序先拒绝并报行号，或携带 ID 排序后再匹配。','每次记录配置、匹配策略、正确数、误配数、缺失数。三项之和等于相机帧数。单独列出拒绝的坏文件。','给删帧组再加 20 ms，在 120 ms 下重跑。200 ms 会被错误填充，不能只比较成功匹配数。'],
['替换成真实短序列','在 KITTI Raw 同一段同步数据中，读取 image_02 与 oxts 的 timestamps.txt，各取前 100 条。用同一时间原点转为相对毫秒，保留原始索引与亚毫秒值，核对时钟后再注入删除。','写清序列名称、同步版本、起点、单位、舍入规则和被删 ID。输出逐帧 CSV 与一页策略对照。暂时无法下载时用模拟样本完成前两步，在报告标明真实数据待补。','两路分别减自己的首帧会掩盖固定偏移。同步数据的对应索引只用于本次受控实验，不能套到未同步数据。']
],proof:'提交样本转换器、故障清单和对照报告。做到这里就可以准备回放评测类实习演示。',sample:['dataset.csv','gps.csv','truth.csv']
},
{
title:'Linux 传感器采集服务',skills:'TCP · poll · 文件描述符 · RAII',hours:'9–14',file:'sender.cpp + receiver.cpp',in:'评测器的带 ID 时间序列',out:'本机 TCP 采集器，断连后可恢复回放',desc:'一条消息分三次到达，接收端会多算几帧？',refs:[['linux','选 04 文件 I/O、08 网络编程，再找阻塞与 poll。只做一个本机客户端。'],'raii','debug'],
steps:[
['让文件和网络共用解析器','约定每条记录为 ID、逗号、非负毫秒和换行符。写 feed(bytes)，保留上次未结束的尾部。先把样例按 chunks.txt 给出的边界分段喂入，再一次性喂入。','两种喂法均解析出 G0、G1、G3、G4。末尾半行要报残缺，单行超过 256 字节要拒绝。','分隔符可能恰好落在下一块。每处理一条后继续找下一条，直到只剩半行。'],
['接上本机 TCP','在 127.0.0.1 启动单客户端接收端。发送端从样例读取，分别做拆开发送和连续发送。接收端用 poll 等待，区分超时、读到字节、EOF 和错误。','同一数据经网络与文件产生完全相同的 CSV。发送端停顿 2 秒时有超时记录，断开后接收端能等待下一次连接。','一次发送和一次接收没有一一对应关系。分开测试部分发送、部分读取，重连时清理旧连接尾部。'],
['让资源自动释放','封装一个只允许移动的 ScopedFd。默认值 -1，析构只关闭拥有的有效描述符。验证正常退出、提前返回、移动与重连。','连续连接断开 30 次。记录开始和结束时进程持有的描述符数量，稳定后没有持续增长。','文件描述符 0 也有效。移动后把原对象置空，避免同一描述符被关两次。']
],proof:'一份协议说明、分块测试和断连恢复日志。把解析后的消息作为多线程队列的生产者输入。',sample:['chunks.txt','gps.csv']
},
{
title:'低延迟多线程回放引擎',skills:'现代 C++ · 线程 · 有界队列 · 性能',hours:'10–16',file:'queue.hpp + benchmark.cpp',in:'采集服务的消息流和故障评测脚本',out:'可停止的回放流水线和积压对照图',desc:'处理端变慢后，选择保留每一帧，还是优先更新鲜的数据？',refs:[['linux','看 09 多线程，重点是互斥、条件变量和退出顺序。'],'thread','template','debug'],
steps:[
['先在单线程里定义队列','用 deque 保存 Frame{id, capture_ms, enqueue_time}。容量定为 3，先实现满时丢最旧、关闭后拒绝写入。输入 0 到 4，暂时不启动消费者。','依次取出 2、3、4，丢弃 2 条。关闭后能排空，再取立即结束。','先让具体类型通过测试。增加第二种消息时才提取队列模板。'],
['安全地启动与关闭','一个线程读输入，另一个处理消息。用同一把锁保护队列和关闭标记，带谓词等待。关闭时唤醒所有等待者，依次 join 后才销毁共享对象。','测空队列关闭、满队列停止、消费者报错、正常排空。每种重复 10 次，记录是否挂起以及最终帧数。','等待条件要覆盖关闭状态。处理消息和休眠都放在锁外，异常路径也要通知另一端退出。'],
['比较两种积压策略','先离线读入 300 帧。生产端每 10 ms 推送一次，消费端每帧模拟 25 ms 工作。用相同输入分别测保留全部与容量 3 丢旧帧。用单调时钟记入队到开始处理的等待时间。','输出处理数、丢弃数、队列峰值、P50、P95。排空后处理数加丢弃数等于 300。有界版本峰值不超过 3。','对已处理帧的等待时间升序排序，P95 取第 ceil(0.95×N) 项，N 为 0 时记为无数据。不能只报延迟而省略丢帧。']
],proof:'交付包含测试的队列、原始计时和同配置对照表。保留离线模式作为 ROS 2 接入后的基准。'
},
{
title:'ROS 2 录制与回灌系统',skills:'ROS 2 · C++ 节点 · rosbag2',hours:'8–14',file:'replay_bridge + audit_node',in:'故障评测的两路日志和多线程处理模块',out:'可重复播放的 bag 与跨路诊断报告',desc:'同一段传感器记录回放两次，诊断结果会变化吗？',refs:['ros','pub','bag','source'],
steps:[
['把文件变成两个话题','建议使用 Ubuntu 24.04 与 ROS 2 Jazzy，已有其他发行版时查匹配版本。先跑最小发布订阅示例，再写两个话题 /lab/camera 与 /lab/gps，消息保留原始 ID 和采集毫秒。','在订阅端收到 5 条相机、4 条定位。原始采集时间与回调到达时间分列保存。','先用简单字符串承载 ID 和时间。若收不到数据，逐项检查环境、话题类型、域和 QoS。'],
['录制并回放','先启动录制器和诊断订阅者，确认发现话题后再发送样本。停止录制并检查消息数量。关闭原发布者，使用录制文件再次喂给诊断节点。','保存 bag 信息和两次导出记录。两路数量、ID 集合与采集时间应一致。','不要把播放时刻替换成采集时刻。短序列可能在订阅建立前已经发完，先检查发现顺序。'],
['定位差异来源','取两次导出文件，按流和原始帧 ID 整理，离线调用 日志评测器。再以另一播放速度重试。读 rosbag2 播放器源码，记录播放控制与自己的诊断模块各负责什么。','相同采集记录在相同规则下，离线结果一致。若线上有差异，列出具体丢失 ID、接收时刻和队列峰值。','先关闭丢旧策略做基线，再打开策略测过载。录制顺序、回调顺序和采集顺序需要分别记录。']
],proof:'提供短 bag 的生成方法、两份诊断结果和一个可复现的失败场景。'
},
{
title:'智驾回放诊断工作台',skills:'系统集成 · CI · 项目交付',hours:'6–10',file:'demo.sh + report.md',in:'前面各训练的程序、测试、数据与测量结果',out:'能在新环境复现的实习作品',desc:'让另一位开发者在干净环境里复现一次问题并验证修复。',refs:['git','ci','docker'],
steps:[
['统一输入和命令','整理 core、adapters、tests、tools、docs 五个目录。保留无 ROS 的最小入口。用 demo.sh 选择模拟文件、TCP 或 bag 导出记录，统一输出逐帧 CSV。','从新目录按 README 跑通模拟样本。依赖缺失时只提示对应适配器，文件模式仍能工作。','不要提交构建目录、受限制的原始数据和个人路径。把真实序列获取方式和转换命令写进文档。'],
['设置一次自动回归','让 CI 在提交后构建核心程序、执行 12 项测试、运行删帧与偏移场景并保存报告。先让同一脚本在本地通过，再放入工作流。','提交一个故意改错的期望值，确认失败。修复后保留前后两次日志。尚未上云时只写本地验证。','确保脚本把测试的非零退出状态传给 CI。硬件与 ROS 实验独立列出，不假装云端已跑过。'],
['做一次三分钟演示','第一分钟复现序号错配，第二分钟展示修改与故障对照，最后一分钟说明积压、丢帧及测量边界。补一张数据流图和一张指标表。','每个数字能追溯到样本、配置、版本与原始输出。能解释为何允许复用、何时不能使用未来帧、如何安全退出。','回放评测岗展示回归报告，系统软件岗展示队列与通信，集成岗展示 bag 复现。只写自己实测过的结论。']
],proof:'把干净构建、故障复现、对照报告、演示录屏固定到同一个版本。按目标岗位补一条下方支线。',sample:['report.md']
},
{
title:'树莓派 4B 事件采集驱动',skills:'C · Linux 驱动 · 设备树 · GPIO',hours:'14–24',file:'event_drv.c + device_reader.cpp',in:'完成 TCP 采集后，复用其超时与重连逻辑',out:'从内核事件到用户态日志的完整链路',desc:'设备没出数据时，如何分清是驱动、应用还是缓冲区的问题？',refs:['driver','pi','kbuild','gpio'],
steps:[
['先让虚拟模块可重复装卸','在树莓派 4B 的本地测试系统记录内核版本、架构、编译器和匹配的构建目录。用 C 做仅带初始化和退出日志的外部模块。','在可恢复的测试环境构建并完成两次加载、卸载，保存内核日志。版本不匹配时停下核对构建环境。','在目标板上构建。课程开发板的引脚、地址和设备树不能直接套用。'],
['交付一个虚拟字符设备','定义固定长度的序号与时间记录。先用用户态写入模拟事件，再实现阻塞读取、非阻塞空读和 poll 通知，给队列设置容量。','空读不忙等，写入后能唤醒。测试队列满、两个读端竞争、关闭后重新打开。输出计数能对上。','先约定多读端是竞争消费还是广播。分清用户地址与内核缓冲区，错误路径也释放资源。'],
['接到现有回放器','用 C++ 读取设备，转换成与采集服务相同的 CSV，记录事件时间和读取时间。具备匹配外设后再根据树莓派文档接设备树与 GPIO 中断，增加消抖对照。','用 20 条虚拟事件跑通回放。真机物理输入另验收，记录原始中断数、过滤后事件数和用户态收到数。','只完成虚拟设备就明确标注虚拟实验。写出事件源、缓存、唤醒和用户态四处检查点。']
],proof:'一份驱动源码、用户态采集器与丢事件排障记录。物理接入按实际完成范围单独标明。'
},
{
title:'虚拟 CAN 车速记录器',skills:'SocketCAN · 位运算 · 时间对齐',hours:'5–8',file:'can_reader.cpp',in:'完成 TCP 采集后，增加一种本机消息源',out:'可与相机帧对齐的模拟车速曲线',desc:'同一组字节，换一种字节序读出来为什么不一样？',refs:['can','canutils'],
steps:[
['定义模拟协议','只使用隔离的本机虚拟接口 vcan0 或下载的文本样本。自定义标准 ID 0x123，前两个字节按小端无符号数解析，比例为 0.01 km/h。','样例 10 0E 的原始整数为 3600，对应 36 km/h。忽略其他 ID，记录长度不足的帧。','先用纸算出低字节加上高字节乘 256。该协议只用于练习。'],
['接收并保存','按内核文档创建虚拟接口。用 can-utils 在 vcan0 产生样例，先用 candump 对照，再让 C++ 接收器筛选帧并记录时间、ID、字节和速度。','相同输入下文本与虚拟接口的有效帧数、速度值一致。无虚拟接口时先把文件解析部分做完。','时间戳尽量在接收入口获取。不能把两次不同运行的绝对时间当作同一时钟。'],
['新增只用过去的策略','用样例里的相对时间对齐 回放器的相机帧。每帧只能选择不晚于它的最近车速，最大允许间隔 100 ms。','0 ms 无可用值，100 ms 取 80 ms 对应的 36 km/h，200 ms 取 180 ms 对应的 50 km/h。','把最近时间和只用过去两列并排，指出哪一帧原本会误用未来数据。']
],proof:'交付协议、解码测试和时序对照。全程仅用模拟数据，不接实车。',sample:['can.csv']
},
{
title:'视觉模型部署与误差分析',skills:'NumPy · PyTorch · ONNX Runtime',hours:'10–16',file:'infer.py + compare.py',in:'完成故障评测后，复用帧 ID 和评测报告',out:'同一输入在两套推理环境的误差与耗时表',desc:'模型换了运行环境，怎样确认精度和耗时变化来自哪里？',refs:['np','torch','ort'],
steps:[
['固定一份模型输入','先跟官方教程用小模型跑 CPU。再取有使用权的一段短视频，固定帧序、分辨率、通道顺序、归一化与批次维度。保存输入数组和帧 ID。','重复读取两次，形状、类型、帧 ID 与数值一致。记录第一帧各通道的最小和最大值。','先用同一个已预处理数组做比较，避免把解码差异误认为模型误差。'],
['导出并逐项核对','切到评估模式，记录模型版本。按教程导出 ONNX，使用 CPU 推理同一批数组。比较输出形状与逐元素绝对误差，再比较分类结果。','报告样本数、最大与平均绝对误差、类别一致率。人为交换输入通道做反例，找到首个差异环节。','阈值按任务与精度预先设定。不能仅凭 top-1 一致就判断输出完全等价。'],
['分阶段测量并接回回放','固定线程数与批量，先预热，再做 100 次独立计时。分开测预处理、模型、后处理。按原始帧 ID 输出结果，与评测器的故障表关联。','给出两套环境的 P50、P95、硬件与版本，说明错位一帧怎样改变结果。GPU 优化留到 CPU 基线可信后。','推理时长、排队时长和端到端耗时分别给出起止点。若接入多线程队列，再记录慢推理导致的帧龄变化。']
],proof:'一份可重复的推理脚本、误差表和失败样本。若使用研究模型，外部演示只放获准公开的数据。',sample:['report.md']
}
];
