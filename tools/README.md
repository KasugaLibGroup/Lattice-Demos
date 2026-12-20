# 外部 demo 工具

这里的脚本保留素材生成、历史录制和独立验证逻辑。资源包的正常入口在
`scripts/package-packs.py`，不会调用核心仓库的 demo source set、Gradle 属性或
特殊启动任务。

Nebula 和旧 Shader Showcase 录制器保留为迁移参考。它们依赖已经从
KasugaLibNext 移除的内部 Java 控制器，因此不能作为当前核心库的启动入口。
当前可运行的验证入口是 `tests/` 下的资源包测试，以及 `packs/showcase` 的
公开脚本包。
