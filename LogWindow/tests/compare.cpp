#define MCAP_IMPLEMENTATION
#include <mcap/mcap.hpp>
#include <iostream>

// Same input and question in both binaries. No emulation of either library.
int main(int argc,char** argv) {
  if(argc!=2) return 2;
  mcap::McapReader reader;
  if(!reader.open(argv[1]).ok()) return 3;
  mcap::ReadMessageOptions q;
#ifdef PREVIOUS
  q.startTime=9; q.endTime=2;
#else
  q.startingAt(9).endingBefore(2);
#endif
  unsigned problems=0, rows=0;
  auto messages=reader.readMessages([&](const mcap::Status& s){
    ++problems;
    std::cerr<<s.message<<"\n";
  },q);
  for(const auto& item:messages) { (void)item; ++rows; }
  std::cout<<"rows="<<rows<<" problems="<<problems;
#ifndef PREVIOUS
  std::cout<<" invalid="<<(messages.status().code==mcap::StatusCode::InvalidMessageReadOptions);
#endif
  std::cout<<"\n";
  return 0;
}
