#include "replay.hpp"
#include <fstream>
#include <iostream>
int main(int argc, char** argv) {
    if (argc != 3) {
        std::cerr << "Usage: replay camera.txt gps.txt\n";
        return 2;
    }
    std::ifstream camera(argv[1]), gps(argv[2]);
    if (!camera || !gps) {
        std::cerr << "Could not open input files\n";
        return 2;
    }
    auto frames = read_times(camera);
    auto positions = read_times(gps);
    for (int t : replay(frames, positions, 15)) std::cout << t << '\n';
}
