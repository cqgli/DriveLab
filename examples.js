// Full C++17 examples. The optional second field identifies the fill-in expression.
const references13 = {
  tmpl: [`#include <type_traits>
template <typename T>
[[nodiscard]] bool parse_number(const std::string& text, T& out) {
    static_assert(std::is_unsigned_v<T> && !std::is_same_v<T, bool>);
    if (text.empty()) {
        return false;
    }

    constexpr T kMaxValue = std::numeric_limits<T>::max();
    T value = 0;
    for (const char ch : text) {
        if (ch < '0' || ch > '9') {
            return false;
        }
        const auto digit = static_cast<unsigned>(ch - '0');
        // 不能先乘再判断。无符号回绕会丢失越界信息。
        if (value > (kMaxValue - digit) / 10u) {
            return false;
        }
        value = static_cast<T>(value * 10u + digit);
    }

    // 所有校验通过后再提交，失败路径保留调用者的原值。
    out = value;
    return true;
}`, "value > (kMaxValue - digit) / 10u"],
  vec: [`#include <utility>
struct Sample {
    std::string id;
    int ms = 0;
};

std::vector<Sample> collect(std::istream& input, int count) {
    std::vector<Sample> samples;
    for (int i = 0; i < count; ++i) {
        Sample sample;
        if (!(input >> sample.id >> sample.ms)) {
            break;
        }
        samples.push_back(std::move(sample));
    }
    return samples;
}`, "samples.push_back(std::move(sample))"],
  file: [`std::vector<int> read_log(std::istream& input) {
    std::string line;
    std::vector<int> timestamps;
    std::getline(input, line);  // 跳过表头
    while (std::getline(input, line)) {
        const auto comma = line.find(',');
        if (comma == std::string::npos) {
            continue;
        }
        std::istringstream row(line.substr(comma + 1));
        int timestamp = 0;
        if (row >> timestamp) {
            timestamps.push_back(timestamp);
        }
    }
    return timestamps;
}`, "line.substr(comma + 1)"],
  d01: [`#include <cctype>
int bad_line(std::istream& input) {
    std::string line;
    std::set<std::string> seen_ids;
    int previous_ms = -1, line_number = 0;
    while (std::getline(input, line)) {
        ++line_number;
        auto comma = line.find(',');
        std::string id = line.substr(0, comma);
        if (comma == 0 || comma == std::string::npos || comma + 1 == line.size() ||
            !seen_ids.insert(id).second) {
            return line_number;
        }
        for (char c : id) {
            if (!std::isalnum(static_cast<unsigned char>(c))) {
                return line_number;
            }
        }
        int timestamp = 0;
        for (char c : line.substr(comma + 1)) {
            if (c < '0' || c > '9') {
                return line_number;
            }
            timestamp = timestamp * 10 + (c - '0');
            if (timestamp > 1000000) {
                return line_number;
            }
        }
        if (timestamp < previous_ms) {
            return line_number;
        }
        previous_ms = timestamp;
    }
    return 0;
}`, "!seen_ids.insert(id).second"],
  d02: [`#include <iterator>
int nearest(const std::vector<int>& gps, int camera_ms, int tolerance_ms) {
    const auto next_frame = std::lower_bound(gps.begin(), gps.end(), camera_ms);
    int best = -1;
    if (next_frame != gps.end() && *next_frame - camera_ms <= tolerance_ms) {
        best = *next_frame;
    }
    if (next_frame != gps.begin()) {
        const int earlier = *std::prev(next_frame);
        if (camera_ms - earlier <= tolerance_ms &&
            (best < 0 || camera_ms - earlier <= best - camera_ms)) {
            best = earlier;
        }
    }
    return best;
}`, "std::lower_bound(gps.begin(), gps.end(), camera_ms)"],
  d03: [`int first_failure(int build_status, int run_status, int compare_status) {
    if (build_status) {
        return 1;
    }
    if (run_status) {
        return 2;
    }
    return compare_status ? 3 : 0;
}`, "compare_status ? 3 : 0"],
  d04: [`std::vector<std::string> feed(std::string& tail, const std::string& block) {
    std::vector<std::string> messages;
    for (char ch : block) {
        if (ch == '|') {
            if (!tail.empty()) {
                messages.push_back(tail);
            }
            tail.clear();
        } else {
            tail += ch;
        }
    }
    return messages;
}`, "tail.clear()"],
  d05: [`std::vector<int> keep(const std::vector<int>& frames, int capacity) {
    std::deque<int> recent;
    for (int frame : frames) {
        recent.push_back(frame);
        if (recent.size() > static_cast<std::size_t>(capacity)) {
            recent.pop_front();
        }
    }
    return {recent.begin(), recent.end()};
}`, "recent.pop_front()"],
  d06: [`std::vector<int> slice(const std::vector<int>& timestamps, int start, int stop) {
    std::vector<int> indices;
    for (int i = 0; i < static_cast<int>(timestamps.size()); ++i) {
        if (start <= timestamps[i] && timestamps[i] < stop) {
            indices.push_back(i);
        }
    }
    std::stable_sort(indices.begin(), indices.end(),
                     [&](int i, int j) { return timestamps[i] < timestamps[j]; });
    return indices;
}`, "start <= timestamps[i] && timestamps[i] < stop"],
  d07: [`long long target(long long start, long long stamp, int numerator, int denominator,
                 int paused_ms) {
    if (stamp < start || numerator <= 0 || denominator <= 0) {
        return -1;
    }
    return (stamp - start) * denominator / numerator + paused_ms;
}`, "(stamp - start) * denominator / numerator + paused_ms"],
  d08: [`#include <unordered_set>
std::vector<int> missing(const std::vector<int>& recorded,
                         const std::vector<int>& received) {
    const std::unordered_set<int> seen(received.begin(), received.end());
    std::vector<int> missing_ids;
    for (const int id : recorded) {
        if (seen.count(id) == 0) {
            missing_ids.push_back(id);
        }
    }
    return missing_ids;
}`, "seen.count(id) == 0"],
  d09: [`int first_fault(const std::vector<int>& offsets, int limit) {
    for (int i = 0; i < static_cast<int>(offsets.size()); ++i) {
        if (offsets[i] < 0 || offsets[i] > limit) {
            return i;
        }
    }
    return -1;
}`, "offsets[i] < 0 || offsets[i] > limit"],
  d10: [`bool release_ok(int total, int accepted, int missing, int dropped, int peak, int capacity,
                int errors) {
    return std::min({total, accepted, missing, dropped, peak, capacity}) >= 0 &&
           accepted + missing + dropped == total && peak <= capacity && !errors;
}`, "accepted + missing + dropped == total"],
  e01: [`std::vector<int> sample(const std::vector<int>& raw, int interval_ms) {
    std::vector<int> samples;
    for (int i = 0; i < static_cast<int>(raw.size()); ++i) {
        samples.insert(samples.end(), {i, i * interval_ms, raw[i]});
    }
    return samples;
}`, "i * interval_ms"],
  e02: [`std::vector<int> enqueue(const std::vector<int>& ids, int capacity) {
    const int accepted = std::min(capacity, static_cast<int>(ids.size()));
    std::vector<int> queue(ids.begin(), ids.begin() + accepted);
    queue.push_back(static_cast<int>(ids.size()) - accepted);
    return queue;
}`, "std::min(capacity, static_cast<int>(ids.size()))"],
  e03: [`std::vector<int> push_bytes(int capacity, int position, int used, int requested) {
    const int written = std::min(capacity - used, requested);
    const auto next = (static_cast<long long>(position) + written) % capacity;
    return {written, static_cast<int>(next)};
}`, "std::min(capacity - used, requested)"],
  e04: [`unsigned checksum(const std::vector<int>& bytes) {
    constexpr unsigned kPolynomial = 0xA001u;
    unsigned crc = 0xFFFFu;
    for (const int byte : bytes) {
        crc ^= static_cast<unsigned>(byte);
        for (int bit = 0; bit < 8; ++bit) {
            const bool low_bit_set = (crc & 1u) != 0;
            crc = (crc >> 1) ^ (low_bit_set ? kPolynomial : 0u);
        }
    }
    return crc;
}`, "(crc >> 1) ^ (low_bit_set ? kPolynomial : 0u)"],
  e05: [`unsigned decode_ms(unsigned byte0, unsigned byte1, unsigned byte2, unsigned byte3) {
    return byte0 | (byte1 << 8) | (byte2 << 16) | (byte3 << 24);
}`, "byte0 | (byte1 << 8) | (byte2 << 16) | (byte3 << 24)"],
  e06: [`std::vector<int> debounce(const std::vector<int>& times, int window_ms) {
    std::vector<int> accepted;
    for (int timestamp : times) {
        if (accepted.empty() || timestamp - accepted.back() >= window_ms) {
            accepted.push_back(timestamp);
        }
    }
    return accepted;
}`, "accepted.empty() || timestamp - accepted.back() >= window_ms"],
  e07: [`std::vector<int> update(int expected, int actual, int cached, int fresh) {
    const bool complete = expected > 0 && expected == actual;
    return {complete, complete ? fresh : cached};
}`, "expected > 0 && expected == actual"],
  e08: [`int decode_speed(int id, int length, int low, int high) {
    return id == 0x123 && length >= 2 ? high * 256 + low : -1;
}`, "id == 0x123 && length >= 2"],
  e09: [`std::vector<int> unique_rows(const std::vector<std::string>& rows) {
    std::set<std::string> seen;
    std::vector<int> indices;
    for (int i = 0; i < static_cast<int>(rows.size()); ++i) {
        if (seen.insert(rows[i]).second) {
            indices.push_back(i);
        }
    }
    return indices;
}`, "seen.insert(rows[i]).second"],
  e10: [`std::vector<int> audit(const std::vector<int>& sequence) {
    std::set<int> unique_ids(sequence.begin(), sequence.end());
    const int unique_count = static_cast<int>(unique_ids.size());
    return {unique_count, static_cast<int>(sequence.size()) - unique_count,
            unique_count ? *unique_ids.rbegin() + 1 - unique_count : 0};
}`, "unique_count ? *unique_ids.rbegin() + 1 - unique_count : 0"],
  digit: [`bool digit(char c) {
    return c >= '0' && c <= '9';
}`, "c >= '0' && c <= '9'"],
  number: [`int number(const std::string& text) {
    int value = 0;
    for (const char ch : text) {
        value = value * 10 + (ch - '0');
    }
    return value;
}`, "value * 10 + (ch - '0')"],
  strict: [`int strict(const std::string& text) {
    if (text.empty()) {
        return -1;
    }
    int value = 0;
    for (const char ch : text) {
        if (ch < '0' || ch > '9') {
            return -1;
        }
        value = value * 10 + (ch - '0');
    }
    return value;
}`, "ch < '0' || ch > '9'"],
  commit: [`bool commit(const std::string& text, int& out) {
    if (text.empty()) {
        return false;
    }
    int value = 0;
    for (const char ch : text) {
        if (ch < '0' || ch > '9') {
            return false;
        }
        value = value * 10 + (ch - '0');
    }
    out = value;
    return true;
}`, "out = value"],
  bound: [`#include <cstdint>
[[nodiscard]] bool fits(unsigned value, unsigned digit) {
    constexpr unsigned kMaxValue = std::numeric_limits<std::uint16_t>::max();
    // 等于上限仍然合法。先检查再乘加，避免中间结果回绕。
    return value <= (kMaxValue - digit) / 10u;
}`, "(kMaxValue - digit) / 10u"],
  generic: [`#include <type_traits>
template <typename T>
[[nodiscard]] bool fits(T value, unsigned digit) {
    static_assert(std::is_unsigned_v<T> && !std::is_same_v<T, bool>);
    constexpr T kMaxValue = std::numeric_limits<T>::max();
    return value <= (kMaxValue - digit) / 10u;
}`, "std::numeric_limits<T>::max()"],
  bug0: [`std::vector<int> keep(const std::vector<int>& frames, int capacity) {
    std::deque<int> recent;
    for (int frame : frames) {
        recent.push_back(frame);
        if (recent.size() > static_cast<std::size_t>(capacity)) {
            recent.pop_front();
        }
    }
    return {recent.begin(), recent.end()};
}`],
  bug1: [`int decide(bool stop, int pending) {
    if (pending > 0) {
        return 1;
    }
    return stop ? 2 : 0;
}`],
  bug2: [`#include <iterator>
int nearest(const std::vector<int>& gps, int camera_ms, int tolerance_ms) {
    const auto next_frame = std::lower_bound(gps.begin(), gps.end(), camera_ms);
    int best = -1;
    if (next_frame != gps.end() && *next_frame - camera_ms <= tolerance_ms) {
        best = *next_frame;
    }
    if (next_frame != gps.begin()) {
        const int earlier = *std::prev(next_frame);
        if (camera_ms - earlier <= tolerance_ms &&
            (best < 0 || camera_ms - earlier <= best - camera_ms)) {
            best = earlier;
        }
    }
    return best;
}`],
  bug3: [`std::vector<std::string> feed(std::string& tail, const std::string& block) {
    std::vector<std::string> messages;
    for (char ch : block) {
        if (ch == '|') {
            if (!tail.empty()) {
                messages.push_back(tail);
            }
            tail.clear();
        } else {
            tail += ch;
        }
    }
    return messages;
}`],
  bug4: [`std::vector<int> push_bytes(int capacity, int position, int used, int requested) {
    const int written = std::min(capacity - used, requested);
    const auto next = (static_cast<long long>(position) + written) % capacity;
    return {written, static_cast<int>(next)};
}`],
  bug5: [`int decode_speed(int id, int length, int first, int second) {
    if (length < 2) {
        return -1;
    }
    if (id == 0x123) {
        return second * 256 + first;
    }
    if (id == 0x124) {
        return first * 256 + second;
    }
    return -1;
}`],
  bug6: [`std::vector<int> unique_rows(const std::vector<std::string>& rows) {
    std::set<std::string> seen;
    std::vector<int> indices;
    for (int i = 0; i < static_cast<int>(rows.size()); ++i) {
        if (seen.insert(rows[i]).second) {
            indices.push_back(i);
        }
    }
    return indices;
}`],
  based01: [`int width(const std::string& line) {
    auto comma = line.find(',');
    if (comma == std::string::npos || comma == 0 || comma + 1 == line.size() ||
        comma != line.rfind(',')) {
        return -1;
    }
    return static_cast<int>(comma);
}`, "static_cast<int>(comma)"],
  stepd01: [`int repeated(const std::vector<int>& ids) {
    std::set<int> seen;
    for (int i = 0; i < static_cast<int>(ids.size()); ++i) {
        if (!seen.insert(ids[i]).second) {
            return i;
        }
    }
    return -1;
}`, "!seen.insert(ids[i]).second"],
  moved01: [`std::vector<int> rejects(const std::vector<int>& ms) {
    std::vector<int> rejected;
    int previous_ms = -1;
    for (int i = 0; i < static_cast<int>(ms.size()); i++) {
        if (ms[i] < 0 || ms[i] < previous_ms) {
            rejected.push_back(i + 1);
        } else {
            previous_ms = ms[i];
        }
    }
    return rejected;
}`],
  fixd01: [`int field(const std::string& text) {
    if (text.empty() || text.size() > 6) {
        return -1;
    }
    int value = 0;
    for (char c : text) {
        if (c < '0' || c > '9') {
            return -1;
        }
        value = value * 10 + c - '0';
    }
    return value;
}`],
  based02: [`int right_index(const std::vector<int>& timestamps, int target) {
    return std::lower_bound(timestamps.begin(), timestamps.end(), target) -
           timestamps.begin();
}`, "std::lower_bound(timestamps.begin(), timestamps.end(), target) -\n           timestamps.begin()"],
  stepd02: [`int choose(int left, int right, int target) {
    return target - left <= right - target ? left : right;
}`, "target - left <= right - target ? left : right"],
  moved02: [`int causal(const std::vector<int>& gps, int timestamp, int max_age) {
    auto after = std::upper_bound(gps.begin(), gps.end(), timestamp);
    if (after == gps.begin()) {
        return -1;
    }
    --after;
    return timestamp - *after <= max_age ? static_cast<int>(after - gps.begin()) : -1;
}`],
  fixd02: [`#include <cstdlib>
int aligned(int stamp, int offset, int target, int limit) {
    return std::abs(stamp + offset - target) <= limit;
}`],
  based03: [`int status_code(const std::vector<int>& codes) {
    for (int status : codes) {
        if (status) {
            return status;
        }
    }
    return 0;
}`, "0"],
  stepd03: [`int failures(int build, int test, int pack) {
    return (build ? 1 : 0) | (test ? 2 : 0) | (pack ? 4 : 0);
}`, "(build ? 1 : 0) | (test ? 2 : 0) | (pack ? 4 : 0)"],
  moved03: [`std::vector<int> retry(const std::vector<int>& codes, int retries) {
    int attempts = 0;
    for (int status : codes) {
        ++attempts;
        if (status != 75 || attempts > retries) {
            break;
        }
    }
    return {attempts, attempts ? codes[attempts - 1] : -1};
}`],
  fixd03: [`int tested(int planned, int ran, int failed) {
    return ran > 0 && ran == planned && failed == 0;
}`],
  based04: [`#include <utility>
std::vector<int> handoff(int value) {
    auto source = std::make_unique<int>(value);
    auto destination = std::move(source);
    return {source == nullptr, *destination};
}`, "{source == nullptr, *destination}"],
  stepd04: [`int residual(const std::string& text) {
    auto separator = text.rfind('|');
    return separator == std::string::npos ? static_cast<int>(text.size())
                                          : static_cast<int>(text.size() - 1 - separator);
}`, "separator == std::string::npos ? static_cast<int>(text.size())\n                                          : static_cast<int>(text.size() - 1 - separator)"],
  moved04: [`std::vector<int> demux(const std::vector<int>& events) {
    std::map<int, int> pending;
    std::vector<int> output;
    for (int event : events) {
        if (event == 0) {
            pending.clear();
        } else if (event > 0) {
            ++pending[event];
        } else if (pending[-event]) {
            output.push_back(-event);
            output.push_back(pending[-event]);
            pending[-event] = 0;
        }
    }
    return output;
}`],
  fixd04: [`int closes(const std::vector<int>& ids) {
    std::set<int> seen;
    for (int x : ids) {
        if (x >= 0) {
            seen.insert(x);
        }
    }
    return seen.size();
}`],
  based05: [`int ready(int stop, int size) {
    return stop || size > 0;
}`, "stop || size > 0"],
  stepd05: [`std::vector<int> fifo(const std::vector<int>& ops, int cap) {
    int queued = 0, consumed = 0, rejected = 0;
    for (int operation : ops) {
        if (operation) {
            if (queued == cap) {
                ++rejected;
            } else {
                ++queued;
            }
        } else if (queued) {
            --queued;
            ++consumed;
        }
    }
    return {consumed, rejected, queued};
}`, "{consumed, rejected, queued}"],
  moved05: [`std::vector<int> shutdown_queue(const std::vector<int>& events, int capacity) {
    std::deque<int> queue;
    std::vector<int> consumed;
    int rejected = 0;
    bool closed = false;
    for (int event : events) {
        if (event == -1) {
            closed = true;
        } else if (!event) {
            if (!queue.empty()) {
                consumed.push_back(queue.front());
                queue.pop_front();
            }
        } else if (closed || static_cast<int>(queue.size()) >= capacity) {
            ++rejected;
        } else {
            queue.push_back(event);
        }
    }
    if (closed) {
        consumed.insert(consumed.end(), queue.begin(), queue.end());
    }
    consumed.push_back(rejected);
    return consumed;
}`],
  fixd05: [`int action(int stop, int left) {
    if (left > 0) {
        return 1;
    }
    return stop ? 2 : 0;
}`],
  based06: [`int skip_count(const std::vector<int>& times, int start) {
    return std::lower_bound(times.begin(), times.end(), start) - times.begin();
}`, "std::lower_bound(times.begin(), times.end(), start) - times.begin()"],
  stepd06: [`std::vector<int> index_by_time(const std::vector<int>& times) {
    std::vector<int> indices;
    for (int i = 0; i < static_cast<int>(times.size()); i++) {
        indices.push_back(i);
    }
    std::stable_sort(indices.begin(), indices.end(),
                     [&](int i, int j) { return times[i] < times[j]; });
    return indices;
}`, "times[i] < times[j]"],
  moved06: [`std::vector<int> by_topic(const std::vector<int>& rows, int topic, int start, int stop) {
    std::vector<int> indices;
    for (int i = 0; i < static_cast<int>(rows.size()); ++i) {
        if (rows[i] % 10 == topic && rows[i] / 10 >= start && rows[i] / 10 < stop) {
            indices.push_back(i);
        }
    }
    std::stable_sort(indices.begin(), indices.end(),
                     [&](int x, int y) { return rows[x] < rows[y]; });
    return indices;
}`],
  fixd06: [`int messages(const std::vector<int>& timestamps, int start, int stop) {
    return std::count_if(timestamps.begin(), timestamps.end(),
                         [&](int t) { return t >= start && t <= stop; });
}`],
  based07: [`int playable(int stamp, int start, int num, int den) {
    return stamp >= start && num > 0 && den > 0;
}`, "stamp >= start && num > 0 && den > 0"],
  stepd07: [`int remaining(int delta, int speed, int elapsed) {
    if (speed <= 0) {
        return -1;
    }
    return std::max(
        0, static_cast<int>((static_cast<long long>(delta) + speed - 1) / speed) - elapsed);
}`, "std::max(\n        0, static_cast<int>((static_cast<long long>(delta) + speed - 1) / speed) - elapsed)"],
  moved07: [`std::vector<int> dispatch(const std::vector<int>& events) {
    int epoch = 0;
    bool paused = false;
    std::vector<int> indices;
    for (int i = 0; i < static_cast<int>(events.size()); ++i) {
        int event = events[i];
        if (event == -1) {
            ++epoch;
        } else if (event == -2) {
            paused = true;
        } else if (event == -3) {
            paused = false;
        } else if (!paused && event == epoch) {
            indices.push_back(i);
        }
    }
    return indices;
}`],
  fixd07: [`long long delay_ms(int delta, int factor) {
    return static_cast<long long>(delta) * factor;
}`],
  based08: [`int compatible(int offered, int requested) {
    return offered >= requested;
}`, "offered >= requested"],
  stepd08: [`std::vector<int> duplicates(const std::vector<int>& seq) {
    std::set<int> seen;
    std::vector<int> duplicates;
    for (int id : seq) {
        if (!seen.insert(id).second) {
            duplicates.push_back(id);
        }
    }
    return duplicates;
}`, "!seen.insert(id).second"],
  moved08: [`std::vector<int> gaps(const std::vector<int>& rows, int topic, int count) {
    std::set<int> seen(rows.begin(), rows.end());
    std::vector<int> missing;
    for (int i = 0; i < count; i++) {
        if (!seen.count(topic * 100 + i)) {
            missing.push_back(i);
        }
    }
    return missing;
}`],
  fixd08: [`std::vector<int> last_n(const std::vector<int>& ids, int depth) {
    int retained = std::min(depth, static_cast<int>(ids.size()));
    return {ids.end() - retained, ids.end()};
}`],
  based09: [`int valid_count(const std::vector<int>& values) {
    return std::count_if(values.begin(), values.end(), [](int x) { return x >= 0; });
}`, "return std::count_if(values.begin(), values.end(), [](int x) { return x >= 0; });"],
  stepd09: [`int percentile(const std::vector<int>& data) {
    std::vector<int> valid;
    for (int value : data) {
        if (value >= 0) {
            valid.push_back(value);
        }
    }
    if (valid.empty()) {
        return -1;
    }
    std::sort(valid.begin(), valid.end());
    return valid[(95 * valid.size() - 1) / 100];
}`, "valid[(95 * valid.size() - 1) / 100]"],
  moved09: [`int burst(const std::vector<int>& delays, int limit, int threshold) {
    int consecutive = 0;
    for (int i = 0; i < static_cast<int>(delays.size()); ++i) {
        consecutive = (delays[i] < 0 || delays[i] > limit) ? consecutive + 1 : 0;
        if (consecutive == threshold) {
            return i - threshold + 1;
        }
    }
    return -1;
}`],
  fixd09: [`int average(const std::vector<int>& values) {
    long long sum = 0;
    int count = 0;
    for (int value : values) {
        if (value >= 0) {
            sum += value;
            count++;
        }
    }
    return count ? static_cast<int>(sum / count) : -1;
}`],
  based10: [`int same(int source, int artifact, int report) {
    return source == artifact && artifact == report;
}`, "source == artifact && artifact == report"],
  stepd10: [`int budget(int total, int lost, int permille) {
    return total > 0 && lost <= total && 1000LL * lost <= 1LL * total * permille;
}`, "total > 0 && lost <= total && 1000LL * lost <= 1LL * total * permille"],
  moved10: [`#include <iterator>
int rollback(const std::vector<int>& log, int current) {
    std::set<int> available;
    for (int version : log) {
        if (version > 0) {
            available.insert(version);
        } else {
            available.erase(-version);
        }
    }
    auto it = available.lower_bound(current);
    return it == available.begin() ? -1 : *std::prev(it);
}`],
  fixd10: [`int publish(int total, int unique_count, int lost, int duplicate) {
    return total > 0 && total == unique_count + lost && !duplicate;
}`],
  basee01: [`int voltage(int raw) {
    return raw * 3300 / 4095;
}`, "raw * 3300 / 4095"],
  stepe01: [`int elapsed(int previous, int now) {
    return (now - previous + 65536) % 65536;
}`, "(now - previous + 65536) % 65536"],
  movee01: [`std::vector<int> timeline(const std::vector<int>& raw) {
    std::vector<int> timestamps;
    int elapsed = 0;
    for (int i = 0; i < static_cast<int>(raw.size()); i++) {
        if (i) {
            elapsed += (raw[i] - raw[i - 1] + 256) % 256;
        }
        timestamps.push_back(elapsed);
    }
    return timestamps;
}`],
  fixe01: [`int percent(int value) {
    return (value * 100 + 127) / 255;
}`],
  basee02: [`#include <cstdlib>
int jitter(int actual, int planned) {
    return std::abs(actual - planned);
}`, "std::abs(actual - planned)"],
  stepe02: [`int misses(const std::vector<int>& times, int period) {
    return std::count_if(times.begin(), times.end(), [&](int t) { return t > period; });
}`, "return std::count_if(times.begin(), times.end(), [&](int t) { return t > period; });"],
  movee02: [`std::vector<int> priority_fifo(const std::vector<int>& input, int capacity) {
    std::vector<int> queue;
    for (int event : input) {
        if (static_cast<int>(queue.size()) == capacity) {
            auto it = std::find_if(queue.begin(), queue.end(), [](int n) { return n > 0; });
            if (event > 0 || it == queue.end()) {
                continue;
            }
            queue.erase(it);
        }
        queue.push_back(event);
    }
    queue.push_back(input.size() - queue.size());
    return queue;
}`],
  fixe02: [`int balanced(int rx, int tx, int queued, int busy, int lost) {
    return rx == tx + queued + busy + lost;
}`],
  basee03: [`int contiguous(int cap, int pos, int n) {
    return std::min(cap - pos, n);
}`, "std::min(cap - pos, n)"],
  stepe03: [`std::vector<int> segments(int cap, int pos, int used, int requested) {
    int written = std::min(requested, cap - used);
    int first = std::min(written, cap - pos);
    return {first, written - first};
}`, "{first, written - first}"],
  movee03: [`std::vector<int> assign_dma(const std::vector<int>& events) {
    bool busy[2] = {};
    std::vector<int> assigned;
    for (int event : events) {
        if (event <= 0) {
            busy[-event] = false;
        } else {
            int i = !busy[0] ? 0 : !busy[1] ? 1 : -1;
            assigned.push_back(i);
            if (i >= 0) {
                busy[i] = true;
            }
        }
    }
    return assigned;
}`],
  fixe03: [`int used_bytes(int cap, int read, int write, int full) {
    return full ? cap : (write - read + cap) % cap;
}`],
  basee04: [`int sync_pos(const std::vector<int>& bytes) {
    for (int i = 1; i < static_cast<int>(bytes.size()); ++i) {
        if (bytes[i - 1] == 0xAA && bytes[i] == 0x55) {
            return i - 1;
        }
    }
    return -1;
}`, "bytes[i - 1] == 0xAA && bytes[i] == 0x55"],
  stepe04: [`std::vector<int> payload(const std::vector<int>& bytes) {
    if (bytes.empty() || static_cast<int>(bytes.size()) <= bytes[0]) {
        return {};
    }
    return {bytes.begin() + 1, bytes.begin() + 1 + bytes[0]};
}`, "{bytes.begin() + 1, bytes.begin() + 1 + bytes[0]}"],
  movee04: [`std::vector<int> recover(const std::vector<int>& bytes) {
    std::vector<int> payloads;
    for (int i = 0; i + 2 < static_cast<int>(bytes.size());) {
        if (bytes[i] == 0xAA && (bytes[i + 1] ^ 255) == bytes[i + 2]) {
            payloads.push_back(bytes[i + 1]);
            i += 3;
        } else {
            ++i;
        }
    }
    return payloads;
}`],
  fixe04: [`std::vector<int> pack_crc(int crc) {
    return {crc & 255, crc >> 8};
}`],
  basee05: [`int signed_byte(int byte) {
    return byte >= 128 ? byte - 256 : byte;
}`, "byte >= 128 ? byte - 256 : byte"],
  stepe05: [`int temperature(int lo, int hi) {
    int raw = lo + (hi << 8);
    return raw >= 32768 ? raw - 65536 : raw;
}`, "raw >= 32768 ? raw - 65536 : raw"],
  movee05: [`std::vector<int> decode_batch(const std::vector<int>& bytes, int big) {
    std::vector<int> values;
    for (int i = 1; i < static_cast<int>(bytes.size()); i += 2) {
        int first = bytes[i - 1], second = bytes[i];
        values.push_back(big ? first * 256 + second : second * 256 + first);
    }
    return values;
}`],
  fixe05: [`int in_bounds(int size, int off, int len) {
    return off <= size && len <= size - off;
}`],
  basee06: [`int read_state(int count, int nonblock) {
    if (count > 0) {
        return 1;
    }
    constexpr int kWouldBlock = -11;
    return nonblock ? kWouldBlock : 0;
}`, "nonblock ? kWouldBlock : 0"],
  stepe06: [`int poll_mask(int count, int gone, int error) {
    return (count ? 1 : 0) | (gone ? 16 : 0) | (error ? 8 : 0);
}`, "(count ? 1 : 0) | (gone ? 16 : 0) | (error ? 8 : 0)"],
  movee06: [`std::vector<int> unplug(const std::vector<int>& events) {
    std::deque<int> queue;
    bool live = true;
    std::vector<int> results;
    for (int event : events) {
        if (event == -1) {
            live = false;
        } else if (event == 0) {
            if (queue.empty()) {
                results.push_back(live ? -11 : -19);
            } else {
                results.push_back(queue.front());
                queue.pop_front();
            }
        } else if (live) {
            queue.push_back(event);
        }
    }
    return results;
}`],
  fixe06: [`int wakeups(const std::vector<int>& ops) {
    int pending = 0, wake_count = 0;
    for (int operation : ops) {
        if (operation) {
            if (pending++ == 0) {
                ++wake_count;
            }
        } else if (pending) {
            --pending;
        }
    }
    return wake_count;
}`],
  basee07: [`int transfer_status(int got) {
    if (got < 0) {
        return got;
    }
    constexpr int kExpectedMessages = 2;
    constexpr int kIoError = -5;
    return got == kExpectedMessages ? 0 : kIoError;
}`, "got == kExpectedMessages ? 0 : kIoError"],
  stepe07: [`int read_spi(const std::vector<int>& rx, int skip) {
    if (skip < 0 || static_cast<std::size_t>(skip) > rx.size() ||
        rx.size() - static_cast<std::size_t>(skip) < 2) {
        return -1;
    }
    return rx[skip] * 256 + rx[skip + 1];
}`, "rx[skip] * 256 + rx[skip + 1]"],
  movee07: [`std::vector<int> cached_reads(const std::vector<int>& events) {
    std::optional<int> cached;
    int failures = 0;
    std::vector<int> readings;
    for (int i = 1; i < static_cast<int>(events.size()); i += 2) {
        if (events[i - 1] == 2) {
            cached = events[i];
            failures = 0;
        } else if (++failures >= 2) {
            cached.reset();
        }
        readings.push_back(cached.value_or(-1));
    }
    return readings;
}`],
  fixe07: [`int probe_ok(int ok, int id, int wanted) {
    return ok && id == wanted;
}`],
  basee08: [`int accepted(int id, int len, int flags) {
    return id == 0x123 && len >= 2 && len <= 8 && !flags;
}`, "id == 0x123 && len >= 2 && len <= 8 && !flags"],
  stepe08: [`int fresh(int stamp, int now, int ttl, int value) {
    return stamp <= now && now - stamp <= ttl ? value : -1;
}`, "stamp <= now && now - stamp <= ttl ? value : -1"],
  movee08: [`int latest(const std::vector<int>& pairs, int now, int ttl) {
    int latest_time = -1, value = -1;
    for (int i = 1; i < static_cast<int>(pairs.size()); i += 2) {
        int timestamp = pairs[i - 1];
        if (timestamp <= now && timestamp >= latest_time && pairs[i] >= 0) {
            latest_time = timestamp;
            value = pairs[i];
        }
    }
    return latest_time >= 0 && now - latest_time <= ttl ? value : -1;
}`],
  fixe08: [`int mmps(int raw) {
    return raw * 25 / 9;
}`],
  basee09: [`int backoff(int n) {
    return 100 << std::min(n, 5);
}`, "100 << std::min(n, 5)"],
  stepe09: [`std::vector<int> pending(const std::vector<int>& ids, int ack) {
    return {std::upper_bound(ids.begin(), ids.end(), ack), ids.end()};
}`, "{std::upper_bound(ids.begin(), ids.end(), ack), ids.end()}"],
  movee09: [`std::vector<int> windowed(const std::vector<int>& ids, int cap) {
    std::deque<int> window;
    std::vector<int> accepted;
    for (int id : ids) {
        if (std::find(window.begin(), window.end(), id) == window.end()) {
            accepted.push_back(id);
            window.push_back(id);
            if (static_cast<int>(window.size()) > cap) {
                window.pop_front();
            }
        }
    }
    return accepted;
}`],
  fixe09: [`int session_count(const std::vector<int>& ids) {
    std::set<int> seen;
    int total = 0;
    for (int id : ids) {
        if (id == -1) {
            seen.clear();
        } else {
            total += seen.insert(id).second;
        }
    }
    return total;
}`],
  basee10: [`int next_seq(int seq) {
    return (seq + 1) % 65536;
}`, "(seq + 1) % 65536"],
  stepe10: [`int gap(int last, int now) {
    return (now - last + 256) % 256 - 1;
}`, "(now - last + 256) % 256 - 1"],
  movee10: [`std::vector<int> inspect(const std::vector<int>& seq) {
    int last = -1, lost = 0, duplicates = 0, stale = 0;
    for (int sequence : seq) {
        if (sequence < 0 || last < 0) {
            last = sequence;
            continue;
        }
        int delta = (sequence - last + 256) % 256;
        if (!delta) {
            ++duplicates;
        } else if (delta >= 128) {
            ++stale;
        } else {
            lost += delta - 1;
            last = sequence;
        }
    }
    return {lost, duplicates, stale};
}`],
  fixe10: [`int mismatch(const std::vector<int>& counts) {
    for (int i = 0; i < static_cast<int>(counts.size()); i += 2) {
        if (counts[i] != counts[i + 1]) {
            return i / 2;
        }
    }
    return -1;
}`],
  examd01: [`std::vector<int> audit_clocks(const std::vector<int>& events) {
    std::map<int, int> last;
    std::vector<int> violations;
    for (int i = 0; i + 1 < static_cast<int>(events.size()); i += 2) {
        int& last_stamp = last[events[i]];
        if (events[i + 1] < last_stamp) {
            violations.push_back(i / 2);
        } else {
            last_stamp = events[i + 1];
        }
    }
    return violations;
}`],
  examd02: [`std::vector<int> bracket(const std::vector<int>& times, int target, int span) {
    int i = std::upper_bound(times.begin(), times.end(), target) - times.begin();
    if (!i || i == static_cast<int>(times.size()) || times[i] - times[i - 1] > span) {
        return {};
    }
    return {i - 1, i};
}`],
  examd03: [`std::vector<int> flaky(const std::vector<int>& codes) {
    std::vector<int> indices;
    for (int i = 1; i < static_cast<int>(codes.size()); i += 2) {
        if (codes[i - 1] && !codes[i]) {
            indices.push_back(i / 2);
        }
    }
    return indices;
}`],
  examd04: [`std::vector<int> sums(const std::vector<int>& stream) {
    std::vector<int> sums;
    for (int i = 0; i < static_cast<int>(stream.size());) {
        int length = stream[i++], sum = 0;
        if (i + length > static_cast<int>(stream.size())) {
            break;
        }
        while (length--) {
            sum += stream[i++];
        }
        sums.push_back(sum);
    }
    return sums;
}`],
  examd05: [`std::vector<int> limit_bytes(const std::vector<int>& sizes, int cap) {
    std::deque<int> queue;
    int used = 0;
    for (int size : sizes) {
        if (size <= cap) {
            while (!queue.empty() && used + size > cap) {
                used -= queue.front();
                queue.pop_front();
            }
            queue.push_back(size);
            used += size;
        }
    }
    std::vector<int> retained(queue.begin(), queue.end());
    retained.push_back(sizes.size() - queue.size());
    return retained;
}`],
  examd06: [`std::vector<int> merge_ranges(const std::vector<int>& bounds) {
    std::vector<std::pair<int, int>> ranges;
    for (int i = 1; i < static_cast<int>(bounds.size()); i += 2) {
        if (bounds[i - 1] < bounds[i]) {
            ranges.emplace_back(bounds[i - 1], bounds[i]);
        }
    }
    std::sort(ranges.begin(), ranges.end());
    std::vector<int> merged;
    for (auto [start, stop] : ranges) {
        if (merged.empty() || merged.back() < start) {
            merged.push_back(start);
            merged.push_back(stop);
        } else {
            merged.back() = std::max(merged.back(), stop);
        }
    }
    return merged;
}`],
  examd07: [`std::vector<int> schedule(const std::vector<int>& segments) {
    std::vector<int> times;
    int elapsed = 0;
    for (int i = 1; i < static_cast<int>(segments.size()); i += 2) {
        int speed = segments[i];
        if (speed > 0) {
            elapsed += (segments[i - 1] + speed - 1) / speed;
            times.push_back(elapsed);
        }
    }
    return times;
}`],
  examd08: [`int disorder(const std::vector<int>& ids) {
    int prev = -1;
    for (int i = 0; i < static_cast<int>(ids.size()); i++) {
        if (ids[i] >= 0 && ids[i] < prev) {
            return i;
        }
        prev = ids[i];
    }
    return -1;
}`],
  examd09: [`int worst_window(const std::vector<int>& delays, int width) {
    if (width <= 0) {
        return -1;
    }
    int faults = 0, peak = -1, begin_index = -1;
    for (int i = 0; i < static_cast<int>(delays.size()); i++) {
        faults += delays[i] < 0;
        if (i >= width) {
            faults -= delays[i - width] < 0;
        }
        if (i + 1 >= width && faults > peak) {
            peak = faults;
            begin_index = i - width + 1;
        }
    }
    return begin_index;
}`],
  examd10: [`int release_version(const std::vector<int>& reports, int ntests) {
    std::map<int, int> count;
    std::set<int> bad;
    for (int i = 1; i < static_cast<int>(reports.size()); i += 2) {
        count[reports[i - 1]]++;
        if (reports[i]) {
            bad.insert(reports[i - 1]);
        }
    }
    int best = -1;
    for (auto [version, runs] : count) {
        if (runs >= ntests && !bad.count(version)) {
            best = version;
        }
    }
    return best;
}`],
  exame01: [`std::vector<int> denoise(const std::vector<int>& values) {
    std::vector<int> filtered;
    for (int i = 2; i < static_cast<int>(values.size()); ++i) {
        std::vector<int> window{values[i - 2], values[i - 1], values[i]};
        std::sort(window.begin(), window.end());
        filtered.push_back(window[1]);
    }
    return filtered;
}`],
  exame02: [`std::vector<int> backlog(const std::vector<int>& incoming, int service) {
    int pending = 0, peak = 0;
    for (int n : incoming) {
        pending = std::max(0, pending + n - service);
        peak = std::max(peak, pending);
    }
    return {peak, pending};
}`],
  exame03: [`std::vector<int> complete(const std::vector<int>& events) {
    int active = 0, bad = 0;
    for (int e : events) {
        if (e > 0) {
            if (!active) {
                active = e;
            }
        } else if (active == -e) {
            active = 0;
        } else {
            ++bad;
        }
    }
    return {bad, active};
}`],
  exame04: [`std::vector<int> stuff(const std::vector<int>& data) {
    std::vector<int> encoded{126};
    for (int byte : data) {
        if (byte == 125 || byte == 126) {
            encoded.push_back(125);
            byte ^= 32;
        }
        encoded.push_back(byte);
    }
    encoded.push_back(126);
    return encoded;
}`],
  exame05: [`std::vector<int> adc12(const std::vector<int>& bytes) {
    std::vector<int> values;
    for (int i = 1; i < static_cast<int>(bytes.size()); i += 2) {
        int raw = bytes[i - 1] + ((bytes[i] & 15) << 8);
        values.push_back(raw >= 2048 ? raw - 4096 : raw);
    }
    return values;
}`],
  exame06: [`std::vector<int> read_many(const std::vector<int>& ops) {
    int pending = 0;
    std::vector<int> results;
    for (int operation : ops) {
        if (operation > 0) {
            pending += operation;
        } else {
            int take = std::min(pending, -operation);
            pending -= take;
            results.push_back(take ? take : -11);
        }
    }
    return results;
}`],
  exame07: [`std::vector<int> unwind(const std::vector<int>& rc) {
    std::vector<int> order;
    for (int i = 0; i < static_cast<int>(rc.size()); i++) {
        if (rc[i]) {
            while (i > 0) {
                order.push_back(--i);
            }
            break;
        }
    }
    return order;
}`],
  exame08: [`#include <cstdlib>
std::vector<int> plausible(const std::vector<int>& speed, int limit) {
    int last = -1;
    std::vector<int> indices;
    for (int i = 0; i < static_cast<int>(speed.size()); ++i) {
        if (speed[i] >= 0 && (last < 0 || std::abs(speed[i] - last) <= limit)) {
            last = speed[i];
            indices.push_back(i);
        }
    }
    return indices;
}`],
  exame09: [`std::vector<int> latest_by_device(const std::vector<int>& events) {
    std::map<int, int> positions;
    std::vector<int> latest;
    for (int i = 1; i < static_cast<int>(events.size()); i += 2) {
        int device = events[i - 1];
        if (!positions.count(device)) {
            positions[device] = latest.size();
            latest.push_back(events[i]);
        } else {
            latest[positions[device]] = events[i];
        }
    }
    return latest;
}`],
  exame10: [`std::vector<int> transit(const std::vector<int>& events) {
    std::set<int> active;
    for (int event : events) {
        if (event > 0) {
            active.insert(event);
        } else {
            active.erase(-event);
        }
    }
    return {active.begin(), active.end()};
}`],
};

function example13(k, fill = false) {
  const [sample, hole] = references13[k];
  // Include everything required by the appended exercise driver, even when
  // students replace the whole file with the example.
  const includes = new Set(['#include <iostream>', '#include <string>', '#include <vector>']);
  const headers = {
    algorithm:'min|max|count_if|sort|stable_sort|lower_bound|upper_bound|find|find_if',
    limits:'numeric_limits', cstddef:'size_t', memory:'make_unique',
    map:'map', set:'set', deque:'deque', optional:'optional', utility:'pair|move',
    sstream:'istringstream'
  };
  for(const [header,names] of Object.entries(headers)) {
    if(new RegExp('std::(?:'+names+')\\b').test(sample)) includes.add('#include <'+header+'>');
  }
  const body = sample.replace(/^#include .+\n/gm, line=>{includes.add(line.trim());return ''});
  return [...includes].sort().join('\n')+'\n\n'+(fill?body.replace(hole,'__TODO__'):body)+'\n';
}

function design13(k) {
  const notes = {
    digit:'字符界限写成字符常量，两个比较分别说明上下界。这样读者不需要记住 ASCII 编码。',
    number:'value 保存已读前缀的数值。题目保证至多六位，因此这里用 int。放宽长度后需要先检查溢出。',
    strict:'空串和非法字符尽早返回，让正常累积路径保持简单。这里的 -1 来自题目约定。',
    commit:'局部变量保存未完成的计算。只有所有字符都合法，调用方才会观察到新结果。',
    bound:'上限由 16 位类型推导，名称说明常量的含义。等于上限也要接受。[[nodiscard]] 提醒调用者使用判断结果。',
    generic:'static_assert 在编译时限制模板类型。numeric_limits 让同一段逻辑适用于不同位宽。',
    tmpl:'先检查再乘加，最后一次性写回。每个字符只读一次，时间 O(n)，额外空间 O(1)。试着解释为什么循环里不能更新 out。',
    vec:'Sample 将 ID 和时间绑定在一起，只有读齐一对才入队。移动对象后不再读取旧值。',
    file:'以 getline 的返回值控制循环，最后一行即使没有换行符也会被处理。这里沿用题目对有效 CSV 的约定。',
    d02:'先定位不早于相机时刻的候选，再检查前驱。两个方向分别检查迭代器边界，平局时保留更早帧。',
    d08:'哈希表只用于查询，输出仍按录制顺序生成。用额外空间换取平均线性时间。',
    moved05:'用独立状态记录是否关闭。关闭与队列为空是两个条件，已有消息仍需要消费。',
    e03:'先计算实际写入量，推进指针时先提升到更宽类型，取模后再转回接口要求的 int。',
    e04:'多项式用具名常量，位操作使用无符号数。将最低位判定从移位表达式中分离，便于对照协议。',
    fixe05:'先验证偏移，再用剩余长度判断字段是否完整，避免有符号加法溢出。'
  };
  return notes[k] || tips11[k][1] || tips11[k][0] || '逐条检查输入约束、失败分支和返回值。';
}

// Defective starter functions intentionally preserve the original ticket behaviour.
const tickets13 = {
  bug0: `std::vector<int> keep(const std::vector<int>& a, int cap) {
    return a;
}`,
  bug1: `int decide(bool stop, int pending) {
    return pending ? 1 : 0;
}`,
  bug2: `int nearest(const std::vector<int>& gps, int camera, int limit) {
    int x = -1;
    for (int t : gps) {
        if (std::abs(t - camera) <= limit &&
            (x < 0 || std::abs(t - camera) <= std::abs(x - camera))) {
            x = t;
        }
    }
    return x;
}`,
  bug3: `std::vector<std::string> feed(std::string& tail, const std::string& block) {
    tail.clear();
    std::vector<std::string> r;
    for (char c : block) {
        if (c == '|') {
            r.push_back(tail);
            tail.clear();
        } else {
            tail += c;
        }
    }
    return r;
}`,
  bug4: `std::vector<int> push_bytes(int cap, int pos, int used, int n) {
    return {n, (pos + n) % cap};
}`,
  bug5: `int decode_speed(int id, int len, int lo, int hi) {
    return id == 0x123 && len >= 2 ? hi * 256 + lo : -1;
}`,
  bug6: `std::vector<int> unique_rows(const std::vector<std::string>& rows) {
    std::set<std::string> s;
    std::vector<int> r;
    for (int i = 0; i < static_cast<int>(rows.size()); i++) {
        if (s.insert(rows[i].substr(rows[i].rfind(' ') + 1)).second) {
            r.push_back(i);
        }
    }
    return r;
}`,
  fixd01: `int field(const std::string& s) {
    int n = -1;
    std::istringstream(s) >> n;
    return n;
}`,
  fixd02: `int aligned(int a, int offset, int t, int limit) {
    return a + offset - t <= limit;
}`,
  fixd03: `int tested(int planned, int ran, int failed) {
    return !failed;
}`,
  fixd04: `int closes(const std::vector<int>& ids) {
    return std::count_if(ids.begin(), ids.end(), [](int n) { return n > 0; });
}`,
  fixd05: `int action(int stop, int left) {
    return stop ? 2 : (left ? 1 : 0);
}`,
  fixd06: `int messages(const std::vector<int>& ts, int a, int b) {
    std::set<int> s;
    for (int t : ts) {
        if (t >= a && t <= b) {
            s.insert(t);
        }
    }
    return s.size();
}`,
  fixd07: `long long delay_ms(int delta, int factor) {
    return unsigned(delta) * unsigned(factor);
}`,
  fixd08: `std::vector<int> last_n(const std::vector<int>& ids, int depth) {
    return {ids.begin(), ids.begin() + std::min(depth, static_cast<int>(ids.size()))};
}`,
  fixd09: `int average(const std::vector<int>& a) {
    if (a.empty()) {
        return -1;
    }
    int s = 0;
    for (int x : a) {
        s += std::max(x, 0);
    }
    return s / static_cast<int>(a.size());
}`,
  fixd10: `int publish(int total, int unique_count, int lost, int duplicate) {
    return total == unique_count + lost;
}`,
  fixe01: `int percent(int v) {
    return v * 100 / 256;
}`,
  fixe02: `int balanced(int rx, int tx, int queued, int busy, int lost) {
    return rx == tx + queued + lost;
}`,
  fixe03: `int used_bytes(int cap, int read, int write, int full) {
    return (write - read + cap) % cap;
}`,
  fixe04: `std::vector<int> pack_crc(int crc) {
    return {crc >> 8, crc & 255};
}`,
  fixe05: `int in_bounds(int size, int off, int len) {
    return off <= size;
}`,
  fixe06: `int wakeups(const std::vector<int>& ops) {
    return std::count(ops.begin(), ops.end(), 1);
}`,
  fixe07: `int probe_ok(int ok, int id, int wanted) {
    return id == wanted;
}`,
  fixe08: `int mmps(int raw) {
    return raw / 100 * 2500 / 9;
}`,
  fixe09: `int session_count(const std::vector<int>& ids) {
    std::set<int> s(ids.begin(), ids.end());
    s.erase(-1);
    return s.size();
}`,
  fixe10: `int mismatch(const std::vector<int>& counts) {
    int d = 0;
    for (int i = 0; i < static_cast<int>(counts.size()); i += 2) {
        d += counts[i] - counts[i + 1];
    }
    return d ? 0 : -1;
}`,
};


function signature13(k) {
  return problems10[k].code.split('using namespace std;')[1].split(' {\n')[0].trim()
    .replace(/\b(string|istream|vector)\b/g,'std::$1')
    .replace(/,\s*/g,', ').replace('template<class T>', 'template <typename T>')
    .replace('struct Sample { std::string id; int ms; };', 'struct Sample {\n    std::string id;\n    int ms = 0;\n};\n');
}
function starter13(k, blank = false) {
  const q = problems10[k];
  const includes = new Set(q.code.match(/^#include .+$/gm));
  if(k==='bug2') includes.add('#include <cstdlib>');
  const headers = [...includes].sort().join('\n')+'\n\n';
  if(blank) return headers+'// 独立写出接口与实现\n';
  if(tickets13[k]) return headers+tickets13[k]+'\n';
  return headers+signature13(k)+' {\n'+q.code.split(' {\n').at(-1);
}
