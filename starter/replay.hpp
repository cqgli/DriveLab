#pragma once
#include <istream>
#include <vector>
using Times = std::vector<int>;

// 输入为已排序的毫秒时间戳，范围 0 至 1,000,000。-1 表示缺失。
inline int match(int camera, const Times& gps, int limit) {
    // TODO 2 选择绝对时间差最小的记录。同差取早，超过 limit 拒绝。
    return -1;
}

inline Times read_times(std::istream& input) {
    Times times;
    // TODO 3a 每次读入一个整数，保存到 times 中。
    return times;
}

inline Times replay(const Times& camera, const Times& gps, int limit) {
    Times result;
    // TODO 3b 每帧调用一次 match，把结果依次加入 result。允许复用定位。
    return result;
}
