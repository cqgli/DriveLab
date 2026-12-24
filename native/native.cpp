// Linux-only reference labs. No external services or physical devices are used.
#include <algorithm>
#include <cerrno>
#include <condition_variable>
#include <deque>
#include <fcntl.h>
#include <mutex>
#include <poll.h>
#include <string>
#include <sys/socket.h>
#include <thread>
#include <unistd.h>
#include <utility>
#include <vector>

struct Fd {
    int value;
    explicit Fd(int fd) : value(fd) {}
    Fd(const Fd&) = delete;
    Fd& operator=(const Fd&) = delete;
    Fd(Fd&& other) noexcept : value(std::exchange(other.value, -1)) {}
    ~Fd() { if (value >= 0) ::close(value); }
};

bool ownership() {
    int raw = open("/dev/null", O_RDONLY);
    if (raw < 0) return false;
    {
        Fd a(raw);
        Fd b(std::move(a));
        if (a.value != -1 || fcntl(b.value, F_GETFD) == -1) return false;
    }
    return fcntl(raw, F_GETFD) == -1 && errno == EBADF;
}

bool socket_lab() {
    int pair[2];
    if (socketpair(AF_UNIX, SOCK_STREAM, 0, pair)) return false;
    Fd a(pair[0]), b(pair[1]);
    if (write(a.value, "G0,", 3) != 3 || write(a.value, "3|G1,7|", 7) != 7) return false;
    if (shutdown(a.value, SHUT_WR)) return false;
    std::vector<std::string> rows;
    std::string tail;
    char buf[2];
    ssize_t n;
    while ((n = read(b.value, buf, sizeof buf)) > 0) {
        for (int i = 0; i < n; ++i) {
            if (buf[i] == '|') {
                rows.push_back(tail);
                tail.clear();
            } else tail += buf[i];
        }
    }
    return !n && tail.empty() && rows == std::vector<std::string>{"G0,3","G1,7"};
}

class Channel {
    std::mutex mutex;
    std::condition_variable changed;
    std::deque<int> data;
    bool closed = false;
public:
    bool push(int n) {
        std::unique_lock<std::mutex> lock(mutex);
        if (closed || data.size() >= 2) return false;
        data.push_back(n);
        lock.unlock();
        changed.notify_one();
        return true;
    }
    bool pop(int& n) {
        std::unique_lock<std::mutex> lock(mutex);
        changed.wait(lock, [&]{ return closed || !data.empty(); });
        if (data.empty()) return false;
        n = data.front();
        data.pop_front();
        return true;
    }
    void stop() {
        {
            std::lock_guard<std::mutex> lock(mutex);
            closed = true;
        }
        changed.notify_all();
    }
};

bool threads() {
    Channel q;
    if (!q.push(1) || !q.push(2) || q.push(3)) return false;
    q.stop();
    if (q.push(4)) return false;
    std::vector<int> seen;
    std::thread worker([&]{int n; while (q.pop(n)) seen.push_back(n);});
    worker.join();
    Channel idle;
    bool received = true;
    std::thread waiter([&]{ int n; received = idle.pop(n); });
    idle.stop();
    waiter.join();
    return !received && seen == std::vector<int>{1, 2};
}

bool poll_lab() {
    int p[2];
    if (pipe(p)) return false;
    Fd input(p[0]);
    char c;
    {
        Fd output(p[1]);
        if (fcntl(input.value, F_SETFL, O_NONBLOCK) < 0) return false;
        if (read(input.value, &c, 1) != -1 || errno != EAGAIN) return false;
        if (write(output.value, "Q", 1) != 1) return false;
        pollfd reader{input.value, POLLIN, 0};
        if (poll(&reader, 1, 500) != 1 || !(reader.revents & POLLIN)) return false;
        if (read(input.value, &c, 1) != 1 || c != 'Q') return false;
    }
    pollfd reader{input.value, POLLIN, 0};
    return poll(&reader, 1, 500) == 1 && (reader.revents & POLLHUP);
}

int main(int argc, char** argv) {
    if (argc != 2) return 2;
    std::string name(argv[1]);
    if (name == "threads") return !threads();
    if (name == "poll") return !poll_lab();
    if (name == "socket") return !socket_lab();
    if (name == "ownership") return !ownership();
    return 2;
}
