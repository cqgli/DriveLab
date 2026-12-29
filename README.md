# DriveLab

面向自动驾驶数据平台和嵌入式 Linux 的中文项目练习站。在浏览器里写 C++17，逐步把函数接到日志回放和传感器网关两个项目里。

[打开学习网站](https://cqgli.github.io/DriveLab/) · [直接练第一题](https://cqgli.github.io/DriveLab/#judge-digit) · [项目目录](https://cqgli.github.io/DriveLab/#route) · [反馈问题](https://github.com/cqgli/DriveLab/issues)

**源码公开，采用 [PolyForm Noncommercial 1.0.0](LICENSE)。** 支持非商业学习、修改与分享，教育机构等使用范围以许可全文为准。第三方组件和外部资源另见 [NOTICE.md](NOTICE.md)。

![今日学习页面展示可选时长、任务列表与当前阶段](media/DriveLab-home.png)

## 第一次使用

1. 进入「今日学习」，选 30 分钟。从判断数字字符、累积十进制数和拒绝非法输入开始。熟悉 C++ 的同学可以[直接挑战函数模板](https://cqgli.github.io/DriveLab/#task-tmpl)。
2. 先预测样例输出，按需展开填空和提示，再独立补全函数。点击「运行并评测」或按 Ctrl + Enter。首次会加载约 27 MB 编译资源，请使用支持 WebAssembly 和 gzip 解压的现代浏览器。
3. 完成第一阶段四个函数后进入[日志解析器工作台](https://cqgli.github.io/DriveLab/#build-d01)，实现 parse.cpp 中的错误分类逻辑。核对正常数据、坏行清单和退出码。改动上游源码后需要重新评测。
4. 在「复习中心」重写错题。若想从空文件开始，在项目工作台选择「从零独立开发」。下载工程可获得当前源码、输入样本、CMake 文件和回归测试。

## 怎样用评测反馈改代码

普通练习会显示首条编译错误或首个不同的输出项。点击行号按钮可选中原稿中的对应行。逻辑分析使用本地规则，定位可能只是排查起点。部分条件支持在临时副本里改动一个运算符后重跑整组测试，副本不覆盖原稿、不记成绩。结论只覆盖题目已有的输入。错题本保留最近六条失败摘要，可能包含代码摘录。

展开最后一级提示可读 C++17 参考实现和审查要点。新模板使用显式标准库命名空间，旧草稿保持原样。独立重写和限时考核不展示额外提示。浏览器不会把源码发送给外部模型。

### 代码编辑器

普通练习、填空和项目文件都支持行号、语法高亮、括号与引号配对。回车沿用当前缩进，在成对花括号之间按回车会展开代码块。独立的 `//` 注释行会自动续写，再按一次回车结束空注释。输入 `/**` 后按回车可生成多行注释。

| 快捷键 | 操作 |
| --- | --- |
| Tab / Shift + Tab | 增加或减少缩进，支持多行选区 |
| Ctrl + / | 切换当前行或选区的行注释 |
| Shift + Alt + A | 切换 C++ 块注释 |
| Ctrl + Enter | 运行当前练习或项目测试 |
| Esc 后按 Tab | 将焦点移出代码编辑器 |

Mac 可用 ⌘ 代替 Ctrl。编辑器底栏也提供注释和缩进按钮。

### 本地代码分析器

手动评测出现输出差异时，分析器用第一组失败输入重新编译并运行临时副本，追踪常见分支、循环条件、赋值和返回表达式。点击步骤可选中原代码。停笔自动评测和填空模式下可手动点击「分析这组输入」。不联网调用模型，不修改草稿或成绩。独立重写和限时考核不提供追踪。

副本最多记录 120 步。遇到复杂宏、某些类型或表达式可能无法追踪，副本编译失败或复跑输出不一致时不展示轨迹。追踪反映这一次执行，不能证明根因或所有输入都正确。

## 两个项目怎么选

| 项目 | 训练内容 | 需要额外环境的部分 |
| --- | --- | --- |
| DriveTrace | CSV 解析、最近帧匹配、TCP 分包、有界队列、时间切片、回放与故障定位 | 原生线程与网络、MCAP 工程、ROS 2 |
| EdgeGateway | 采样时间轴、环形缓冲、CRC、字节序、CAN 解码、重发去重 | STM32、RT-Thread、树莓派 4B、Linux 驱动与联调 |

![两个项目的学习路线入口](media/DriveLab-projects.png)

共 20 个阶段、73 个训练步骤。编程训练提供 116 道常规练习（含 27 个故障或需求变更工单），另有 20 道独立限时题，合计 731 组基础用例。面试准备按岗位整理了 60 道问题。题目按阶段组织，一道题可能对应多个步骤。

浏览器联测只覆盖可移植模块。它不能验证刷板、内核加载、实时性、真实网络和 ROS 2 行为。平台自验记录由学习者填写。测试与参考实现都在前端，适用于自学，不能用于防作弊考试。示例均为教学用途，请勿接入实际车辆控制系统。

## 递进训练、迁移与验收

- 从[队列与排空](https://cqgli.github.io/DriveLab/#path-d05)或[设备热拔插](https://cqgli.github.io/DriveLab/#path-e06)体验五步训练。先练基础与进阶，再完成模块函数，最后处理变化的需求和故障代码。同题重写、需求迁移和限时考核各自记录。
- 20 个阶段各有一道独立限时题，可选 15、30、60 或 90 分钟。计时和草稿留在当前浏览器，切换页面不会暂停。考核不提供提示，题目和测试在客户端公开，成绩用于自测。
- 在工作台下载工程并解压。在可信的 Linux 或 WSL2 环境运行 `python3 verify.py`，需要 CMake 3.16+、Make、g++ 和 Python 3.9+。先对当前工程做 CTest 回归，再运行 RAII、本地流套接字、条件变量和 poll 四组参考实验。回到同一阶段导入 `drivelab-result.json`。修改工程源码后旧报告失效。导入只核对版本与结果格式，不鉴别报告真伪。
- 在工作台关联自己的 GitHub 提交、PR 或 Issue。能力报告可导出 Markdown 进度，关联记录不自动推送。只分享自己允许公开的内容。

![异步处理阶段的递进训练与知识迁移](media/DriveLab-stages.png)

## 在自己的电脑上运行

仓库已经包含静态网站及编译资源。只需 Python 3.9 或更高版本，浏览器练习无需本地安装 C++ 编译器。

```sh
git clone https://github.com/cqgli/DriveLab.git
cd DriveLab
python -m http.server 8791 --bind 127.0.0.1 --directory docs
```

打开 [http://127.0.0.1:8791/](http://127.0.0.1:8791/)。Linux 或 macOS 上可将 python 换成 python3。Windows 安装 Python 后也可以双击 `Start-DriveLab.pyw`。请通过 HTTP 地址访问，直接双击 HTML 无法启动编译器。

**保存与迁移**　本站使用浏览器本地存储，草稿和进度不会自动跨设备同步。更换网址、浏览器或清除站点数据前，在「能力报告」下载备份，到新网址恢复。仅导入可信的个人备份，不要提交包含代码、日志或个人信息的备份文件。

## 修改和验证

```sh
python build.py
python checks.py
node test-course.cjs
g++ -std=c++17 build/test-course.cpp -o build/test-course
./build/test-course
```

- `page.html` 和根目录的 JS、CSS 负责界面与交互。修改后重新构建并提交生成的 docs 文件。不要直接修改生成的 index.html。
- `tracks.js` 管理阶段和课程，`curriculum.js` 保存递进、工单及限时题，`progress.js` 管理验收、评估与 GitHub 关联，`exercises.js` 与 `coaching.js` 管理题目、测试和提示。`workspace.js` 组装项目，`learning.js` 管理排期、错题和报告。
- 运行完整自测需要 Node.js 18+、g++。在 Linux 使用 `python3 native/test_verify.py` 检查本地回归工具。网页构建本身只依赖 Python 标准库。
- `docs/clang22` 存放浏览器编译器、Worker 与依赖，构建时保留该目录。GitHub Pages 从 main 分支的 docs 目录提供网站。
- [DriveTrace](DriveTrace/README.md)、[LogWindow](LogWindow/README.md) 与 [入门工程](starter/README.txt) 是可下载的参考材料。需要在本地构建原生模块时，请按各目录说明准备工具链。

欢迎提交问题和可复现的失败样例。请写明浏览器、页面路径、输入、预期与实际结果，并移除隐私信息。
