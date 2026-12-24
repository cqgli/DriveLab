"""Validate the static distribution without requiring a local browser."""
from pathlib import Path
import gzip
import re
from zipfile import ZipFile
from io import BytesIO
import base64

root = Path(__file__).resolve().parent
docs = root / 'docs'
page = (docs / 'index.html').read_text('utf8')
assert 'LogWindow-win64' not in page
assert '/*@' not in page and '@APP@' not in page
assert (docs / 'LICENSE.txt').read_bytes() == (root / 'LICENSE').read_bytes()
assert (docs / '.nojekyll').is_file()
assert (docs / 'clang22/NOTICE.txt').is_file()
assets = re.findall(r'data:application/zip;base64,([^"]+)', page)
assert len(assets) == 2
for source in [docs / 'LogWindow.zip', *[BytesIO(base64.b64decode(x)) for x in assets]]:
    with ZipFile(source) as archive:
        assert archive.testzip() is None
        assert any(name.endswith('/LICENSE') for name in archive.namelist())
        assert not any(name.endswith('.exe') for name in archive.namelist())
for asset in ('llvm.core.wasm','llvm.core2.wasm','llvm.core3.wasm','llvm.core4.wasm','llvm-resources.tar'):
    chunks = sorted((docs / 'clang22').glob(asset + '.*.bin'))
    data = gzip.decompress(b''.join(p.read_bytes() for p in chunks))
    assert data and (not asset.endswith('wasm') or data.startswith(b'\0asm')), asset
print('Site, course archives, compiler assets and license files verified.')

