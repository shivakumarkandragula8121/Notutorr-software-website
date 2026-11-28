import os
import zipfile
import hashlib

dest_zip = os.path.join('Notutorr Software Version', 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip')
if os.path.exists(dest_zip):
    os.remove(dest_zip)

files_to_pack = []

# Top level scripts and configs
root_files = ['package.json', 'electron-builder.json']
for rf in root_files:
    if os.path.exists(rf):
        files_to_pack.append((rf, f'Notutorr Study Space/{rf}'))

# Helper scripts
helpers = {
    'Build-macOS-DMG.command': """#!/bin/bash
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"
echo "Building Notutorr Study Space for macOS..."
npm install
npm run dist:mac
echo "Build complete! Check release-builds/ for DMG."
""",
    'Start-Notutorr-macOS.command': """#!/bin/bash
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"
echo "Starting Notutorr Study Space..."
npx electron electron/main.cjs
"""
}

# Directories to pack
dirs_to_pack = ['build', 'data', 'dist', 'dist-server', 'electron']

with zipfile.ZipFile(dest_zip, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for name, content in helpers.items():
        z.writestr(f'Notutorr Study Space/{name}', content)
    
    for src, arcname in files_to_pack:
        z.write(src, arcname)
        
    for d in dirs_to_pack:
        if os.path.exists(d):
            for root, _, files in os.walk(d):
                for f in files:
                    full_p = os.path.join(root, f)
                    arc_p = 'Notutorr Study Space/' + full_p.replace('\\', '/')
                    z.write(full_p, arc_p)

size_bytes = os.path.getsize(dest_zip)
size_mb = round(size_bytes / (1024 * 1024), 1)

h = hashlib.sha256()
with open(dest_zip, 'rb') as f:
    while chunk := f.read(1024 * 1024):
        h.update(chunk)
sha256 = h.hexdigest().upper()

print('UPDATED_MAC_ZIP:', dest_zip)
print('BYTES:', size_bytes)
print('MB:', size_mb)
print('SHA256:', sha256)
