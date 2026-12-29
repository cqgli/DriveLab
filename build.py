from pathlib import Path
from zipfile import ZipFile as BaseZipFile, ZipInfo, ZIP_DEFLATED
from io import BytesIO
import base64
class ZipFile(BaseZipFile):
    """Same source produces the same timestamps for every build."""
    def writestr(self, name, data):
        info = ZipInfo(name)
        info.compress_type = ZIP_DEFLATED
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        super().writestr(info, data)


root = Path(__file__).resolve().parent
def read(p):
    return (root/p).read_text(encoding="utf8")
z=BytesIO()
with ZipFile(z,'w',ZIP_DEFLATED) as f:
    f.writestr("DriveLab/LICENSE", read("LICENSE"))
    for file in sorted((root/'starter').glob('*')):
        if file.suffix in {'.hpp','.cpp','.txt','.sh'}:
            f.writestr('DriveLab/'+file.name, file.read_text(encoding='utf8').rstrip()+'\n')
page=read("page.html").replace("@STYLE@",read("style.css")).replace("@SCENE@",read("scene.svg")).replace("@APP@",read("app.js")).replace("@ZIP@",base64.b64encode(z.getvalue()).decode())
page=page.replace("/*@COURSES*/",read("courses.js")).replace("/*@ROAD*/",read("road.js")).replace("/*@THEME*/",read("road.css"))
page=page.replace('/*@IV*/',read('interview.js')).replace('/*@IVSTYLE*/',read('interview.css'))
# Bundle verified reference source and the individual lessons into a portable page.
import json
def clean(p):
    return read(p).rstrip()+'\n'
bundle=BytesIO()
with ZipFile(bundle,'w',ZIP_DEFLATED) as zf:
    zf.writestr("DriveTrace/LICENSE", read("LICENSE"))
    for rel in ('README.md','CMakeLists.txt','demo.sh','ci.yml','.gitignore','include/core.hpp','src/core.cpp','src/main.cpp','tests/unit.cpp','tools/regression.py','tools/tcp_demo.py','data/camera.csv','data/gps.csv','data/incident.csv','src/trace.cpp','tests/seek.py','docs/roadmap.md','tools/incident.py'):
        zf.writestr('DriveTrace/'+rel,clean('DriveTrace/'+rel))
header=clean('starter/replay.hpp').replace('#pragma once','').strip()
body=clean('starter/tests.cpp').replace('#include "replay.hpp"','').replace('int main(int argc, char** argv)', 'int main()')
body=body.replace('argc==1 || std::string(argv[1])!="match"','true')
modes=[body.replace('if (true)', 'if (false)'),r'''#include <sstream>
#include <iostream>
int main() {
    std::istringstream cam("0 100 200 300 400"),gps("3 98 301 399");
    for(int t:replay(read_times(cam),read_times(gps),15)) std::cout<<t<<"\n";
}''',body]
page=page.replace('/*@STUDIO*/',read('studio.js')).replace('/*@STUDIOCSS*/',read('studio.css'))
page=page.replace('@CAPSTONE@',base64.b64encode(bundle.getvalue()).decode()).replace('@STARTER@',json.dumps([header,modes],ensure_ascii=False))

(root/"docs").mkdir(exist_ok=True)
page=page.replace('/*@PLATFORM*/',read('platform.js')).replace('/*@PLATFORMCSS*/',read('platform.css')).replace('@CASELOG@',json.dumps(clean('DriveTrace/data/incident.csv')))
page=page.replace('/*@PROJECTS*/',read('projects.js')+'\n'+read('window.js')+'\n'+read('tracks.js')+'\n'+read('path.js')+'\n'+read('exercises.js')+'\n'+read('editor.js')+'\n'+read('judge-ui.js')+'\n'+read('coaching.js')+'\n'+read('workspace.js')+'\n'+read('curriculum.js')+'\n'+read('examples.js')+'\n'+read('feedback.js')+'\n'+read('analyzer.js')+'\n'+read('learning.js')+'\n'+read('progress.js').replace('/*NATIVE_FILES*/{}',json.dumps({file:read('native/'+file) for file in ['verify.py','native.cpp']},ensure_ascii=False))).replace('/*@PROJECTCSS*/',read('projects.css')+'\n'+read('window.css')+'\n'+read('path.css')+'\n'+read('journey.css')+'\n'+read('judge.css')+'\n'+read('learning.css')+'\n'+read('progress.css')+'\n'+read('editor.css'))
project=root/'LogWindow'
page=page.replace('@MEASURED@',read('LogWindow/verified.json'))
with ZipFile(root/'docs'/'LogWindow.zip','w',ZIP_DEFLATED) as zf:
    zf.writestr("LogWindow/LICENSE", read("LICENSE"))
    for file in sorted(project.rglob('*')):
        rel = file.relative_to(project)
        if not file.is_file() or rel.parts[0] not in {'src','tools','tests','vendor','fixtures','.github','CMakeLists.txt','README.md','.gitignore','verified.json'} or '__pycache__' in rel.parts:
            continue
        zf.writestr('LogWindow/'+rel.as_posix(),file.read_bytes())
(root/"docs/index.html").write_text(page,encoding='utf8')

(root/'docs/LICENSE.txt').write_bytes((root/'LICENSE').read_bytes())
