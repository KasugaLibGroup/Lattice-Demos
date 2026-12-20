# Nebula Sim

Nebula 的客户端资源和舞台数据已经迁移到 Lattice-Demos。核心仓库不再包含
Nebula Java 控制器、demo 专用 Gradle 属性或 Nebula 资源注入。

先生成并安装普通资源包和数据包。

```sh
python3 scripts/package-packs.py cinematics-client cinematics-data
```

把 `dist/lattice-cinematics-client.zip` 放入客户端的 `resourcepacks/` 并启用。
把 `dist/lattice-cinematics-data.zip` 放入测试存档的 `datapacks/`，再进入新世界验证
舞台维度。资源包只提供模型、贴图、声音、着色器和维度数据，不会向 Lattice 注入
Nebula 专用 Java 入口。

`sources/java/test-lattice-modelling-demo/nebula/` 保留原来的 Java 实现和回归参考，
用于迁移到独立 demo 工程或比较行为。仓库中的 `tools/nebula-sim.py` 也保留历史
录制逻辑，但不会再调用核心仓库已经删除的 Nebula 启动属性。普通安装和验证请使用
`packs/` 下的资源包。

素材生成器仍可生成资源包工作副本。

```sh
python3 scripts/generate-nebula-starship-obj.py
```

脚本不会修改核心仓库。字体授权文件随客户端资源包提供。
