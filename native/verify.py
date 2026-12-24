"""Build an exported project from source on Linux and write a portable local report."""
import json
import platform
import subprocess
import sys
import tempfile
from pathlib import Path
from time import monotonic

root = Path(__file__).resolve().parent
manifest = json.loads((root / "stage.json").read_text(encoding="utf8"))
report = dict(manifest, system=platform.system(), machine=platform.machine(),
              format="DriveLab/native/1", steps=[], ok=False)
destination = root / "drivelab-result.json"


def run(name, args, cwd, timeout=180):
    start = monotonic()
    entry = {"name": name, "ok": False}
    report["steps"].append(entry)
    p = subprocess.run(args, cwd=cwd, stderr=subprocess.STDOUT, stdout=subprocess.PIPE,
                       timeout=timeout, text=True, errors="replace")
    entry["ms"] = int((monotonic() - start) * 1000)
    if p.returncode:
        print(p.stdout[-3000:])
        raise RuntimeError(name + " failed")
    entry["ok"] = True
    print(name, entry["ms"], "ms")
    return p.stdout


def verify():
    if platform.system() != "Linux":
        raise RuntimeError("Run this check on Linux or WSL2.")
    with tempfile.TemporaryDirectory(prefix="drivelab-") as tmp:
        run("configure", ["cmake", "-S", str(root), "-B", tmp, "-DCMAKE_BUILD_TYPE=Debug"], root)
        run("build", ["cmake", "--build", tmp, "-j", "2"], root, 600)
        listing = subprocess.run(
            ["ctest", "--show-only=json-v1"], cwd=tmp, text=True,
            stdout=subprocess.PIPE, timeout=30, check=True)
        tests = json.loads(listing.stdout)["tests"]
        disabled = any(prop["name"] == "DISABLED" and prop["value"]
                       for test in tests for prop in test.get("properties", []))
        if not tests or len(tests) != manifest["tests"] or disabled:
            raise RuntimeError(f"Expected {manifest['tests']} enabled tests, found {len(tests)}")
        run("ctest", ["ctest", "--output-on-failure", "--timeout", "10"], tmp)
        run("native-build", ["g++", "-std=c++17", "-pthread", str(root / "native.cpp"), "-o", "probe"], tmp)
        for name in ("ownership", "socket", "threads", "poll"):
            run(name, ["./probe", name], tmp, 10)
    report["ok"] = True


if __name__ == "__main__":
    try:
        verify()
    except (OSError, RuntimeError, subprocess.SubprocessError, ValueError) as error:
        print(error, file=sys.stderr)
    finally:
        destination.write_text(json.dumps(report, indent=2), encoding="utf8")
        print(destination)
    sys.exit(0 if report["ok"] else 1)
