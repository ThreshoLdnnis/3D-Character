# 星见 · Hoshimi

[返回角色作品集](../README.md)　·　[演示视频](Hoshimi-Sheep2027/Greeting.mp4)　·　[下载完整工程](https://github.com/ThreshoLdnnis/3D-Character/releases/tag/hoshimi-v7.1)　·　[预览器源码](viewer/README.md)

![星见挥手、星形瞳孔、微笑、手指和水手服近景](Hoshimi-V7/Hoshimi-V7.png)

星见有银白色短发、猫耳和一双带金色星芒的蓝眼睛。领结上的宝石、腰间垂饰和裙边沿用同一个四角星图案。角色从一张[正面概念图](Hoshimi-V7/Concept.png)开始，经 Tripo Studio 生成基础几何体，再在本地修整面部、重建眼球与口腔、补发束、调整衣料和骨骼权重。项目参考了 [Charakuru](https://github.com/nanocle/Charakuru) 的角色制作思路。侧后方和口腔内部由三维制作补全。

**V7** 是不带手牌的标准版，适合看造型、表情和动作。**V7.1** 在同一角色上添加了「羊年大吉 2027」手牌和拜年动画。两版都带有无需联网的交互预览页。

## 先看效果，再选文件

| 目标 | 推荐下载 | 打开方式 |
| --- | --- | --- |
| 快速看动画 | [Greeting.mp4](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Greeting.mp4) · 7.6 MB | 无声，4.8 秒，1200 × 1040，30 fps |
| 操作角色、截透明图 | [举牌版 HTML](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-Live.html) · 88 MB | 下载到本地，用桌面 Chrome 或 Edge 打开 |
| 浏览无道具版本 | [标准版 HTML](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-V7-Live.html) · 87 MB | 同样可离线运行 |
| 获取标准版全套工程 | [Hoshimi-V7.zip](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-V7.zip) · 217 MB | 含 Blender、VRM、10 个动作、离线预览、高清图集和检测表 |
| 获取举牌版全套工程 | [Hoshimi-Sheep2027.zip](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-Sheep2027.zip) · 148 MB | 含已加载动作的 Blender 工程、VRM、VRMA、独立手牌、视频、透明图和预览页 |

> 大模型与打包好的浏览器页面都放在 [Hoshimi V7.1 发布页](https://github.com/ThreshoLdnnis/3D-Character/releases/tag/hoshimi-v7.1)。GitHub 的 **Code → Download ZIP** 仅包含仓库内的代码、图片、动作和检测资料。下载单个文件后可用 [SHA256SUMS.txt](SHA256SUMS.txt) 核对内容。

## 举牌动作与透明截图

| 星见举牌挥手 | 手指与握柄 |
| :---: | :---: |
| [![星见举牌时眨眼挥手](Hoshimi-Sheep2027/Greeting.png)](Hoshimi-Sheep2027/Greeting.mp4) | [![五指环绕白色手柄](Hoshimi-Sheep2027/Grip.png)](Hoshimi-Sheep2027/Grip.png) |

手牌沿小羊图案的白边建模，正面保留原图的手写字与数字，侧面做出厚度，背面用薄荷绿和金色星芒收尾。握柄直径约 18.6 毫米。整块手牌跟随右手骨骼，五根手指分别弯曲，左手可以独立挥动。

1. 打开举牌版 HTML，等待角色出现。点「举牌拜年」切回待机，再点一次重播。换到其他动作，预览器会自动隐藏手牌。
2. 拖动进度条定格。约 **1.4 秒**手牌降到低点，**2.4 秒**举回脸旁，**3.4 秒**眨眼挥手。保持「自然」表情可以看到默认眨眼。
3. 点「手牌特写」检查牌面，或选「手部」观察握持。左键拖动旋转，滚轮缩放，右键平移。点「透明 PNG」保存当前取景，画面不含背景和控制面板。

[操作界面](Hoshimi-Sheep2027/Controls.png) · [全身](Hoshimi-Sheep2027/Full.png) · [侧面](Hoshimi-Sheep2027/Side.png) · [背面](Hoshimi-Sheep2027/Back.png) · [透明人物图](Hoshimi-Sheep2027/Hoshimi-Transparent.png) · [透明牌面](Hoshimi-Sheep2027/Sheep-Cutout.png)

## 从概念图到可动模型

[![星见原画与正面模型的对照](Hoshimi-V7/Compare.png)](Hoshimi-V7/ModelSheet.png)

在预览器中选「全身」「特写」或「眼睛」，点击「原画对照」拖动分界线。左边是原画，右边是实时模型。按 `Esc` 退出。将正视图与原画按发梢到鞋底等高后，可以比较肩宽、腰带、颈部和鞋的位置。[比例图](Hoshimi-V7/Proportions.png)和[测量表](Hoshimi-V7/Proportions.csv)记录了像素读数，视角与发丝遮挡会影响结果。

| 部位 | 实现与查看方法 |
| --- | --- |
| [眼球和星瞳](Hoshimi-V7/Gaze.png) | 两颗眼球是独立的封闭网格。虹膜、星瞳和高光跟随左右眼骨骼。选「独立眼球」和「环视」，可从侧面检查转动范围。眼睑和睫毛用表情形变驱动。 |
| [唇形与口腔](Hoshimi-V7/Phonemes.png) | 唇缘、口腔内壁、上下牙列和舌体分开建模。「唇形」可切换五个元音，「牙齿与舌」可隔离内部结构。「说话」按预设元音演示，无需麦克风。 |
| [发根与侧鬓](Hoshimi-V7/Hair.png) | 在侧鬓、眉上发根和后颈补入 51 束曲面发束。用「鬓发」配合「转头」，观察下颌与发梢之间的距离。 |
| [水手服与织纹](Hoshimi-V7/Fabric.png) | 调整肩袖、门襟和裙褶的曲率，整理后领条纹、滚边和内衬。切换「织纹」或[四种光线](Hoshimi-V7/Illumination.png)比较布料、宝石和金属的反光。 |
| [大幅度动作](Hoshimi-V7/Athletic.png) | 裙摆用十条弹簧骨链和大腿碰撞体限制摆动，尾巴与前臂之间也设置了碰撞体。可以暂停高踢、展臂和大跨步，从不同角度检查袖口与裙边。 |

## 模型、动作与 Blender 工程

**标准版**有 1,298,222 个三角面、96 个骨骼节点、54 项人形骨骼映射、15 条弹簧骨链和 4 个胶囊碰撞体。保留了 4096 像素主贴图和 4 张服装贴图。电脑显存较少时，建议先看视频或[角色设定板](Hoshimi-V7/ModelSheet.png)。

| 文件 | 适用场景 |
| --- | --- |
| [Hoshimi.vrm](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi.vrm) · [10 段 VRMA](Hoshimi-V7/Actions) | 标准人物。动作包括招手、握拳、跨步、两种抬膝、左右高踢、大跨步、展臂和侧抬腿。 |
| [Hoshimi-Sheep.vrm](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-Sheep.vrm) · [LuckySheep.vrma](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/LuckySheep.vrma) | 在支持 VRM 1.0 和 VRM Animation 的播放器中先打开带手牌模型，再加载动作。仅打开模型可能显示 T 姿。 |
| [LuckySheep.glb](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/LuckySheep.glb) | 单独的立体手牌。局部原点在握柄中心，+Y 指向牌顶，+Z 朝向印刷面。 |
| [Hoshimi.blend](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi.blend) | 标准版保留 T 姿、相机、灯光及可编辑的材质节点。 |
| [Hoshimi-Sheep.blend](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-Sheep.blend) | 举牌工程已加载动画。打开后按空格播放，时间线标记了落牌、抬起、挥手和眨眼。 |

工程使用 Blender 5.3。要导入其他 VRMA，可先启用 [VRM Add-on for Blender](https://vrm-addon-for-blender.info/)，选中骨架后导入动作。浏览器中的举牌开关会同时切换姿势和道具可见性。第三方播放器需要自行管理道具显示，给标准版载入举牌动作不会生成手牌。导入 Blender 的骨骼关键帧也不包含播放器运行时计算的弹簧骨效果。

<details>
<summary><strong>查看动作检测数据和已知限制</strong></summary>

| 数据 | 范围 |
| --- | --- |
| [全身与握拳](Hoshimi-V7/Checks.csv) | 14 类全身动作共 200 个姿势，另有 51 个握拳状态 |
| [眼球和口腔](Hoshimi-V7/FaceChecks.csv) | 25 组视线角度、81 组口腔采样 |
| [高抬膝](Hoshimi-V7/HighKnee.csv) | 一个周期内的 92 个非重复采样帧 |
| [V6 / V7 对照](Hoshimi-V7/Stress.csv) | 两版各检查 90 个姿势。指定部位检出交叉的姿势从 15 个降到 0 个 |
| [举牌检查](Hoshimi-Sheep2027/使用说明.txt) | 检查 145 个姿势，含循环终点。配套骨骼动画中未检出手牌与角色相交 |

表格只统计列出的部位。极限高踢时深褶仍可能拉伸，极近侧视可见局部接缝。手牌检查未覆盖帧间插值、表情形变和动态发尾或裙摆。外部动捕、动作重定向及不同弹簧骨实现都可能改变结果。

部分服装与身体共用主网格。口腔针对动画近景制作，尚无独立下颌骨和完整 ARKit 面捕。浏览器、VRM 播放器和 Blender 使用的着色方式不同，颜色和高光可能略有差异。

</details>

## 本地构建与使用范围

[预览器源码与构建说明](viewer/README.md)包含 Three.js 场景、VRM 加载、相机、动作插值、表情和透明图导出。若要修改预览器，请先下载 [Hoshimi-Sheep.vrm](https://github.com/ThreshoLdnnis/3D-Character/releases/download/hoshimi-v7.1/Hoshimi-Sheep.vrm)，将它放入 `Hoshimi/Hoshimi-Sheep2027/`，与 `LuckySheep.vrma` 放在一起。使用 Node.js 18 或更高版本，在仓库根目录执行以下命令。

```sh
cd Hoshimi
npm ci
npm run build
```

生成文件位于 `Hoshimi/dist/Hoshimi-Live.html`，双击即可离线打开。若希望从普通待机开始，在浏览器地址末尾加上 `#classic`。

星见的 VRM 元数据保留了作者本人使用、个人非营利、允许修改和禁止再分发的设置。仓库公开展示不额外授予角色扮演、商用或再分发许可。[第三方组件许可](Hoshimi-Sheep2027/Viewer-Licenses.txt)适用于所列软件。角色、原画和手牌图案的使用范围以相应权利人的授权为准。
