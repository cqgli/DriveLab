#include "replay.hpp"
#include <sstream>
#include <iostream>
#include <string>
int main(int argc, char** argv) {
    int count = 0, passed = 0;
    auto check = [&](bool ok, const char* name) {
        ++count;
        if (ok) ++passed;
        std::cout << (ok ? "PASS " : "FAIL ") << name << '\n';
    };
    Times gps{3,98,301,399};
    check(match(0,gps,15)==3 && match(400,gps,15)==399, "nearest");
    check(match(200,gps,15)==-1, "missing");
    check(match(100,{85,115},15)==85, "tie_and_boundary");
    check(match(100,{116},15)==-1, "over_limit");
    check(match(100,{},15)==-1, "empty_gps");
    check(match(100,{100},0)==100 && match(100,{101},0)==-1, "zero_limit");
    if (argc==1 || std::string(argv[1])!="match") {
        std::istringstream stream("0\n100 200\n300 400\n"), empty("");
        Times c{0,100,200,300,400};
        check(read_times(stream)==c && read_times(empty).empty(), "read_times");
        check(replay(c,gps,15)==Times{3,98,-1,301,399}, "drop");
        check(replay(c,{23,118,321,419},15)==Times(5,-1), "offset");
        check(replay({99,101},{100},1)==Times{100,100}, "reuse");
        check(replay({},gps,15).empty() && replay({5},{},15)==Times{-1}, "empty_stream");
        check(replay(c,gps,1)==Times{-1,-1,-1,301,399}, "tight_limit");
    }
    std::cout << "RESULT " << passed << "/" << count << '\n';
    return passed==count ? 0 : 1;
}
