#!/usr/bin/env python3
"""Install a Lattice script package ZIP in an existing Minecraft instance."""
import argparse
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import tempfile
import tomllib
import zipfile

MAX_BYTES = 128 * 1024 * 1024
MAX_MEMBERS = 4096
PACK_FORMATS = {34, 48}


def package_directory(manifest):
    name = manifest.get("name")
    if not isinstance(name, str) or not re.fullmatch(r"@[a-z0-9_.-]+/[a-z0-9_.-]+", name):
        raise ValueError("package.toml needs a scoped package name")
    return "lattice-demo-" + name.rsplit("/", 1)[1]


def validate_member(name, member):
    path = PurePosixPath(name)
    parts = name.split("/")
    kind = stat.S_IFMT(member.external_attr >> 16)
    if (not name or name in {".", ".."} or len(parts) > 24 or member.is_dir()
            or kind not in (0, stat.S_IFREG)
            or any(not re.fullmatch(r"[a-zA-Z0-9_][a-zA-Z0-9_.-]*", part) for part in parts)
            or (name != "pack.mcmeta" and (len(parts) < 2 or parts[0] not in ("assets", "data", "scripts")))):
        raise ValueError(f"unexpected ZIP member: {name!r}")
    return path


def install(archive, instance):
    instance = instance.resolve(strict=True)
    if not instance.is_dir():
        raise ValueError("instance must be an existing directory")
    config = instance / "config"
    parents = [config, config / "lattice", config / "lattice" / "script-content"]
    with zipfile.ZipFile(archive) as source:
        members = {}
        size = 0
        for member in source.infolist():
            path = validate_member(member.filename, member)
            if member.filename in members:
                raise ValueError(f"duplicate ZIP member: {member.filename!r}")
            size += member.file_size
            if size > MAX_BYTES or len(members) >= MAX_MEMBERS:
                raise ValueError("ZIP exceeds script package install limits")
            members[member.filename] = (path, member)
        required = {"pack.mcmeta", "scripts/package.toml"}
        if not required.issubset(members):
            raise ValueError("missing pack.mcmeta or scripts/package.toml")
        pack = json.loads(source.read("pack.mcmeta"))
        manifest = tomllib.loads(source.read("scripts/package.toml").decode("utf-8"))
        if pack.get("pack", {}).get("pack_format") not in PACK_FORMATS:
            raise ValueError("expected Minecraft 1.21.1 pack format 34 or 48")
        entry = manifest.get("entry", {})
        if not isinstance(entry, dict) or not any(entry.get(side) for side in ("common", "client", "server", "register")):
            raise ValueError("package.toml needs at least one script entry")
        if manifest.get("engine") != "lattice_javet:javet":
            raise ValueError("script packages must use lattice_javet:javet")
        dirname = package_directory(manifest)
        dest = parents[-1] / dirname
        if dest.exists() or dest.is_symlink():
            raise FileExistsError(dest)
        for directory in parents:
            if directory.is_symlink():
                raise ValueError(f"refusing symlinked config path: {directory}")
            directory.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(prefix=".script-install-", dir=parents[1]) as work:
            staged = Path(work) / dirname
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
    parser.add_argument("zip", type=Path, help="script package ZIP")
    parser.add_argument("--instance", required=True, type=Path, help="Minecraft instance directory")
    args = parser.parse_args()
    try:
        print(install(args.zip, args.instance))
    except (OSError, ValueError, zipfile.BadZipFile) as error:
        parser.exit(1, f"install failed: {error}\n")


if __name__ == "__main__":
    main()
