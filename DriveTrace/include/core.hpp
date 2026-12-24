#pragma once
#include <cstdint>
#include <vector>
#include <string>
#include <istream>
#include <stdexcept>
#include <utility>
#include <ostream>
#include <deque>
#include <mutex>
#include <condition_variable>

namespace dl {
using Ms = std::int64_t;
struct Event { std::string id; Ms ms; };
using Stream = std::vector<Event>;
enum class Policy { Index, Nearest, Past };
Stream parse(std::istream& input, const std::string& channel);
const Event* select(const Stream& gps, Ms camera, std::size_t ordinal, Ms limit, Policy policy);
struct Counts {
    std::size_t accepted=0, missing=0, dropped=0, peak=0;
    long long p95_us=0;
};
Counts execute(const Stream& cameras, const Stream& gps, Policy policy,
               Ms limit, std::size_t capacity, int work_ms, std::ostream& output);

// Single producer / single consumer. close() drains pending events.
template<typename T> class Queue {
    std::deque<T> pending_;
    std::mutex mu_;
    std::condition_variable ready_;
    std::size_t cap_;
    bool closed_=false;
public:
    std::size_t dropped=0, peak=0; // inspected after join only
    explicit Queue(std::size_t capacity):cap_(capacity) {
        if (!cap_) throw std::invalid_argument("capacity must be positive");
    }
    bool push(T value) {
        {
            std::lock_guard<std::mutex> lock(mu_);
            if (closed_) return false;
            if (pending_.size()==cap_) {pending_.pop_front(); ++dropped;}
            pending_.push_back(std::move(value));
            if (pending_.size()>peak) peak=pending_.size();
        }
        ready_.notify_one();
        return true;
    }
    bool pop(T& out) {
        std::unique_lock<std::mutex> lock(mu_);
        ready_.wait(lock,[&]{return closed_ || !pending_.empty();});
        if (pending_.empty()) return false;
        out=std::move(pending_.front());
        pending_.pop_front();
        return true;
    }
    void close() {
        {std::lock_guard<std::mutex> lock(mu_);closed_=true;}
        ready_.notify_all();
    }
};
}
