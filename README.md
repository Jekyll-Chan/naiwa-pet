# 奶蛙 · Naiwa

奶蛙双手搭在肚子上，眨一下眼，偷偷往右瞟。拖着它走，它就趴下来爬。等你忙起来，它在旁边扎马步、打太极。

| 惊鸿一瞥 | 捧腹大笑 | 太极推掌 |
| :---: | :---: | :---: |
| ![眨眼后向右回瞟](previews/states/idle.gif) | ![双脚站稳，弯腰捧腹再仰头笑](previews/states/jumping.gif) | ![扎马步，收掌再推掌](previews/states/running.gif) |
| **抱膀等待** | **贴地爬行** | **托腮检查** |
| ![抱臂歪头](previews/states/waiting.gif) | ![向右贴地爬行](previews/states/running-right.gif) | ![托腮思考](previews/states/review.gif) |

[全部动作](previews/all.gif) · [视频预览](previews/all.mp4) · [16 个注视方向](previews/look.gif) · [素材出处](SOURCES.md)

## 在 Mac 上使用

适用于支持本地 v2 自定义宠物的桌面客户端。需要先能在设置里看到 **Pets**。

1. 在 GitHub 点 **Code → Download ZIP**，解压后找到 [naiwa](naiwa) 文件夹。里面有 `pet.json` 和 `spritesheet.png`。
2. 在访达中按 **⇧⌘G**，输入 `~/.codex/`。如果还没有 `pets` 文件夹，先创建它。自定义过 `CODEX_HOME` 的用户，请使用该目录下的 `pets`。
3. 将整个 `naiwa` 文件夹复制进去。如果已有同名目录，请先备份。清单的默认路径应为 `~/.codex/pets/naiwa/pet.json`。
4. 在桌面客户端进入 **设置 → Pets**，刷新列表，选择 **奶蛙（Naiwa）**。如需显示悬浮窗，选择 **Show pet** 或输入 `/pet`。

客户端的本地宠物支持随版本而异。参见 [OpenAI Pets 使用说明](https://learn.chatgpt.com/docs/pets?surface=app)。本包采用桌面版扩展布局，网页版的上传尺寸要求可能不同。

## 动作一览

| 触发状态 | 动作 | 帧数 |
| --- | --- | ---: |
| 待机 | 惊鸿一瞥 | 6 |
| 向右或向左拖动 | 贴地爬行 | 每侧 8 |
| 打招呼 | 挥手 | 4 |
| 悬停 | 原地捧腹大笑 | 5 |
| 任务失败 | 低头失落 | 8 |
| 等待回应 | 抱膀歪头 | 6 |
| 任务进行中 | 太极推掌 | 6 |
| 检查 | 托腮思考 | 6 |
| 跟随视线 | 顺时针注视 | 16 个方向 |

奶蛙在拖动时爬行，待机时留在原位。动作触发与播放速度由客户端控制。安装桌宠本体只需复制两个文件，无需运行额外脚本。

## 图集

[透明 PNG](naiwa/spritesheet.png) 有 8 列、11 行，每格 192 × 208 像素，共 73 帧动画和 1 个静止姿势。标准动作在前 9 行，后 2 行是视线方向。大笑沿用客户端的 `jumping` 栏位，全程双脚着地。

[查看逐帧排列](previews/contact.png) · [查看视线方向](previews/look.gif)
