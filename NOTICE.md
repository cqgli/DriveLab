# DriveLab 版权与第三方组件

DriveLab 原创部分 © 2026 cqgli 及贡献者，以 [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0) 提供。许可全文见 LICENSE。再分发时请附带许可全文或其网址，并保留适用的通知。个人学习、非商业分享、机构使用的具体范围请查阅许可原文。许可不限制用户自己独立编写的代码。

## 第三方组件

下列组件沿用各自许可，DriveLab 的非商业条款不替代上游许可。

- docs/clang22 采用 [YoWASP Clang](https://github.com/YoWASP/clang) 22.0.0-git20695-13。加载器针对静态托管做了调整，资源按 gzip 分块。随附 LLVM、WASI 运行库及 [browser_wasi_shim](https://github.com/bjorn3/browser_wasi_shim) 0.4.2。上游说明、版权与许可见 [NOTICE.txt](docs/clang22/NOTICE.txt)。评测入口 judge.js 属于本站代码。
- LogWindow/vendor/current 和 previous 包含 [Foxglove MCAP](https://github.com/foxglove/mcap) C++ 两个版本及其测试样本，保留 MIT 许可。LogWindow/vendor/catch2 使用 [Catch2](https://github.com/catchorg/Catch2) v2.13.8，保留 Boost Software License 1.0。每个依赖目录包含许可文件，原始版本和样本路径见 [LogWindow 说明](LogWindow/README.md)。
- 外部课程、招聘网页和技术文档仅作学习参考，版权与商标属于原权利人。网站没有收录相关视频和 KITTI 原始数据。岗位链接可能失效，不能作为当前招聘状态的证明。
