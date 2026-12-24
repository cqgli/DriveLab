#define MCAP_IMPLEMENTATION
#include <mcap/mcap.hpp>
#include <algorithm>
#include <charconv>
#include <cmath>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <map>
#include <sstream>
#include <stdexcept>
namespace fs = std::filesystem;
using namespace mcap;

void check(const Status& status) {
  if (!status.ok()) throw std::runtime_error(status.message);
}
uint64_t number(std::string_view text) {
  uint64_t value{};
  const auto* end = text.data() + text.size();
  auto parsed = std::from_chars(text.data(),end,value);
  if (parsed.ec != std::errc{} || parsed.ptr != end) throw std::invalid_argument("expected unsigned nanoseconds");
  return value;
}
struct Empty : std::runtime_error { using std::runtime_error::runtime_error; };

// Reserve a same-directory staging folder. Publish only after closing and re-reading.
// A hard link fails if a different process already created the requested output.
struct Output {
  fs::path destination, dir, file;
  McapWriter writer;
  explicit Output(const std::string& name) : destination(name), dir(name+".partial"), file(dir/"data.mcap") {
    if (fs::exists(destination) || !fs::create_directory(dir)) throw std::runtime_error("output or staging directory exists");
  }
  void open(const std::string& profile) {
    McapWriterOptions options(profile);
    options.compression = Compression::None;
    options.chunkSize = 65536;
    check(writer.open(file.string(),options));
  }
  void publish() { fs::create_hard_link(file,destination); }
  ~Output() {
    writer.terminate();
    std::error_code ec;
    fs::remove(file,ec);
    fs::remove(dir,ec);
  }
};

void load(McapReader& reader, const std::string& path) {
  check(reader.open(path));
  check(reader.readSummary(ReadSummaryMethod::NoFallbackScan));
  if (!reader.statistics()) throw std::runtime_error("summary statistics required");
  for (const auto& index : reader.chunkIndexes())
    if (!index.compression.empty()) throw std::runtime_error("uncompressed MCAP required");
}
void inspect(const std::string& path) {
  McapReader reader;
  load(reader,path);
  auto messages = reader.readMessages();
  uint64_t count=0;
  std::map<std::string,uint64_t> topics;
  for (const auto& item : messages) {
    ++topics[item.channel->topic];
    ++count;
  }
  check(messages.status());
  if (reader.statistics()->messageCount != count) throw std::runtime_error("message count mismatch");
  std::cout << "messages=" << count << " chunks=" << reader.chunkIndexes().size() << '\n';
  for (const auto& [name,n] : topics) std::cout << name << ' ' << n << '\n';
}
void ingest(const std::string& input,const std::string& output) {
  std::ifstream poses(input);
  if (!poses) throw std::runtime_error("cannot open poses");
  Output out(output);
  out.open("");
  Schema schema("Pose3x4","jsonschema",R"({"type":"array","items":{"type":"number"},"minItems":12,"maxItems":12})");
  out.writer.addSchema(schema);
  Channel channel("/kitti/pose","json",schema.id,{{"clock","synthetic 100ms/frame"},{"layout","3x4 row major"}});
  out.writer.addChannel(channel);
  std::string line;
  uint64_t count=0;
  while (std::getline(poses,line)) {
    std::istringstream row(line);
    std::ostringstream json;
    json << '[' << std::setprecision(17);
    for (int i=0;i<12;++i) {
      double x;
      if (!(row>>x) || !std::isfinite(x)) throw std::runtime_error("bad pose at line "+std::to_string(count+1));
      if (i) json << ',';
      json << x;
    }
    if (!(row >> std::ws).eof() || count>=UINT32_MAX) throw std::runtime_error("invalid pose columns or too many rows");
    auto text = json.str()+"]";
    const auto t=count*100000000ULL;
    Message msg{};
    msg.channelId=channel.id;
    msg.sequence=uint32_t(++count);
    msg.logTime=msg.publishTime=t;
    msg.data=reinterpret_cast<const std::byte*>(text.data());
    msg.dataSize=text.size();
    check(out.writer.write(msg));
  }
  if (poses.bad() || !count) throw std::runtime_error("empty or unreadable input");
  out.writer.close();
  McapReader verify;
  load(verify,out.file.string());
  if (verify.statistics()->messageCount!=count) throw std::runtime_error("write count mismatch");
  verify.close();
  inspect(out.file.string());
  out.publish();
}

// Source and destination use separate readers. Compare decoded record metadata and
// serialized bytes before either iterator advances and invalidates its current view.
bool equalRecord(const MessageView& a,const MessageView& b) {
  if (bool(a.schema)!=bool(b.schema)) return false;
  if (a.schema && (a.schema->name!=b.schema->name || a.schema->encoding!=b.schema->encoding
      || a.schema->data!=b.schema->data)) return false;
  const auto& x=a.message;
  const auto& y=b.message;
  return a.channel->topic==b.channel->topic && a.channel->metadata==b.channel->metadata
      && a.channel->messageEncoding==b.channel->messageEncoding && x.sequence==y.sequence
      && x.logTime==y.logTime && x.publishTime==y.publishTime && x.dataSize==y.dataSize
      && (!x.dataSize || std::memcmp(x.data,y.data,x.dataSize)==0);
}
void clip(const std::string& input,const std::string& output,const std::string& topic,
          uint64_t start,uint64_t stop) {
  if (start>=stop) throw std::invalid_argument("require start < stop");
  McapReader source;
  load(source,input);
  ReadMessageOptions options;
  options.startingAt(start).endingBefore(stop);
  options.topicFilter=[&](std::string_view name){ return name==topic; };
  options.readOrder=ReadMessageOptions::ReadOrder::LogTimeOrder;
  Output out(output);
  out.open(source.header()->profile);
  std::map<ChannelId,ChannelId> channels;
  std::map<SchemaId,SchemaId> schemas;
  uint64_t count=0,first=0,last=0;
  {
    auto view=source.readMessages(options);
    for (const auto& item : view) {
      auto msg=item.message;
      if (!channels.count(msg.channelId)) {
        auto channel=*item.channel;
        if (item.schema) {
          if (!schemas.count(channel.schemaId)) {
            auto schema=*item.schema;
            out.writer.addSchema(schema);
            schemas[channel.schemaId]=schema.id;
          }
          channel.schemaId=schemas.at(channel.schemaId);
        }
        out.writer.addChannel(channel);
        channels[msg.channelId]=channel.id;
      }
      msg.channelId=channels.at(msg.channelId);
      if (msg.logTime<start || msg.logTime>=stop || (count && msg.logTime<last) || item.channel->topic!=topic)
        throw std::runtime_error("selection invariant failed");
      check(out.writer.write(msg));
      if (!count++) first=msg.logTime;
      last=msg.logTime;
    }
    check(view.status());
  }
  if (!count) throw Empty("no matching messages");
  out.writer.close();
  McapReader dest;
  load(dest,out.file.string());
  if (dest.statistics()->messageCount!=count) throw std::runtime_error("wrong count after close");
  {
    auto original=source.readMessages(options);
    auto copy=dest.readMessages();
    auto current=copy.begin();
    uint64_t seen=0;
    for (const auto& item : original) {
      if (current==copy.end() || !equalRecord(item,*current)) throw std::runtime_error("round trip differs");
      ++seen;
      ++current;
    }
    check(original.status());
    check(copy.status());
    if (seen!=count || current!=copy.end()) throw std::runtime_error("unexpected copy length");
  }
  dest.close();
  out.publish();
  std::cout << "verified=" << count << " first_ns=" << first << " last_ns=" << last << '\n';
}
int main(int argc,char** argv) {
  try {
    const std::string cmd=argc>1?argv[1]:"";
    if (cmd=="info" && argc==3) inspect(argv[2]);
    else if (cmd=="ingest" && argc==4) ingest(argv[2],argv[3]);
    else if (cmd=="clip" && argc==7) clip(argv[2],argv[3],argv[4],number(argv[5]),number(argv[6]));
    else throw std::invalid_argument("logwindow info IN | ingest POSES OUT | clip IN OUT TOPIC START_NS STOP_NS");
    return 0;
  } catch (const Empty& e) { std::cerr << e.what() << '\n'; return 4; }
    catch (const std::invalid_argument& e) { std::cerr << e.what() << '\n'; return 2; }
    catch (const std::exception& e) { std::cerr << e.what() << '\n'; return 3; }
}
