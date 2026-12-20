#!/usr/bin/env python3
"""Install the Portal Chambers ZIP in an existing Minecraft instance."""
import argparse
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import tempfile
import tomllib
import zipfile

REQUIRED = {"pack.mcmeta", "scripts/package.toml", "scripts/chambers.js",
            "data/portal_chambers/dimension/facility.json",
            "data/portal_chambers/dimension_type/facility.json"}
DIRNAME = "lattice-demo-portal-chambers"
MAX_BYTES = 16 * 1024 * 1024


def install(archive, instance):
    instance = instance.resolve(strict=True)
    if not instance.is_dir():
        raise ValueError("instance must be an existing directory")
    config = instance / "config"
    parents = [config, config / "lattice", config / "lattice" / "script-content"]
    dest = parents[-1] / DIRNAME
    if dest.exists() or dest.is_symlink():
        raise FileExistsError(dest)
    with zipfile.ZipFile(archive) as source:
        members = {}
        size = 0
        for member in source.infolist():
            name = member.filename
            path = PurePosixPath(name)
            parts = name.split("/")
            kind = stat.S_IFMT(member.external_attr >> 16)
            if (name in members or len(parts) > 16 or member.is_dir()
                    or kind not in (0, stat.S_IFREG)
                    or any(not re.fullmatch(r"[a-zA-Z0-9_][a-zA-Z0-9_.-]*", part) for part in parts)
                    or (name != "pack.mcmeta" and (len(parts) < 2 or parts[0] not in ("scripts", "data")))):
                raise ValueError(f"unexpected or duplicate ZIP member: {name!r}")
            size += member.file_size
            if size > MAX_BYTES or len(members) >= 512:
                raise ValueError("ZIP exceeds Portal Chambers install limits")
            members[name] = (path, member)
        if not REQUIRED.issubset(members):
            raise ValueError("missing Portal Chambers manifest, entrypoint or dimension")
        pack = json.loads(source.read("pack.mcmeta"))
        manifest = tomllib.loads(source.read("scripts/package.toml").decode("utf-8"))
        if pack.get("pack", {}).get("pack_format") != 48:
            raise ValueError("expected Minecraft 1.21.1 data pack format 48")
        if (manifest.get("name"), manifest.get("engine"), manifest.get("entry", {}).get("common")) != (
                "@lattice/portal-chambers", "lattice_javet:javet", ["chambers"]):
            raise ValueError("unexpected Portal Chambers script manifest")
        for directory in parents:
            if directory.is_symlink():
                raise ValueError(f"refusing symlinked config path: {directory}")
            directory.mkdir(exist_ok=True)
        # Do not expose incomplete content to Lattice's child-directory scan.
        with tempfile.TemporaryDirectory(prefix=".portal-install-", dir=parents[1]) as work:
            staged = Path(work) / DIRNAME
            staged.mkdir()
            for path, member in members.values():
                target = staged.joinpath(*path.parts)
                target.parent.mkdir(parents=True, exist_ok=True)
                with source.open(member) as input_file, target.open("xb") as output:
                    shutil.copyfileobj(input_file, output)
            if dest.exists() or dest.is_symlink():
                raise FileExistsError(dest)
            staged.rename(dest)
    return dest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", type=Path, help="lattice-portal-chambers.zip")
    parser.add_argument("--instance", required=True, type=Path, help="Minecraft instance directory")
    args = parser.parse_args()
    try:
        print(install(args.zip, args.instance))
    except (OSError, ValueError, zipfile.BadZipFile) as error:
        parser.exit(1, f"install failed: {error}\n")


if __name__ == "__main__":
    main()
