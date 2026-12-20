# Shader DSL 示例

这个目录保留 JavaScript、Kotlin 和 Python 的类型化 Shader DSL 源码，方便比较
同一程序的 IR 和资源输出。GLSL 仍然放在独立的资源文件中，源码不会把 GLSL
嵌入 JavaScript、Kotlin 或 Python 字符串。

普通游戏入口使用独立的脚本资源包。

```sh
python3 scripts/package-packs.py showcase
python3 scripts/install-script-demo.py dist/lattice-showcase.zip --instance /path/to/instance
```

安装后，把 `lattice-postfx-presets.zip` 同时安装到脚本包目录，再在客户端按
`Alt+1` 到 `Alt+7` 运行 showcase 入口。这个入口使用公开的
`Game.rendering()`、`Game.scenes()`、`Game.cameras()`、`Game.ui()` 和
`Game.events()` API，不依赖核心仓库的 demo source set 或 demo Gradle 属性。

`tools/shader-showcase.py`、`tools/run-shader-showcase.sh` 和组合脚本保留历史
编译与录制参考。核心仓库已经移除 `exportShowcase` 和专用客户端启动属性，
因此这些脚本不会伪装成核心仓库的正常入口。需要验证当前迁移结果时运行：

```sh
node tests/showcase-pack.cjs
python3 scripts/package-packs.py showcase --output /tmp/lattice-demos-showcase
```
