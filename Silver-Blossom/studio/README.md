# 银发樱粉 · 网页预览源码

直接下载并在支持 WebGL 2 的浏览器中打开[单文件预览](../outputs/渲染精修/银发樱粉-3D模型预览.html)。默认显示「双手叉腰」，切换「举牌拜年」后可在「细看」里查看握杆和牌面正反两侧。

## 离线重建

在仓库根目录运行。脚本只用 Python 标准库，已用 Python 3.12.10 和 zlib 1.3.1 验证。

```sh
python studio/build.py --check
python studio/build.py --output preview.html
```

第一条命令在内存中与仓库里的成品逐字节比较。第二条命令将新页面写到根目录。省略参数运行 `python studio/build.py` 会覆盖仓库中原有的成品 HTML。

本版成品为 73,713,858 字节，SHA-256 为 `4e953c0c0a23c988759257c8fd5ba19f488c0f312a09f32775e49ac4198bc695`。其他压缩库版本可能生成不同的字节流。

## 修改角色展示

| 要修改的内容 | 入口 |
| --- | --- |
| 镜头、场景和表情 | [stage.js](stage.js) 与 [page.html](page.html) |
| 发丝、皮肤与衣物着色 | [主着色器](atelier/atelier.glsl)、[柔光](atelier/cinema/light.glsl)、[面部](atelier/face/face.glsl) 与 [服装](atelier/costume/costume.glsl) |
| 手臂动作和手牌 | [动作过渡](atelier/gala/poses.js)、[手牌与耳饰](atelier/gala/plaque.js) |
| 原画和五张贴图 | [原画](../outputs/01-source.png) 与 [材质](../outputs/05-materials/) |

模型、动作、发丝和光照采样已烘焙成网页用的二进制数据。步道使用已去除固定人物阴影的场景数据。修改网格拓扑时，需要同步更新对应的顶点索引、表情和动作数据。此构建只生成 HTML，不重新训练、绑定或导出模型。

[Three.js 与 OrbitControls](vendor/THREE-LICENSE.txt) 和 [fflate](vendor/FFLATE-LICENSE.txt) 随仓库提供，构建过程无需联网。角色制作过程与采样检查详见[精修记录](../outputs/渲染精修/银发樱粉-精修记录.md)。
