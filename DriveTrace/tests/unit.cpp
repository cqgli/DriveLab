#include "core.hpp"
#include <iostream>
#include <sstream>
#include <future>
#include <stdexcept>
int main(){
    int count=0,failed=0;
    auto test=[&](bool ok,const char* name){
        if(!ok)++failed;
        ++count;std::cout<<(ok?"PASS ":"FAIL ")<<name<<"\n";
    };
    using namespace dl;
    const Stream g{{"P0",85},{"P1",85},{"P2",115}};
    auto hit=[&](Ms t,int limit,Policy policy=Policy::Nearest){
        auto p=select(g,t,0,limit,policy);return p?p->id:"-";
    };
    test(hit(100,15)=="P0","earlier and stable");
    test(hit(100,14)=="-","outside");
    test(hit(85,0)=="P0","exact duplicate");
    test(hit(80,10,Policy::Past)=="-","future forbidden");
    test(hit(114,30,Policy::Past)=="P0","past only");
    test(hit(116,1)=="P2","last record");
    test(!select({},0,0,10,Policy::Nearest),"empty");
    test(!select(g,0,3,0,Policy::Index),"index end");
    auto rejected=[](std::string text){
        std::istringstream in(text);
        try{parse(in,"gps");}catch(const std::runtime_error&){return true;}
        return false;
    };
    test(rejected("gps_id,time_ms\nx,1\nx,2"),"duplicate id");
    test(rejected("gps_id,time_ms\nx,2\ny,1"),"order");
    test(rejected("gps_id,time_ms\nx,1a"),"junk");
    test(rejected("camera_id,time_ms\nx,1"),"wrong header");
    test(rejected("gps_id,time_ms\nx,-1"),"negative");
    test(!rejected("gps_id,time_ms\r\nx,1\r\n"),"CRLF");
    Queue<int> q(2);q.push(1);q.push(2);q.push(3);q.close();int item=0;
    test(q.dropped==1&&q.peak==2,"bounded");
    test(!q.push(4),"close blocks pushes");
    test(q.pop(item)&&item==2&&q.pop(item)&&item==3&&!q.pop(item),"drain");
    Queue<int> empty(1);
    auto wait=std::async(std::launch::async,[&]{int x;return empty.pop(x);});
    empty.close();test(!wait.get(),"close wakes consumer");
    std::ostringstream out;auto stats=execute({{"C",85}},g,Policy::Nearest,0,2,0,out);
    test(stats.accepted==1&&out.str().find("C,85,P0,85,0,")!=std::string::npos,"output contract");
    std::cout<<"UNIT "<<count-failed<<"/"<<count<<"\n";return failed?1:0;
}
