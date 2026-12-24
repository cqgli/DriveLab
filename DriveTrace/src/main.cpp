#include "core.hpp"
#include <iostream>
#include <fstream>
#include <stdexcept>
#include <charconv>
int main(int argc,char** argv){
    try {
        if (argc<3||argc>7)throw std::invalid_argument("usage: replay CAM.csv GPS.csv [nearest|past|index] [limit_ms] [capacity] [work_ms]");
        std::ifstream cam(argv[1]),gps(argv[2]);
        if(!cam||!gps)throw std::runtime_error("cannot open input");
        auto frames=dl::parse(cam,"camera"),pos=dl::parse(gps,"gps");
        std::string name=argc>3?argv[3]:"nearest";
        auto policy=dl::Policy::Nearest;
        if(name=="past")policy=dl::Policy::Past;
        else if(name=="index")policy=dl::Policy::Index;
        else if(name!="nearest")throw std::invalid_argument("unknown policy");
        auto arg=[&](int i,int fallback,int high){
            if(argc<=i)return fallback;
            std::string s=argv[i];int value=0;
            auto result=std::from_chars(s.data(),s.data()+s.size(),value);
            if(result.ec!=std::errc{}||result.ptr!=s.data()+s.size()||value<0||value>high)
                throw std::invalid_argument("invalid numeric option");
            return value;
        };
        auto limit=arg(4,15,1000000),work=arg(6,0,1000);
        std::size_t cap=argc>5?std::size_t(arg(5,1,1000000)):frames.size()+1;
        auto c=dl::execute(frames,pos,policy,limit,cap,work,std::cout);
        std::cout.flush();
        if(!std::cout)throw std::runtime_error("output failure");
        std::cerr<<"policy="<<name<<" limit_ms="<<limit<<" input="<<frames.size()
                 <<" accepted="<<c.accepted<<" missing="<<c.missing
                 <<" dropped="<<c.dropped<<" peak="<<c.peak<<" p95_us="<<c.p95_us<<"\n";
        return c.accepted+c.missing+c.dropped==frames.size()?0:3;
    }catch(const std::exception& e){std::cerr<<"ERROR "<<e.what()<<"\n";return 2;}
}
