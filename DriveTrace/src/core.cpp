#include "core.hpp"
#include <chrono>
#include <thread>
#include <stdexcept>
#include <algorithm>
#include <unordered_set>
#include <regex>
#include <cstdlib>
#include <iterator>

namespace dl {
Stream parse(std::istream& input,const std::string& channel) {
    std::string line;
    Stream rows;
    std::unordered_set<std::string> ids;
    static const std::regex row("([A-Za-z0-9_-]{1,48}),([0-9]{1,18})");
    auto next=[&]{
        if (!std::getline(input,line)) return false;
        if (!line.empty()&&line.back()=='\r') line.pop_back();
        return true;
    };
    if (!next()||line!=channel+"_id,time_ms") throw std::runtime_error("expected "+channel+"_id,time_ms");
    while(next()){
        const auto pos=channel+" line "+std::to_string(rows.size()+2);
        std::smatch fields;
        if (line.size()>80||!std::regex_match(line,fields,row)) throw std::runtime_error(pos+" invalid row");
        auto id=fields[1].str(); auto ms=std::stoll(fields[2].str());
        if(!ids.insert(id).second) throw std::runtime_error(pos+" duplicate ID");
        if(!rows.empty()&&ms<rows.back().ms) throw std::runtime_error(pos+" out of order");
        rows.push_back({id,ms});
    }
    if(input.bad()) throw std::runtime_error(channel+" read error");
    return rows;
}
const Event* select(const Stream& gps, Ms time, std::size_t i, Ms limit, Policy policy) {
    if (policy==Policy::Index) return i<gps.size()?&gps[i]:nullptr;
    auto at=std::lower_bound(gps.begin(),gps.end(),time,[](const Event& e,Ms t){return e.ms<t;});
    const Event* best=nullptr;
    if(at!=gps.end()&&(policy==Policy::Nearest||at->ms==time)) best=&*at;
    if(at!=gps.begin()){
        auto previous=std::prev(at);
        if(!best||time-previous->ms<=best->ms-time){
            best=&*std::lower_bound(gps.begin(),at,previous->ms,[](const Event& e,Ms t){return e.ms<t;});
        }
    }
    return best&&std::abs(time-best->ms)<=limit?best:nullptr;
}
Counts execute(const Stream& cameras,const Stream& gps,Policy policy,Ms limit,
               std::size_t capacity,int work_ms,std::ostream& output) {
    using Clock=std::chrono::steady_clock;
    struct Job {std::size_t index; Clock::time_point start;};
    Queue<Job> q(capacity);
    Counts c;
    std::vector<long long> times;
    output<<"camera_id,camera_ms,gps_id,gps_ms,delta_ms,wait_us\n";
    std::exception_ptr error;
    std::thread worker([&]{
        try {
            Job job{};
            while (q.pop(job)){
                auto wait=std::chrono::duration_cast<std::chrono::microseconds>(Clock::now()-job.start).count();
                times.push_back(wait);
                const auto& cam=cameras[job.index];
                const auto* pos=select(gps,cam.ms,job.index,limit,policy);
                output<<cam.id<<','<<cam.ms<<',';
                if(pos){++c.accepted;output<<pos->id<<','<<pos->ms<<','<<pos->ms-cam.ms;}
                else{++c.missing;output<<",,";}
                output<<','<<wait<<'\n';
                if(!output)throw std::runtime_error("output failed");
                if(work_ms)std::this_thread::sleep_for(std::chrono::milliseconds(work_ms));
            }
        } catch(...){error=std::current_exception();q.close();}
    });
    try {
        for(std::size_t i=0;i<cameras.size();++i){
            if(!q.push({i,Clock::now()}))break;
            if(work_ms)std::this_thread::sleep_for(std::chrono::milliseconds(10));
        }
    }catch(...){q.close();worker.join();throw;}
    q.close();worker.join();
    if(error)std::rethrow_exception(error);
    c.dropped=q.dropped;c.peak=q.peak;
    std::sort(times.begin(),times.end());
    if(!times.empty())c.p95_us=times[(times.size()*95+99)/100-1];
    return c;
}
}
