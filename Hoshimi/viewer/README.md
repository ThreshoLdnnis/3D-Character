# 星见 · 离线预览器源码

只想看角色时，下载 [已打包的举牌版](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-Live.html) 后用桌面浏览器打开。它会直接播放「举牌拜年」。在文件地址末尾加上 `#classic` 可以从普通待机开始。

## 从源码构建

先从发布页下载 [Hoshimi-Sheep.vrm](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-Sheep.vrm)，放在本仓库的 `Hoshimi/Hoshimi-Sheep2027/` 下，与 `LuckySheep.vrma` 并排。可用 [SHA256SUMS.txt](../SHA256SUMS.txt) 校验模型。

从仓库根目录运行以下命令。需要 Node.js 18 或更高版本与 npm。

```sh
cd Hoshimi
npm ci
npm run build
```

构建脚本读取 [已绑定的举牌模型](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-Sheep.vrm) 和 [正面概念图](../Hoshimi-V7/Concept.png)，将两者与浏览器代码嵌入 `dist/Hoshimi-Live.html`。生成后无需服务器或外部资源。修改预览器后再次构建即可，仓库内的原始模型和预览页会保留。

## 修改入口

| 文件 | 用途 |
| --- | --- |
| [v8.html](v8.html) | 页面布局、控件、原画对照层和打包占位符 |
| [v8.js](v8.js) | 加载 VRM，控制镜头、光线、表情、动作与透明截图 |
| [motion7.js](motion7.js) | 高踢、大跨步、展臂和侧抬腿的骨骼旋转 |
| [lift8.json](lift8.json) | 举牌动作的局部旋转四元数，按骨骼名组织，每秒 30 帧，含循环终点 |
| [build.cjs](../build.cjs) | 打包 JavaScript 并嵌入模型和原画 |

举牌时，右手骨骼带动模型内的手牌。预览器用 `greet()` 在相邻关键帧之间插值，用 `propVis()` 管理控件与手牌显示。更换模型后需要匹配手部绑定和道具材质名称。

查看 [Three.js 和 three-vrm 的许可说明](../Hoshimi-Sheep2027/Viewer-Licenses.txt)。构建会把这份说明复制到输出目录。第三方代码的许可证不涵盖角色、原画和手牌图案。
