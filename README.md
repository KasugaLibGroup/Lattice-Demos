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
| `lattice-postfx-presets.zip` | 实例的 `config/lattice/script-content/` | PostFX 预设脚本与资源 |
| `lattice-showcase.zip` | 实例的 `config/lattice/script-content/` | 黑洞、粒子、世界网格、场景、灯光、相机、UI 和后处理入口 |
| `lattice-ik-arm-client.zip` | 客户端 `resourcepacks/`，在游戏设置启用 | IK 机械臂模型、方块模型和模型代理声明 |
| `lattice-ik-arm-data.zip` | 单人存档 `datapacks/` 或服务器世界同名目录 | IK 机械臂数据驱动注册和状态机 |

**演示入口。** 客户端和数据包负责资源及维度注册，脚本包通过 Lattice 的公开脚本 API 创建客户端效果和场景。把需要的 ZIP 解压到实例的 `config/lattice/script-content/`，或者使用下面的安装脚本。启用资源包后按 `Alt+1` 到 `Alt+7` 运行 `lattice-showcase` 中的入口，按 `Alt+0` 清理所有脚本资源。Nebula、Cobalt Blue 和影片舞台继续使用各自的资源包，脚本包不会要求核心仓库提供 demo 专用 Java 类或 Gradle 属性。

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

## PostFX Presets

用同一个后处理图和三组预设参数，演示 Cinematic、Noir、Vivid 的实时切换。
需要 Minecraft 1.21.1、NeoForge、Lattice 和通用 Javet 脚本引擎。

```sh
python3 scripts/package-packs.py postfx-presets
```

退出游戏，把 `dist/lattice-postfx-presets.zip` 解压到实例的
`config/lattice/script-content/lattice-demo-postfx-presets/`；确保 `pack.mcmeta`、
`assets/` 和 `scripts/` 同级。在测试世界中按 Alt+1、Alt+2、Alt+3 切换，
Alt+4 关闭。已在官方 Lattice nightly `1.0.0-nightly-2c0beac6e506` 的隔离 Minecraft 客户端中验证：三组预设的着色器均就绪、参数正确并实际出帧；关闭后停止出帧。
Alt+4 关闭。这个包还跑过脚本回归与独立 OpenGL 像素比对。

## Generic script showcase

```sh
python3 scripts/package-packs.py showcase
python3 scripts/install-script-demo.py dist/lattice-showcase.zip --instance /path/to/instance
```

`lattice-showcase` 使用普通 `client` 脚本入口和公开的 `Game.rendering()`、`Game.scenes()`、`Game.cameras()`、`Game.ui()` 以及 `Game.events()` API。它不依赖核心仓库中的测试 source set。安装 PostFX 入口时同时安装 `lattice-postfx-presets.zip`，这样 `lattice_demo_postfx:color_grade` shader 也在资源栈中。

IK 机械臂是资源包和数据包组合。安装两个 `lattice-ik-arm-*.zip`，并使用提供 IK block entity 的独立 demo 源码时，资源声明会通过 Lattice 的普通资源栈和数据驱动注册加载。核心仓库不包含 IK demo 类、资源或启动属性。

`examples/` 保留可编辑的模型、Shader DSL 源码、资源平台宿主示例以及 Nebula 字幕/素材说明。资源平台示例需要宿主显式批准来源、解析清单并注册入口。示例资源 ID 保持与 Lattice 一致，便于切换到外置资源包。

`sources/` 保留从核心仓库分离出的 Java demo 和客户端回归入口，方便逐步重写或比较行为。普通安装路径使用 `packs/` 下的资源包和脚本包，不编译这些源文件。

原始文件来自 [KasugaLibNext](https://github.com/KasugaLibGroup/KasugaLibNext)；字体的 OFL 授权随资源收录。

需要从源码重建素材时，可运行 `scripts/generate-nebula-starship-obj.py`、`scripts/generate-cobalt-beach.py` 或 `scripts/cobalt-blue.py --music <本地音源>`。这些脚本写入演示包工作副本；打包脚本和正常构建不会运行生成器。
