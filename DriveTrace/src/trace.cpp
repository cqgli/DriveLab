#include <algorithm>
#include <charconv>
#include <chrono>
#include <cmath>
#include <fstream>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <string>
#include <thread>
#include <vector>

namespace {
struct Entry { long long ms; std::streampos pos; };
long long number(const std::string& text) {
    long long n=0;
    auto p=std::from_chars(text.data(),text.data()+text.size(),n);
    if(p.ec!=std::errc{} || p.ptr!=text.data()+text.size() || n<0 || n>86400000)
        throw std::runtime_error("expected an integer in [0,86400000]");
    return n;
}
double rate(const std::string& s) {
    if(s=="0.5")return 0.5;
    if(s=="1")return 1;
    if(s=="2")return 2;
    if(s=="4")return 4;
    throw std::runtime_error("rate must be 0.5, 1, 2 or 4");
}
void trim_cr(std::string& s){ if(!s.empty() && s.back()=='\r')s.pop_back(); }
}
int main(int argc,char** argv) {
    try {
        if(argc!=6)throw std::runtime_error("trace FILE START_MS END_MS RATE scan|play");
        std::ifstream in(argv[1],std::ios::binary);
        if(!in)throw std::runtime_error("cannot open file");
        auto lo=number(argv[2]),hi=number(argv[3]);
        double speed=rate(argv[4]);
        std::string mode=argv[5];
        if(lo>hi || (mode!="scan" && mode!="play"))throw std::runtime_error("invalid range or mode");
        std::string header,line;
        std::getline(in,header);trim_cr(header);
        if(header!="seq,camera_ms,gps_ms,speed_kmh,yaw_deg,range_cm,truth,pred_a,pred_b")
            throw std::runtime_error("invalid incident header");
        std::vector<Entry> index;
        while(in){
            auto at=in.tellg();
            if(!std::getline(in,line))break;
            trim_cr(line);
            if(std::count(line.begin(),line.end(),',')!=8)throw std::runtime_error("wrong field count");
            auto a=line.find(','),b=line.find(',',a+1);
            auto ms=number(line.substr(a+1,b-a-1));
            if(number(line.substr(0,a))!=static_cast<long long>(index.size()) ||
               (!index.empty()&&ms<index.back().ms))throw std::runtime_error("bad ID or time order");
            index.push_back({ms,at});
        }
        if(in.bad())throw std::runtime_error("read failed");
        in.clear();
        auto first=std::lower_bound(index.begin(),index.end(),lo,
            [](const Entry& e,long long x){return e.ms<x;});
        std::cout<<header<<'\n';
        using Clock=std::chrono::steady_clock;
        auto base=Clock::now();
        std::size_t sent=0;
        for(auto it=first;it!=index.end()&&it->ms<=hi;++it){
            in.seekg(it->pos);
            if(!std::getline(in,line))throw std::runtime_error("seek failed");
            trim_cr(line);
            if(mode=="play")std::this_thread::sleep_until(base+std::chrono::microseconds(
                static_cast<long long>((it->ms-first->ms)*1000/speed)));
            std::cout<<line<<'\n';
            if(mode=="play")std::cout.flush();
            ++sent;
        }
        std::cout.flush();
        if(!std::cout)throw std::runtime_error("write failed");
        std::cerr<<"indexed="<<index.size()<<" emitted="<<sent<<" rate="<<speed<<"\n";
        return 0;
    } catch(const std::exception& e){ std::cerr<<"ERROR "<<e.what()<<"\n";return 2; }
}
