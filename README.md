# QingCrossing

Qing 系列的交互街区。滚轮或上下拖动改变俯仰，横拖旋转，右键、Shift 拖动或双指拖动平移，Ctrl + 滚轮或双指捏合缩放。点罗盘回原点。点击建筑或使用左右键聚焦，回车进入。Escape 从店铺返回原视角，再按一次回原点。右上角产品目录可直接跳转。系统偏好减少动态效果时，街景默认暂停。

![QingCrossing](preview.png)

| 店铺 | 用途 | 入口 |
| --- | --- | --- |
| QingSurface | 桌面整理 | [独立站](https://maihou.github.io/QingSurface/) |
| QingBoard | 采风与写作 | [功能导览](QingBoard.html) |
| QingPulse | 网页采集 | [功能导览](QingPulse.html) |
| QingForm | 形状测评 | [独立站](https://maihou.github.io/QingForm/) |
| QingBam | 我真的摔Q | [网页游戏](QingBam/index.html) |

## 本地运行

使用 Node.js 22.12+。仓库保留已构建的 bundle/city.js，运行 `npm run dev` 后访问 http://127.0.0.1:4826/ 即可预览。静态服务器直接读取磁盘文件。

开发时先执行 `npm ci`。修改 src 后执行 `npm run build`，刷新预览。服务器运行期间，另开终端执行 `npm test`，使用已安装的 Edge 或 CDP 环境变量指向的测试浏览器。截图保存在 .test-output 下。

## 扩建

src/district.js 以 32 为间隔生成路口，相机附近保留 5 × 5 个街区。每个路口四角各有四个地块，中心相对坐标为 x = ±6.8 或 ±13.05，z = ±7.3 或 ±13.3。原点北侧高架与南侧停车区需留空。

新增店铺时，按同一顺序追加 index.html 目录项和 src/city.js 的 sites 条目 [中心 x, 正面 z, 楼高, 基座高度]。建筑深度为 4，正面 z 等于地块中心 z + 2。周围普通建筑会自动避让。同步扩展 city.js 的屋顶、配色、动画、拾取高度及 print.js 的立面参数，检查 main.js 的聚焦距离和导航宽度，再补充 tests/check.mjs 的点击用例。

## 维护

- index.html 的产品目录提供站名、用途与链接。src/city.js 管理对应的建筑和动画，src/print.js 绘制印刷纹理，src/weather.js 管理雨和涟漪，src/main.js 负责相机与操作。
- 根目录适配 GitHub Pages 子路径。提交更新时包含重新生成的 bundle/city.js。保留 QingSurface.html 和 QingForm/index.html 以兼容历史链接。
- QingBam 是本地 QingBam 项目 dist/web 的 1.4.0 静态副本，不会自动同步。更新时同步整个目录及许可证。小Q使用 QingForm 的 q-flat.svg。
- Three.js 许可见 THREE-LICENSE.txt，GSAP 许可见 https://gsap.com/standard-license/ 。
- v1 基线为 a96e095。可用 git worktree add --detach ../QingCrossing-v1 a96e095 在独立目录查看。
