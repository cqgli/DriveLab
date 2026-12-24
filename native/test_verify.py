"""Linux smoke test of the same runner shipped inside browser exports."""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as directory:
    work = Path(directory)
    for f in ("native.cpp", "verify.py"):
        shutil.copyfile(here / f, work / f)
    manifest = dict(stage="d05", tests=1, exportId="test")
    (work / "stage.json").write_text(json.dumps(manifest))
    (work / "CMakeLists.txt").write_text(
        "cmake_minimum_required(VERSION 3.16)\nproject(Lab LANGUAGES CXX)\n"
        "enable_testing()\nadd_executable(unit main.cpp)\nadd_test(NAME unit COMMAND unit)\n")
    for code in (0, 1):
        (work / "main.cpp").write_text("int main(){ return %d; }\n" % code)
        p = subprocess.run([sys.executable, str(work / "verify.py")], cwd=work)
        report = json.loads((work / "drivelab-result.json").read_text())
        assert p.returncode == code and report["ok"] == (code == 0)
        assert report["exportId"] == manifest["exportId"]
        assert report["steps"][-1]["name"] == ("poll" if code == 0 else "ctest")

    manifest["tests"] = 2
    (work / "stage.json").write_text(json.dumps(manifest))
    (work / "main.cpp").write_text("int main(){ return 0; }\n")
    p = subprocess.run([sys.executable, str(work / "verify.py")], cwd=work)
    report = json.loads((work / "drivelab-result.json").read_text())
    assert p.returncode == 1 and not report["ok"]
    assert report["steps"][-1]["name"] == "build"
