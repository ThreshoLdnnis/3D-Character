# 银发樱粉 · 3D Character

一张樱花树下的插画，做成了可以转身、眨眼、叉腰和举牌的三维角色。这个项目记录了从[原画](outputs/01-source.png)到实时预览的制作过程，采用 [Charakuru](https://github.com/nanocle/Charakuru)、Blender 和 Three.js。

**[下载完整 HTML 预览](https://github.com/ThreshoLdnnis/3D-Character/releases/download/silver-blossom-v1.0.0/Silver-Blossom-3D.html)**　·　[精修记录](outputs/渲染精修/银发樱粉-精修记录.md)　·　[网页源码与离线重建](studio/README.md)

下载后，用支持 WebGL 2 的浏览器打开 HTML。文件约 70.3 MiB，已包含模型、贴图、原画和播放器，可离线使用。

![银发樱粉原画与三维形象的制作阶段对照](outputs/渲染精修/原画与精修对照.png)

## 试着转一圈

| 想看什么 | 在预览里怎么做 |
| --- | --- |
| 对照角色与原画 | 选「原画对照」，保留默认的「双手叉腰」和「原画笑颜」 |
| 观察手指握持 | 选「举牌拜年」，再点「细看」里的「握牌特写」或「手牌背面」 |
| 确认头发和接缝 | 切换到「发顶分缝」「对侧耳后」「仰视颈部」，拖动旋转，滚轮放大 |
| 观察眼睑和嘴角 | 选「脸部」，从「自然」切回「原画笑颜」，拖动表情强度 |
| 比较材质 | 在日光、夕照和月光间切换，开关「电影柔光」和「轮廓描边」 |

最新的双手叉腰、羊年手牌、耳后发束修整和光影效果在 HTML 中。插画未展示的背面造型由制作时推定。角色的动态光照采用网页实时近似。

## 从原画到动作

[分步制作教程](outputs/从原画到虚拟形象.md)　·　[角色识别卡](outputs/角色识别卡.md)　·　[作画提示词](outputs/作画提示词.md)　·　[工程与模型下载](https://github.com/ThreshoLdnnis/3D-Character/releases/tag/silver-blossom-v1.0.0)

| 制作阶段 | 在仓库里查看 | 继续编辑 |
| --- | --- | --- |
| 设计与比例 | [八视图](outputs/02-views) · [三视图](outputs/三视图预览.png) | [图像套件](https://github.com/ThreshoLdnnis/3D-Character/releases/download/silver-blossom-v1.0.0/01-Images.charakit) |
| 造型与上色 | [拆分网格](outputs/04-mesh) · [五组贴图](outputs/05-materials) | [材质与比例](https://github.com/ThreshoLdnnis/3D-Character/releases/download/silver-blossom-v1.0.0/B03-Materials.blend) |
| 骨骼和表情 | [原画与绑定](outputs/银发樱粉-原画与绑定对照.png) · [四秒示范](outputs/银发樱粉-笑颜示范.mp4) | [绑定母版](https://github.com/ThreshoLdnnis/3D-Character/releases/download/silver-blossom-v1.0.0/B04-Rig.blend) · [眨眼时间线](https://github.com/ThreshoLdnnis/3D-Character/releases/download/silver-blossom-v1.0.0/B08-Blink.blend) |
| 光影与动作 | [渲染图库](outputs/渲染精修) · [网页源码](studio) | [渲染场景](https://github.com/ThreshoLdnnis/3D-Character/releases/download/silver-blossom-v1.0.0/B09-Render.blend) |

只看最终效果，下载顶部的独立 HTML 即可。跟做教程时可下载仓库并保留目录结构，依次打开 `outputs` 下的看图、网格、彩色模型、骨骼动作和表情练习页。大型工程、GLB 和两份 VRM 检查版放在独立的发行版中。它们对应制作各阶段，网页中的新动作和着色效果需在浏览器内查看。

## 文件与授权

角色、原画、模型、贴图和手牌按各自的权利与许可使用。公开展示不额外授予素材的修改、再分发或商业使用许可。仓库保留 [Three.js 与 OrbitControls](studio/vendor/THREE-LICENSE.txt) 和 [fflate](studio/vendor/FFLATE-LICENSE.txt) 的许可，Charakuru 本体请从上游项目获取。
