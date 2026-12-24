const subjects=[
 {
  "topic": "C++ 对象与内存",
  "id": "01",
  "keys": [
   "C++",
   "内存",
   "对象生命周期",
   "智能指针",
   "STL",
   "RAII"
  ],
  "src": "cpp",
  "items": [
   [
    "引用、指针、值传递怎么选？",
    "小且廉价的类型按值传。只读的大对象用 const 引用，可空的借用关系可以用指针。签名还应说明对象由谁持有。",
    "引用能保证对象一直有效吗？",
    "不能。退出作用域后，指向局部对象的引用和指针都会悬空。",
    "把 match 的 GPS 参数从 const 引用改成按值，说明每帧多了什么成本。"
   ],
   [
    "vector 扩容会让哪些引用失效？",
    "元素连续存储。重新分配后原来的指针、引用和迭代器全部失效。尾插未扩容时已有元素地址保持有效，但旧的 end 失效。",
    "reserve 和 resize 有何区别？",
    "reserve 只预留容量。resize 改变元素个数。仅 reserve 后不能直接按下标写未构造的元素。",
    "在读取时间戳时记录 size 和 capacity 变化，不要解引用失效地址。"
   ],
   [
    "RAII 怎样防止资源泄漏？",
    "让对象持有资源，在析构时释放。正常离开作用域、提前返回或异常展开都执行对应析构。独占资源要禁止浅拷贝或定义复制语义。",
    "文件描述符为什么用 -1 表示空？",
    "0 也可能是合法描述符，移动后应让源对象不再负责关闭。",
    "给接收器增加打开成功后提前返回的分支，比较进程的描述符数量。",
    "04"
   ],
   [
    "unique_ptr 和 shared_ptr 的代价是什么？",
    "前者独占并可移动，后者通过控制块共享寿命，复制时维护引用计数。只有确实共同拥有才选共享。",
    "共享指针能让对象线程安全吗？",
    "控制块的计数安全不代表对象成员安全。修改共享数据仍需同步，环形持有可用 weak_ptr 打破。",
    "画出采集、队列和处理端对一帧的所有权转移。",
    "05"
   ],
   [
    "std::move 一定会搬走数据吗？",
    "它把表达式转换为可匹配移动重载的值类别。真正的资源转移由被调用的构造或赋值实现，也可能退回复制。",
    "移动后还能取原值吗？",
    "除非类型另有约定，标准库对象一般处于有效但值未指定的状态。不要假设为空。",
    "在队列入队前后统计拷贝与移动次数，试一次 const 对象。",
    "05"
   ],
   [
    "通过基类指针销毁派生对象要注意什么？",
    "允许多态删除时，基类析构应为公有虚析构，确保完整销毁派生部分。禁止经基类删除时可用受保护的非虚析构。",
    "构造时调用虚函数会分派到派生类吗？",
    "分派只到当前正在构造的类层次，不能依赖尚未构造的派生状态。",
    "为文件和网络实现统一输入接口，核对关闭顺序。",
    "04"
   ]
  ]
 },
 {
  "topic": "数据结构与手写题",
  "id": "01",
  "keys": [
   "算法",
   "数据结构",
   "二分",
   "复杂度",
   "哈希",
   "排序"
  ],
  "src": "vector",
  "items": [
   [
    "有序时间戳如何避免逐帧全表扫描？",
    "逐对扫描是 O(NM)。定位有序时对每个相机时间做 lower_bound，只比较插入点和前一项，复杂度 O(N log M)。",
    "两路都递增还能更快吗？",
    "可用单调双指针，总计 O(N+M)。允许复用时不要在每帧结束后无条件消耗候选。",
    "手写最近匹配，测试空表、首尾、相等、同差取早和超限。"
   ],
   [
    "unordered_map 与 map 怎么选？",
    "散列表平均查找 O(1)，最坏 O(N)。有序映射查找 O(log N)，能按键顺序遍历并找区间。",
    "有序时间序列一定要用 map 吗？",
    "批量读完且更新少，排序后的 vector 配二分往往更简单，可保留重复时间。",
    "给评测器分别实现按 ID 查真值和按时间找邻居。",
    "03"
   ],
   [
    "怎么维护最近 100 帧的最大延迟？",
    "用单调双端队列存下标，移除越界队首，弹出队尾不大于新值的项，再入队。队首即最大值。每项最多进出各一次。",
    "为什么存下标？",
    "用于区分相同数值和判断是否滑出窗口，总时间 O(N)。",
    "手推窗口 3、输入 2、5、5、1、0，输出应为 5、5、5。",
    "05"
   ],
   [
    "环形缓冲区如何区分空和满？",
    "固定数组上维护读写位置，取模回绕。可额外维护元素数，或预留一个槽位避免首尾相等时歧义。",
    "满了覆盖最旧帧要改什么？",
    "覆盖后读位置也要前移，计数不再增长，丢弃统计加一。并发修改需要同步。",
    "容量 3 写入 0 到 4，手写断言检查只剩 2、3、4。",
    "05"
   ],
   [
    "如何在海量日志里找最慢的 K 帧？",
    "维护最多 K 个元素的小根堆，堆顶是当前入选的最小延迟。更大者替换堆顶，时间 O(N log K)，额外空间 O(K)。",
    "K 为零或耗时相同怎么办？",
    "先处理空结果，给相同耗时约定帧 ID 作为次排序键。",
    "写一个只读一遍日志的 Top 10 工具，和全量排序核对。",
    "03"
   ],
   [
    "两路数据怎样做只用过去的匹配？",
    "在有序定位中找第一条严格大于相机时间的记录，再退一位。没有前项或超过允许帧龄时输出缺失。",
    "为什么时间相同要用 upper_bound？",
    "这样最后一个等于目标时间的候选也能被选中。若重复项要取第一条，需另定规则。",
    "相机 100，定位 85 和 102，比较两种匹配策略的选择。",
    "03"
   ]
  ]
 },
 {
  "topic": "Linux 与操作系统",
  "id": "04",
  "keys": [
   "Linux",
   "操作系统",
   "进程",
   "虚拟内存",
   "系统调用",
   "文件描述符",
   "IPC"
  ],
  "src": "linux",
  "items": [
   [
    "进程和线程共享什么？",
    "同进程线程共享地址空间和打开的文件描述符表，各自有寄存器上下文、栈与线程局部存储。进程之间通常需要显式通信。",
    "线程栈上的变量绝对私有吗？",
    "其他线程拿到地址也能访问，仍要保证寿命和同步。",
    "画出发送进程和接收进程，再画接收进程内部的两个线程。"
   ],
   [
    "用户态读文件时发生了什么？",
    "程序经系统调用让内核按文件描述符取数据。普通缓冲文件读取可能命中页缓存，未命中才可能等待存储设备。",
    "一次系统调用一定发生进程切换吗？",
    "进入内核是特权级切换，当前线程可以继续运行。阻塞或调度才可能切换运行线程。",
    "分别记录首次读取和重复读取同一日志的耗时与读字节数。"
   ],
   [
    "虚拟内存、RSS 和内存泄漏是什么关系？",
    "虚拟地址空间包括尚未驻留的映射，RSS 反映当前驻留的物理页并可能包含共享页。RSS 增大可能是队列、缓存或分配器保留。",
    "如何验证泄漏？",
    "固定负载重复运行，比较排空后存活对象、分配栈和 RSS 趋势，配合内存检查工具。",
    "对照队列长度、进程 RSS 和已释放的帧数。",
    "05"
   ],
   [
    "文件描述符和底层打开文件有什么区别？",
    "描述符是进程表中的索引，底层打开文件描述保存偏移与状态。dup 得到的描述符指向同一打开文件描述。",
    "为什么管道读端一直等不到 EOF？",
    "只要仍有写端引用，管道读空后就不能据此判定结束。",
    "在测试程序中复制一个写端，比较关闭一个和全部关闭的结果。"
   ],
   [
    "阻塞、非阻塞和异步有什么差异？",
    "阻塞调用可以等待数据，非阻塞调用暂时无法完成就返回。异步 I/O 先提交请求，稍后领取完成结果。就绪通知只说明值得尝试读写。",
    "poll 返回后还可能拿不到数据吗？",
    "可能被另一读取者消耗。非阻塞读取需处理 EAGAIN。",
    "让发送端暂停两秒，分别记录等待超时和真正断开。"
   ],
   [
    "CPU 占用飙高时先怎么排查？",
    "先固定输入，找到占用最高的进程和线程。采样热点调用栈，区分重复计算、忙等和系统调用风暴，再做对照实验。",
    "CPU 低就一定没有性能问题吗？",
    "线程可能在等锁、I/O 或上游数据，需看等待时间和队列变化。",
    "比较轮询空队列与条件变量等待的 CPU 和处理量。",
    "05"
   ]
  ]
 },
 {
  "topic": "网络与 I/O",
  "id": "04",
  "keys": [
   "TCP",
   "UDP",
   "套接字",
   "网络编程",
   "以太网",
   "Socket",
   "epoll",
   "poll"
  ],
  "src": "tcp",
  "items": [
   [
    "TCP 为什么会出现粘包和半包？",
    "TCP 提供有序字节流，不保留应用每次发送的边界。接收端要用长度前缀、分隔符或固定长度复原消息。",
    "长度字段异常怎么办？",
    "在分配前检查上限与溢出，定义丢弃或断开策略，给未完成帧设置超时。",
    "把同一条消息拆成三块，再让多条消息一次到达。"
   ],
   [
    "recv 返回 0、EAGAIN 和 EINTR 分别怎么处理？",
    "对请求长度非零的 TCP 读取，0 表示对端有序结束发送。EAGAIN 表示现在没有可读数据，EINTR 表示被信号打断。",
    "返回了正数但比预期短呢？",
    "消费实际字节数并保留尾部，继续读取。写入同样可能只完成一部分。",
    "为接收器添加短读、超时、断开三类独立日志。"
   ],
   [
    "TCP 和 UDP 如何取舍？",
    "TCP 负责有序可靠传输，缺包时后续数据可能等待。UDP 保留报文边界，可能丢失、重复或乱序，应用自行处理。",
    "低延迟一定选 UDP 吗？",
    "还要看能否容忍丢包、报文大小、网络条件、拥塞控制和实现成本。",
    "说明日志补传和实时预览为何可以选不同策略。"
   ],
   [
    "三次握手与 TIME_WAIT 各解决什么问题？",
    "三次握手让双方交换并确认初始序列号。通常主动关闭方在 TIME_WAIT 中保留连接状态，处理重发的 FIN 并让旧报文消退。",
    "为什么关闭有时看见四个报文？",
    "两个方向独立结束。确认对端 FIN 和发送自身 FIN 可以分开，也能合并。",
    "在本机连接中分清半关闭、读到 EOF 和应用退出。"
   ],
   [
    "select、poll 和 epoll 的差别是什么？",
    "select 用位图且受集合大小限制，poll 传入描述符数组。epoll 持久维护关注集合并返回就绪事件，适合大量空闲连接。",
    "边沿触发为什么常配非阻塞？",
    "要持续读到 EAGAIN 才不易漏掉已到达数据，非阻塞能避免最后一次读取卡住。",
    "解释单连接练习先用 poll 的理由，再设计多输入版本。"
   ],
   [
    "网络字节序和结构体直接发送有什么坑？",
    "多字节整数需按协议约定编码，主机字节序可能不同。结构体有填充和布局差异，直接传内存还可能包含指针。",
    "怎样保持协议可升级？",
    "显式约定宽度、字节序、长度和版本，接收端检查范围与兼容性。",
    "写出同一个整数在大端和小端下的两个字节序列。"
   ]
  ]
 },
 {
  "topic": "并发与性能",
  "id": "05",
  "keys": [
   "线程",
   "并发",
   "同步",
   "互斥",
   "锁",
   "队列",
   "性能",
   "原子",
   "延迟"
  ],
  "src": "thread",
  "items": [
   [
    "互斥锁和原子变量怎么选？",
    "独立计数器可用原子操作。队列内容、长度与关闭标记之间有联合约束时，用同一把锁保护完整状态变更更清楚。",
    "把每个成员都设成原子就够吗？",
    "单次访问原子不代表一组操作形成事务，跨字段不变量仍可能被破坏。",
    "指出入队时哪些动作必须放在同一临界区。"
   ],
   [
    "条件变量为什么要用谓词等待？",
    "线程可能虚假唤醒，也可能被别的线程抢先取走消息。等待会释放锁，唤醒后重新持锁检查条件。",
    "关闭时怎样防止消费者永远睡眠？",
    "持锁更新关闭状态，唤醒所有等待者。谓词包含已关闭或队列非空，排空后退出。",
    "复现空队列停止与满队列停止两种情形。"
   ],
   [
    "什么是死锁，怎么避免？",
    "互斥、持有且等待、不可抢占、循环等待同时成立时可能死锁。统一加锁顺序，或用支持多锁协调的机制避免循环等待。",
    "为什么持锁回调有风险？",
    "外部回调可能再次申请同一把锁或长期阻塞。先取出任务，再解锁处理。",
    "给队列画锁顺序，确认 join 时没有持有工作线程需要的锁。"
   ],
   [
    "join 和 detach 有什么区别？",
    "join 等待线程结束并建立同步关系。detach 让线程独立执行，调用方更难保证被引用对象的生命周期。",
    "C++17 的可连接线程对象直接析构会怎样？",
    "会触发 std::terminate。异常路径也需安排停止与回收。",
    "写出停止生产、关闭队列、唤醒、回收与销毁的顺序。"
   ],
   [
    "有界队列满时有哪些选择？",
    "阻塞生产者能施加背压，丢新帧保留历史，丢旧帧有利于新鲜度。策略由完整性和实时性要求决定。",
    "为什么 P95 下降可能是坏事？",
    "如果只统计处理成功的帧，丢弃慢帧就能降低数字，要同时报告丢弃数和样本量。",
    "用 10 ms 生产、25 ms 消费对照无界与容量 3 的队列。"
   ],
   [
    "吞吐量、排队时间和帧龄怎么区分？",
    "吞吐量是单位时间处理数，排队时间是入队至出队，帧龄是观察时刻距采集时刻的时间。跨设备比较前需对齐时钟。",
    "平均值为何不够？",
    "少量长尾会被平均值掩盖。保留 P50、P95、最大值、样本量和异常处理规则。",
    "在采集、入队、出队、结束四处记录时间。"
   ]
  ]
 },
 {
  "topic": "构建、调试与交付",
  "id": "02",
  "keys": [
   "Git",
   "CMake",
   "GDB",
   "Shell",
   "CI",
   "Docker",
   "脚本",
   "调试",
   "版本管理",
   "冒烟测试"
  ],
  "src": "cmake",
  "items": [
   [
    "找不到头文件、undefined reference、缺动态库分别在哪一步？",
    "预处理需要找到声明，链接需要匹配的符号定义，启动时动态加载器还要找到依赖库。先确定失败阶段再查路径。",
    "CMake 如何避免只在自己机器能编译？",
    "用目标声明包含目录、依赖和语言标准，清理对个人路径和旧缓存的依赖。",
    "在新构建目录重新生成一次，保留失败的完整诊断。"
   ],
   [
    "静态库和动态库有什么区别？",
    "静态库所需目标代码在链接时进入产物。动态库通常在加载或运行期解析，多个程序可复用，但依赖部署和 ABI 兼容。",
    "库文件存在就一定能加载吗？",
    "不一定，架构、搜索路径、间接依赖和符号版本都可能不符合。",
    "把匹配逻辑做成独立库，列出运行目录里实际需要的文件。"
   ],
   [
    "Shell 脚本怎样避免误报成功？",
    "引用带空格的变量，检查关键命令退出状态，把日志输出与数据输出分离。Bash 管道需要考虑 pipefail，否则前段失败可能被遮蔽。",
    "仅靠 set -e 够吗？",
    "它在条件、部分管道等上下文中有例外。关键步骤仍显式检查并保留失败日志。",
    "测试编译失败、输入缺失、期望值错误和路径含空格四种情况。"
   ],
   [
    "如何用 GDB 定位偶发崩溃？",
    "保留与故障一致的可执行文件、符号和输入，先看崩溃线程和调用栈，再看参数、局部变量及其他线程。",
    "加断点后错误消失怎么办？",
    "可能改变了并发时序。保留原始崩溃现场，增加低干扰的事件记录，再用检查工具验证假设。",
    "在同差边界设置条件断点，记录实际走过的分支。"
   ],
   [
    "Git 如何找到引入问题的提交？",
    "确认已知正常和异常版本，用稳定的小用例做二分验证。定位后查看差异并单独复现，避免把相关性误当根因。",
    "共享分支怎么撤销问题改动？",
    "优先用 revert 创建反向提交，保留历史。偶发用例先稳定，再决定能否二分。",
    "对比边界条件被改坏前后的提交与测试结果。"
   ],
   [
    "冒烟、回归和 CI 各做什么？",
    "冒烟用少量关键路径检查版本是否基本可用。回归验证已有行为没有意外改变。CI 把构建与测试自动执行并留证。",
    "容器里通过，换机还可能失败吗？",
    "宿主机内核、设备、驱动、架构和数据挂载可能不同。需要记录环境边界。",
    "为工作台设计 30 秒内能跑的模拟输入冒烟集和完整回归集。",
    "07"
   ]
  ]
 },
 {
  "topic": "回放与数据评测",
  "id": "03",
  "keys": [
   "回放",
   "仿真",
   "评测",
   "场景",
   "回归",
   "Python",
   "数据处理",
   "时间戳",
   "数据闭环",
   "回灌"
  ],
  "src": "csv",
  "items": [
   [
    "按序号匹配为什么会产生连锁错位？",
    "序号策略隐含两路采样一一对应。中间缺失后，后续同下标就可能属于不同采集时刻。用时间差做候选选择，超过上限就拒绝。",
    "阈值能越大越好吗？",
    "过宽会把本该缺失的记录错误填上。要同时看误配与拒绝，并明确能否使用未来帧。",
    "现场手算 200 ms 这一帧，解释后续两帧怎样恢复。",
    "01"
   ],
   [
    "固定偏移和时钟漂移怎样区分？",
    "用可信对应项画出时间残差随时间的变化。大致常量可能是固定偏移，持续变化的斜率可能来自频率差，还要排除同步跳变与排队。",
    "为什么不分别减两路首帧？",
    "这样会隐去初始偏移，还可能把首帧缺失当成同一起点。",
    "注入常量 20 ms，再注入逐渐增长的偏移，比较残差图。"
   ],
   [
    "怎么判断两版匹配算法谁更好？",
    "固定同一输入、真值、缺失规则与配置。按 ID 分别统计正确、错误和未配对，列出结果变化最大的场景。",
    "如何避免用待测代码给自己打分？",
    "真值来自注入前保留的 ID 关系或人工复核。注入后单独维护可用性标记。",
    "写出 5 帧删帧用例的两种混淆结果和每个分母。"
   ],
   [
    "Python 批量分析大日志如何控制内存？",
    "逐行读取并按字段校验，按段更新计数。只保留需要关联的状态和必要样例。无序大表可先做外部排序或分桶。",
    "分块后如何避免跨块漏配？",
    "保留边界候选和未完成记录，按事件顺序确认窗口已经关闭后再输出。",
    "用不同块大小读取同一日志，对照逐帧和汇总结果。"
   ],
   [
    "如何设计可复现的故障场景？",
    "保留原始输入与版本，单独记录随机种子、场景参数、修改的 ID 和期望行为。先单一故障，再叠加。",
    "有了随机种子就一定能复现吗？",
    "依赖版本、调度顺序与随机源也会改变结果。最好同时保存实际注入清单。",
    "给删除、偏移、乱序和阈值边界各写一个最小用例。"
   ],
   [
    "项目面试怎么讲一次失败？",
    "先说现象与影响，再列出最小复现、排除过的假设、定位证据、修复和防回归测试。说明个人贡献与实验限制。",
    "如果面试官问提升了多少呢？",
    "只引用同一环境的实测数字，说明分母、波动和退化项。模拟数据不代表道路安全表现。",
    "用自己记录的一次失败演示三分钟，保留对应版本与命令。",
    "07"
   ]
  ]
 },
 {
  "topic": "ROS 2 与系统集成",
  "id": "06",
  "keys": [
   "ROS",
   "ROS2",
   "rosbag",
   "DDS",
   "QoS",
   "中间件",
   "系统集成",
   "传感器",
   "消息"
  ],
  "src": "bag",
  "items": [
   [
    "Topic、Service、Action 如何选？",
    "Topic 适合持续数据流，Service 适合较短的一问一答，Action 适合能反馈进度和取消的长任务。",
    "回放进度和取消怎么设计？",
    "可用 Action 管理长任务，用 Topic 分发采集消息，避免让同步请求长时间阻塞。",
    "画出文件输入、两个话题和诊断节点的数据流。"
   ],
   [
    "话题存在却收不到数据怎么办？",
    "核对域、命名空间、消息类型和发布频率。区分发现问题、QoS 不兼容、晚订阅与回调积压。",
    "可靠订阅端可以要求尽力而为的发布端补发吗？",
    "该可靠性组合不兼容。需要调整请求或发布能力，单纯增大深度不能解决。",
    "记录两个端点的 QoS，先用短样例验证通信再接入回放。"
   ],
   [
    "可靠传输为什么仍可能处理到旧帧？",
    "可靠性针对消息交付，不能保证处理截止时间。网络重试、订阅队列和慢回调都会增加等待。",
    "怎么发现积压在哪一层？",
    "按同一帧 ID 对照发布、回调开始、工作入队与处理结束时间，并检查时钟是否可比。",
    "改变处理速度，分别记录回调延迟、队列峰值和丢弃数。"
   ],
   [
    "同一份 bag 回放两次结果为什么不同？",
    "记录文件相同不代表进程调度与消费节奏一致。订阅发现、回放倍率、队列策略和外部状态都会造成差异。",
    "第一步先比什么？",
    "先比各路 ID、采集时间与数量。输入一致后，再对比匹配规则、执行顺序和随机因素。",
    "用两种播放速度导出日志，对比原始 ID 集合。"
   ],
   [
    "采集时间、接收时间和处理时间怎么用？",
    "采集时间表示观测发生的时刻，接收时间反映数据到达，下游开始和结束用于计算排队及处理耗时。",
    "系统时钟回拨怎么处理？",
    "本地耗时用单调时钟。跨设备时间先确认时钟同步与偏移，时间跳变单独记录。",
    "在诊断表中给每个时间字段标出单位、时钟域和采样位置。"
   ],
   [
    "相机内参、外参和时间同步有什么联系？",
    "内参描述相机坐标到图像的投影关系，外参描述传感器坐标系之间的变换。运动时不同采集时刻也会造成投影错位。",
    "怎么初步区分时间偏差和标定问题？",
    "先对比静态场景和不同速度下的残差，再分开验证时钟与坐标变换。单个现象不足以定因。",
    "在报告中区分本项目已验证的时间匹配与尚未验证的空间标定。"
   ]
  ]
 },
 {
  "topic": "嵌入式与车载通信",
  "id": "A",
  "keys": [
   "嵌入式",
   "Linux 驱动",
   "BSP",
   "内核",
   "GPIO",
   "中断",
   "设备树",
   "CAN",
   "ARM"
  ],
  "src": "driver",
  "items": [
   [
    "字符设备的 read 和 poll 怎样配合？",
    "驱动维护缓冲区与等待队列。read 实际取走数据，poll 注册等待并报告当前是否可读。新事件入队后通知等待者。",
    "两个读者都被唤醒怎么办？",
    "读取时仍需同步检查条件。竞争失败者按阻塞模式继续等或返回暂不可用。",
    "画出事件入队到用户态读取的四个环节。"
   ],
   [
    "驱动模块为什么编译成功却无法加载？",
    "先看内核日志，核对目标架构、正在运行的内核、构建配置、依赖符号和签名策略。编译成功只覆盖构建阶段。",
    "换到树莓派时能照搬课程板卡吗？",
    "不能直接复用硬件地址和设备树绑定。先查板型、目标内核与设备资源。",
    "保存板卡系统、内核、构建目录和装卸日志。"
   ],
   [
    "硬中断里为什么不能睡眠？",
    "硬中断上下文不能按普通进程方式阻塞。应尽快确认中断和记录必要状态，将可阻塞操作交给合适的线程化处理或工作队列。",
    "测到一个按键触发多次怎么办？",
    "对照原始事件时刻判断是否抖动，再选择硬件或软件消抖，保留过滤前后计数。",
    "标出时间戳应该在哪里记录，说明延后记录的误差。"
   ],
   [
    "设备树和驱动各负责什么？",
    "设备树描述硬件与资源关系，驱动根据匹配结果获取资源并实现设备行为。探测失败时分开检查描述、匹配和资源依赖。",
    "为什么有时会延迟探测？",
    "依赖的时钟、电源或其他提供者还没就绪，需等待依赖满足再试。",
    "画出 GPIO 资源与用户态采集器的边界。"
   ],
   [
    "CAN ID、DLC 和信号值什么关系？",
    "ID 参与总线仲裁并按协议标识消息，DLC 编码数据长度。信号值还需指定起始位、长度、字节序、符号和比例。",
    "10 0E 按练习协议是多少？",
    "小端整数为 3600，乘以 0.01 得 36 km/h。先校验 ID 和有效负载长度。",
    "用虚拟 CAN 样本测试正常、错误 ID 和短帧。",
    "B"
   ],
   [
    "虚拟 CAN 能证明什么，不能证明什么？",
    "可以在本机验证 SocketCAN 的收发、过滤、解析和日志逻辑。无法据此验证物理总线电气特性、真实仲裁延迟和板级可靠性。",
    "重复车速帧怎么处理？",
    "记录接收时间和序号，按协议判断重复或周期更新，不能仅凭数值相等删除。",
    "把相机帧与过去最近的车速对齐，列出过期值。",
    "B"
   ]
  ]
 },
 {
  "topic": "视觉部署",
  "id": "C",
  "keys": [
   "视觉",
   "推理",
   "部署",
   "PyTorch",
   "NumPy",
   "TensorRT",
   "ONNX",
   "CUDA",
   "模型",
   "量化"
  ],
  "src": "ort",
  "items": [
   [
    "eval 和 no_grad 分别控制什么？",
    "eval 切换受训练模式影响的模块行为，例如 Dropout 和部分 BatchNorm。no_grad 关闭其范围内通常的梯度记录。",
    "只调用 eval 会自动省掉梯度图吗？",
    "不会。推理时需分别确认模块模式和梯度上下文。",
    "固定输入，比较两次输出与内存占用。"
   ],
   [
    "模型导出后结果偏了，先排查哪里？",
    "固定同一份输入数组，核对形状、数据类型、通道顺序和归一化。比较原始输出，再逐步加入预处理和后处理。",
    "为什么类别一样仍不足以证明一致？",
    "离决策边界较远时，数值偏差也可能不改变类别。还需报告误差分布和失败样本。",
    "比较 PyTorch 与 ONNX Runtime 的逐元素误差。"
   ],
   [
    "NCHW、NHWC 和连续内存有什么区别？",
    "前两者表示维度顺序，连续性取决于底层存储与步长。重排维度可能只创建视图，简单 reshape 不能替代通道转置。",
    "为什么预处理反而更慢？",
    "重复转换布局、类型或设备会产生内存复制和额外分配。",
    "核对首帧形状、步长和通道统计，并计时一次复制。"
   ],
   [
    "GPU 推理耗时为什么会测得特别短？",
    "GPU 工作常异步提交，主机计时可能只测到提交。先预热，用合适的设备事件或同步边界，明确是否包括数据传输。",
    "怎样公平比较两套运行时？",
    "统一批量、精度、输入、线程数、预热和计时范围，单列端到端耗时。",
    "先建立 CPU 基线，有 GPU 时再测同样的输入。"
   ],
   [
    "FP16 或 INT8 为什么不能只看速度？",
    "低精度会改变可表示范围与舍入误差，实际加速还取决于硬件支持、算子实现和转换成本。",
    "怎样选校准与评测样本？",
    "需要校准时选代表真实分布的数据，留出独立评测集，并单列困难场景。",
    "对一个固定数据子集分别记录任务指标、耗时与内存。"
   ],
   [
    "同一段视频如何避免训练评测泄漏？",
    "先按独立主体或序列分组，再划分训练和验证。避免相邻帧、同一主体或其增强版本跨集合。",
    "为什么只看总体准确率不够？",
    "类别不均衡会掩盖少数类失败。按类别检查召回、混淆矩阵与各折样本量。",
    "对一份脱敏预测表重算分组指标，保存两个失败样例。"
   ]
  ]
 }
];
const profiles=[
 ['回放评测开发','德赛西威 · 上海实习','https://offerseek.ai/jobs/385266','批量回灌、指标开发、场景复现，要求 Python 或 C++、Linux 和 Git。','交付三组失败场景与一份逐帧对照报告。练习尚未覆盖泊车规划与真实仿真平台。',[6,1,5,0,2,7],[0,1,2,6],'实习转载'],
 ['智驾系统集成','Momenta · 芜湖实习','https://jinliqiuzhi.com/jobs/1113503.html','软硬件联调、版本与冒烟测试、CPU 和内存分析。ROS 属于加分项。','展示断连恢复、资源曲线和版本报告。实车经验需另证，岗位样本还涉及每周到岗和实习时长。',[5,2,7,3,4,0,6],[1,3,4,5,6],'实习转载'],
 ['车端 C++ 开发','博世 · 上海工具链','https://jobs.smartrecruiters.com/BoschGroup/744000061429147--xc','采集工具开发与排障。强调 C/C++、多线程、Linux 和 TCP/IP，车载数据采集经验加分。','展示一次分块接收、一次队列积压和一份延迟对照。实车部署与 QNX 经验需另证。',[0,4,3,2,1,5,8,7],[0,3,4,5,8],'正式岗参考'],
 ['嵌入式与驱动','蔚来 · 合肥芯片软件','https://nio.jobs.feishu.cn/campus/position/7673028161059653951/detail','沿用此前校招样本的 SoC、内核、BSP 和性能分析方向。动态页面正文未再次核实。','用板端事件、阻塞读和资源释放日志答题。虚拟设备不能证明完成芯片适配或板级启动。',[8,2,4,0,3,5],[3,7,8],'历史校招参考'],
 ['视觉推理部署','零一汽车 · 部署与加速','https://zeron.jobs.feishu.cn/campus/position/7678344353706920255/detail','沿用此前实习样本的推理优化与系统开发方向。动态页面正文未再次核实。','交付输入一致性、误差和耗时报告。小模型 CPU 实验不覆盖大模型压缩和 GPU 算子优化。',[9,6,4,0,2,1],[2,4,9],'历史实习参考']
];
const bank=subjects.flatMap((s,t)=>s.items.map(([q,a,f,b,proof,p=s.id],j)=>({id:t*6+j,t,q,a,f,b,proof,p})));
const ivKey='drivelab-interview-1';
let iv={job:0,ratings:{},draft:{},matches:[]};
try{let v=JSON.parse(localStorage.getItem(ivKey));if(v?.ratings&&v?.draft&&Array.isArray(v.matches)&&Number.isInteger(v.job)&&v.job>=0&&v.job<=5)iv=v}catch{}
let ivFilter='focus',ivTopic=-1,ivQuery='',ivProject='',session=[],turn=0;
function saveIV(){try{localStorage.setItem(ivKey,JSON.stringify(iv))}catch{$('storage').textContent='进度无法保存，请导出复习记录'}}
const readIV=i=>iv.ratings[i]||0;
const ivStatus=['未练习','需复习','已掌握'];
function order(){return iv.job===5?iv.matches.map(x=>x[0]):profiles[iv.job][5]}
function focusPool(){return order().flatMap(t=>bank.filter(q=>q.t===t))}
function sortedQs(){return [...focusPool(),...bank.filter(q=>!order().includes(q.t))]}
function practiceLink(p){return '#interview'+(p?'-'+p:'')}
function openIV(p=''){
 ivProject=p;ivTopic=-1;ivQuery='';ivFilter=p?'project':'focus';
 if(location.hash===practiceLink(p))renderRoute();else location.hash=practiceLink(p)
}
function buildIV(){
 project=-1;session=[];$('project').hidden=true;$('catalog').hidden=true;$('interview').hidden=false;
 $('home').classList.remove('active');$('resume').classList.remove('active');$('ivBtn').classList.add('active');
 document.title='面试八股 · DriveLab';
 const source=location.hash.slice('#interview-'.length);ivProject=ids.includes(source)?source:'';
 ivTopic=-1;ivQuery='';ivFilter=ivProject?'project':'focus';
 $('intro').innerHTML='<div class="overline"><span>面试训练</span> 10 个专题 · 60 道题</div><h1>岗位面试八股</h1><p>先独立讲清原理，再回答追问，最后用项目结果证明你的判断。</p><div class="meta"><button class="start" id="practice">模拟面试 · 5 题</button><button class="ivExport" id="exportIV">导出复习记录</button></div>';
 $('interview').innerHTML='<div class="card jobBox"><div class="line"><h2>选择目标岗位</h2><button class="soft" id="pasteJD">粘贴岗位描述</button></div><div class="roleList" id="roles"></div><div id="roleDesc"></div></div><div class="ivgrid"><aside class="card topics"><h2>知识专题</h2><div id="topicBtns"></div></aside><section class="card questions"><div class="line"><h2 id="ivTitle">优先题单</h2><input type="search" id="ivSearch" placeholder="搜索题目或知识点" aria-label="搜索题目或知识点"></div><div id="ivFilters"></div><div id="ivList"></div></section></div>';
 $('pasteJD').onclick=()=>$('jdDlg').showModal();
 $('exportIV').onclick=exportIV;$('practice').onclick=startIV;
 $('ivSearch').oninput=e=>{ivQuery=e.target.value.trim().toLowerCase();if(ivQuery&&ivFilter==='focus')ivFilter='all';renderQuestions()};
 profileUI()
 if(/^q\d+$/.test(source)&&bank[+source.slice(1)]){
  const q=bank[+source.slice(1)];setIV('all',q.t);
  const d=$('ivList').querySelector('[data-id="'+q.id+'"]');d.open=true;requestAnimationFrame(()=>d.scrollIntoView({block:'start'}))
 }
}
function selectJob(n){iv.job=n;saveIV();ivTopic=-1;ivFilter=ivProject?'project':'focus';ivQuery='';$('ivSearch').value='';profileUI()}
function profileUI(){
 $('roles').innerHTML=[...profiles.map(p=>p[0]),...(iv.matches.length?['我的 JD']:[])].map((s,i)=>'<button aria-pressed="'+(i===iv.job)+'" onclick="selectJob('+i+')">'+s+'</button>').join('');
 const r=profiles[iv.job],topics=order(),pool=focusPool(),master=pool.filter(q=>readIV(q.id)===2).length;
 const projectNums=r?r[6]:[...new Set(pool.map(q=>ids.indexOf(q.p)))];
 const hit=iv.matches.map(a=>a[1].join('、')).join('、');
 $('roleDesc').innerHTML='<div class="roleGrid"><div><div class="jdLabel">'+(r?r[7]+' · '+link(r[1],r[2]):'本地匹配 · '+esc(hit))+'</div><p>'+(r?r[3]:'按技能词推荐复习专题。请自行核对学历、到岗周期、必需工具和领域经验，未识别的技能不计入题单。')+'</p><p><b>面试证据</b>　'+(r?r[4]:'选一个与职位职责直接相关的项目，准备输入、关键改动和独立验证结果。')+'</p></div><div class="ivProgress"><span>优先题单 · 自评掌握</span><strong>'+master+' <small>/ '+pool.length+' 题</small></strong><div class="track"><div style="width:'+100*master/Math.max(1,pool.length)+'%"></div></div><span>先练 '+subjects[topics[0]].topic+'</span></div></div><div class="roleProjects">'+projectNums.map(i=>'<button onclick="openProject('+i+')">'+ids[i]+' · '+route[i].title+'</button>').join('')+'</div><small>岗位样本用于规划，可能已下线。题目与优先级由 DriveLab 按工作内容编排，均为原创练习。掌握数只记录自评。</small>';
 renderQuestions()
}
function ivList(){
 return sortedQs().filter(q=>(ivFilter==='all'||ivFilter==='review'&&readIV(q.id)===1||ivFilter==='new'&&!readIV(q.id)||ivFilter==='focus'&&order().includes(q.t)||ivFilter==='project'&&q.p===ivProject||ivFilter==='done'&&readIV(q.id)===2)&&(ivTopic===-1||ivTopic===q.t)&&[q.q,q.a,q.f,q.b,q.proof,subjects[q.t].topic,...subjects[q.t].keys].join(' ').toLowerCase().includes(ivQuery))
}
function setIV(f,t=-1){ivFilter=f;ivTopic=t;ivQuery='';$('ivSearch').value='';renderQuestions()}
function renderQuestions(){
 const subjectsOrder=[...order(),...subjects.map((_,i)=>i).filter(i=>!order().includes(i))];
 $('topicBtns').innerHTML=subjectsOrder.map(i=>'<button class="topicBtn" aria-pressed="'+(ivTopic===i)+'" onclick="setIV(\'all\','+i+')"><span>'+subjects[i].topic+'</span><small>'+bank.filter(q=>q.t===i&&readIV(q.id)===2).length+'/6</small></button>').join('');
 let filters=[['focus','岗位优先'],['all','全部'],['review','需复习'],['new','未练习'],['done','已掌握']];
 if(ivProject)filters.unshift(['project','项目 '+ivProject]);
 const list=ivList();
 $('ivTitle').textContent=(ivTopic>=0?subjects[ivTopic].topic:filters.find(f=>ivFilter===f[0])[1])+' · '+list.length;
 $('ivFilters').innerHTML=filters.map(([k,s])=>'<button aria-pressed="'+(ivFilter===k&&ivTopic===-1)+'" onclick="setIV(\''+k+'\')">'+s+'</button>').join('');
 $('practice').disabled=!list.length;$('practice').textContent=list.length?'模拟面试 · '+Math.min(list.length,5)+' 题':'暂无可练习题目';
 $('ivList').innerHTML=list.map(q=>'<details class="qRow" data-id="'+q.id+'"><summary><span><small>'+subjects[q.t].topic+' · 项目 '+q.p+'</small>'+q.q+'</span><em class="rate'+readIV(q.id)+'">'+ivStatus[readIV(q.id)]+'</em></summary></details>').join('')||'<div class="empty">当前筛选下没有题目。<button class="soft" onclick="setIV(\'all\')">查看全部</button></div>';
 $('ivList').querySelectorAll('.qRow').forEach(d=>d.ontoggle=()=>{if(d.open&&!d.querySelector('.qBody'))fillQ(d,bank[+d.dataset.id],false)})
}
function fillQ(el,q,mock){
 const body=document.createElement('div');body.className='qBody';
 const src=subjects[q.t].src;
 const urls={cpp:['C++ Core Guidelines','https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines'],tcp:['Linux · TCP 手册','https://man7.org/linux/man-pages/man7/tcp.7.html']};
 const [title,url]=urls[src]||lib[src];
 body.innerHTML='<label>先用自己的话答<textarea placeholder="用 60 秒讲清原理、边界和一个项目例子。这里只保存在本机。"></textarea></label><button class="soft reveal">查看答案与追问</button><div class="solution" hidden><h3>参考回答</h3><p>'+esc(q.a)+'</p><details><summary>追问 · '+esc(q.f)+'</summary><p>'+esc(q.b)+'</p></details><h3>用项目验证</h3><p>'+esc(q.proof)+'</p><div class="roleProjects">'+(mock?'':'<button class="toWork">'+q.p+' · '+route[ids.indexOf(q.p)].title+'</button>')+link(title,url)+'</div><div class="actions"><button class="soft again">需复习</button><button class="primary known">已掌握</button></div></div>';
 const area=body.querySelector('textarea');area.value=iv.draft[q.id]||'';area.oninput=()=>{iv.draft[q.id]=area.value;saveIV()};
 body.querySelector('.reveal').onclick=e=>{e.currentTarget.hidden=true;body.querySelector('.solution').hidden=false};
 if(!mock)body.querySelector('.toWork').onclick=()=>openProject(ids.indexOf(q.p));
 function mark(level){iv.ratings[q.id]=level;saveIV();if(mock){turn++;showTurn()}else{const top=el.getBoundingClientRect().top;profileUI();let d=$('ivList').querySelector('[data-id="'+q.id+'"]');if(d)window.scrollBy(0,d.getBoundingClientRect().top-top)}}
 body.querySelector('.again').onclick=()=>mark(1);body.querySelector('.known').onclick=()=>mark(2);el.appendChild(body)
}
function startIV(){
 const pool=ivList();
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 const weight=[1,0,2];session=pool.sort((a,b)=>weight[readIV(a.id)]-weight[readIV(b.id)]).slice(0,5);
 turn=0;showTurn();$('mock').showModal()
}
function showTurn(){
 const q=session[turn],box=$('mockBody');$('mock').scrollTop=0;
 if(!q){
 const missed=session.filter(x=>readIV(x.id)===1);
 $('mockTitle').textContent='本轮完成';
 box.innerHTML='<p>自评已掌握 '+(session.length-missed.length)+' 题，需复习 '+missed.length+' 题。</p>'+missed.map(x=>'<p>· '+x.q+'</p>').join('')+'<div class="actions"><button class="primary" id="endIV">'+(missed.length?'查看复习清单':'返回题库')+'</button></div>';
 $('endIV').onclick=()=>{$('mock').close();if(missed.length)setIV('review')};return
 }
 $('mockTitle').textContent='模拟面试 · '+(turn+1)+' / '+session.length;
 box.innerHTML='<h3>'+esc(q.q)+'</h3>';fillQ(box,q,true)
}
function exportIV(){
 const report=bank.filter(q=>readIV(q.id)||iv.draft[q.id]).map(q=>'## '+q.q+'\n\n'+ivStatus[readIV(q.id)]+' · 项目 '+q.p+'\n\n我的回答\n\n'+(iv.draft[q.id]||'未填写')+'\n\n参考\n\n'+q.a+'\n\n追问　'+q.f+'\n\n'+q.b+'\n\n项目验证　'+q.proof).join('\n\n');
 download('DriveLab-interview.md','# DriveLab 面试复习\n\n'+(report||'尚未练习。先答题或标记掌握情况，再导出。'))
}
function matchJD(){
 const value=$('jobText').value.toLowerCase();
 const hits=subjects.map((s,t)=>[t,s.keys.filter(word=>word==='CAN'?/\bcan\b|socketcan|can总线|can通信/i.test(value):value.includes(word.toLowerCase()))]).filter(x=>x[1].length).sort((a,b)=>b[1].length-a[1].length);
 if(!hits.length){$('jdError').textContent='没有识别到技能，请粘贴含有技术要求的职位描述。';return}
 iv.matches=hits;ivProject='';selectJob(5);$('jobText').value='';$('jdError').textContent='';$('jdDlg').close()
}
$('matchJD').onclick=matchJD;
$('ivBtn').onclick=()=>openIV();
$('mock').onclose=()=>{if(!$('interview').hidden)profileUI()};
function attachIV(){
 const p=ids[project];const linkBtn=document.createElement('button');linkBtn.className='soft ivEntry';linkBtn.textContent='练本项目八股 · '+bank.filter(q=>q.p===p).length+' 题';linkBtn.onclick=()=>openIV(p);
 $('guide').prepend(linkBtn)
}
function mapIV(){
 const btn=document.createElement('button');btn.className='ivMap';
 btn.innerHTML='<strong>面试八股 · 60 题</strong><span>按岗位复习 · 自评掌握 '+bank.filter(q=>readIV(q.id)===2).length+' 题</span>';
 btn.onclick=()=>openIV();$('catalog').querySelector('.summary').append(btn)
}
