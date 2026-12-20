# Lattice Demos

Lattice 示例和可选资源包，面向 Minecraft 1.21.1 / NeoForge。按场景安装；正常使用 Lattice 不需要安装这里的包。

```sh
python3 scripts/package-packs.py
```

| 包 | 安装位置 | 内容 |
| --- | --- | --- |
| `lattice-cinematics-client.zip` | 客户端 `resourcepacks/`，在游戏设置启用 | Nebula、Cobalt Blue 和场景演示的模型、贴图、声音、着色器 |
| `lattice-cinematics-data.zip` | 单人存档 `datapacks/` 或服务器世界同名目录；创建世界时选入 | Cobalt Blue、Dustlight、Gravity、Homecoming、Tidal 等舞台维度 |
| `lattice-portal-chambers.zip` | 实例的 `config/lattice/script-content/`，见下方 | Portal Chambers 维度与脚本包 |

**演示入口。** 客户端和数据包负责资源及维度注册。要播放 Nebula / Cobalt 等现有镜头，仍使用 Lattice 开发客户端的相应 Java 演示控制器；启用资源包本身不会播放影片。刷新客户端资源后重启对应演示。切换维度包前先退出测试世界；用新世界验证启用和移除，避免在仍依赖这些维度的存档中卸载。

## Portal Chambers

需要 Minecraft 1.21.1、NeoForge、Lattice 和通用 Javet 脚本引擎。已用官方 nightly 和独立打包的 Javet 在单人世界验证进出；通用伴随模组的首次安装仍在验证。退出游戏后，用 Python 3.11 或更新版本安装：

```sh
python3 scripts/package-packs.py portal-chambers
python3 scripts/install-script-demo.py dist/lattice-portal-chambers.zip --instance /path/to/instance
```

也可手动解压到 `config/lattice/script-content/lattice-demo-portal-chambers/`，让
`pack.mcmeta`、`data/` 和 `scripts/` 位于同一级。它们一起构成演示，不要只把 ZIP
放进存档的 `datapacks/`。进入新的单人测试世界后，用 `/trigger portal_start` 开始；
`/trigger portal_exit` 返回。先退出游戏，再移除上述目录；测试世界单独保存。

## PostFX Presets（候选）

用同一个后处理图和三组预设参数，演示 Cinematic、Noir、Vivid 的实时切换。
需要 Minecraft 1.21.1、NeoForge、Lattice 和通用 Javet 脚本引擎。

```sh
python3 scripts/package-packs.py postfx-presets
```

退出游戏，把 `dist/lattice-postfx-presets.zip` 解压到实例的
`config/lattice/script-content/lattice-demo-postfx-presets/`；确保 `pack.mcmeta`、
`assets/` 和 `scripts/` 同级。在测试世界中按 Alt+1、Alt+2、Alt+3 切换，
Alt+4 关闭。已在官方 Lattice nightly `1.0.0-nightly-2c0beac6e506` 的隔离 Minecraft 客户端中验证：三组预设的着色器均就绪、参数正确并实际出帧；关闭后停止出帧。

`examples/` 保留可编辑的模型、Shader DSL 源码、资源平台宿主示例以及 Nebula 字幕/素材说明。资源平台示例需要宿主显式批准来源、解析清单并注册入口。示例资源 ID 保持与 Lattice 一致，便于切换到外置资源包。

原始文件来自 [KasugaLibNext](https://github.com/KasugaLibGroup/KasugaLibNext)；字体的 OFL 授权随资源收录。

需要从源码重建素材时，可运行 `scripts/generate-nebula-starship-obj.py`、`scripts/generate-cobalt-beach.py` 或 `scripts/cobalt-blue.py --music <本地音源>`。这些脚本写入演示包工作副本；打包脚本和正常构建不会运行生成器。
