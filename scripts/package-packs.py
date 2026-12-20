#!/usr/bin/env python3
"""Build deterministic Minecraft 1.21.1 ZIP packs without external dependencies."""
import argparse
import json
from pathlib import Path
import shutil
import zipfile

ROOT = Path(__file__).resolve().parents[1]
PACKS = {
    "cinematics-client": ("assets", 34),
    "cinematics-data": ("data", 48),
    "portal-chambers": ("data", 48),
    "postfx-presets": ("assets", 34),
    "showcase": ("scripts", 48),
    "ik-arm-client": ("assets", 34),
    "ik-arm-data": ("data", 48),
}


def build_pack(name, kind, version, output):
    source = ROOT / "packs" / name
    files = sorted(source.rglob("*"))
    if any(path.is_symlink() for path in files):
        raise ValueError(f"{name}: symlinks are not pack assets")
    if json.loads((source / "pack.mcmeta").read_text(encoding="utf-8"))["pack"]["pack_format"] != version:
        raise ValueError(f"{name}: expected Minecraft 1.21.1 pack format {version}")
    if not any(path.is_file() for path in (source / kind).rglob("*")):
        raise ValueError(f"{name}: no {kind} files")
    for path in files:
        if path.is_file() and path.suffix in {".json", ".mcmeta"}:
            json.loads(path.read_text(encoding="utf-8"))
    output.mkdir(parents=True, exist_ok=True)
    archive = output / f"lattice-{name}.zip"
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as pack:
        for path in files:
            if path.is_dir():
                continue
            relative = path.relative_to(source)
            if any(part.startswith(".") for part in relative.parts):
                continue
            member = zipfile.ZipInfo(relative.as_posix(), date_time=(1980, 1, 1, 0, 0, 0))
            member.compress_type = zipfile.ZIP_DEFLATED
            member.external_attr = 0o100644 << 16
            with path.open("rb") as input_file, pack.open(member, "w") as output_file:
                shutil.copyfileobj(input_file, output_file)
    return archive


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    parser.add_argument("packs", nargs="*", metavar="PACK")
    args = parser.parse_args()
    names = dict.fromkeys(args.packs or PACKS)
    for name in names:
        if name not in PACKS:
            parser.error(f"unknown pack: {name}")
    for name in names:
        print(build_pack(name, *PACKS[name], args.output))


if __name__ == "__main__":
    main()
