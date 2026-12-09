# AGENTS.md

本文件用于管理 `plugins/dsh-ui-interaction/` 内的开发工作。`dsh-ui-interaction` 是一个**自包含的 profile 组合包**，目标是持续优化与改变 DeepSeek Harness Web（dsh web）的交互界面。外层 deepseek-harness 仓库根目录的 `AGENTS.md` 约定仍然适用；本文件补充本包特有的契约与不可回退的不变量。

## 项目定位

**这是一个 dsh web 交互界面的优化集合包**，而不是单个小补丁。它会以「一个 patch 层 + 一个浏览器端插件」的整体形态，逐步叠加多个交互优化。所有优化共享同一套基础结构（`dsh.bundle.patch` 补丁层 + `dsh.client` 浏览器端 + 自包含源码 + 构建/打包流水线），并通过 `cordis.patch.yml` 覆盖/替换内置表面。

**当前已实现的功能**：
1. **模型选择器优化** —— 把 composer 的模型选择从「单一按提供商分组的大列表」改成「先提供商、后模型」的两级下钻。
2. **外观主题** —— Claude 风格亮色使用 `#F7F6F3` 画布、`#A3442B` 主色；暗色使用 `#262624` 画布、`#D97757` 主色。配色通过 ui-theme 的 `ctx.theme.overrideTokens` 成对注册，字体栈与圆角刻度不变。
3. **侧边栏面板两列网格** —— 把左侧栏顶部的全局面板行（插件 / Superagent / 自动化任务 / 我的工作台 / 更多）从单列改成两列网格，5 个面板从 5 行压到 3 行，省下的高度全给下面的工作区列表。
4. **侧栏「新会话」主按钮** —— 把新会话按钮从「中性底 + 发丝线」改成与 composer 发送按钮同一套珊瑚橙色值（`button-info-fill` / `button-info-hover` / `label-on-color`）。
5. **输入框高亮描边** —— composer 的边界原本只是和卡片底色同调的 0.5px 发丝线（`--dsw-elevation-soft`），在暖米色主题上几乎看不见；加一圈珊瑚色 `outline` 环，输入时加深。
6. **全站过渡动效** —— 产品里 743 条会改颜色的状态规则只有 87 条（11.7%）声明了 `transition`，primitives 的 Button / Input / Menu / Pill / Tag / Tooltip 一条都没有，hover 与 focus 都是单帧硬切。本层补上这个底座：只过渡颜色/阴影/透明度（几何零改动），所有选择器包在 `:where()` 里让特异性归零，整体挂在 `prefers-reduced-motion: no-preference` 下，并在换明暗主题的两帧里自动停手（主题切换仍是瞬时换色，不会变成整页淡入）。
7. **品牌改版** —— 去掉 DeepSeek 的鲸鱼/鱼形 logo，**品牌文字保持不变**：隐藏 `FishLogo`（侧栏品牌 mark slot 的折叠态工具栏与展开态头部、新会话英雄区的动态鱼形头图），保留侧栏 `sidebar.brand.name` 的无 logo wordmark 文字。
8. **两组功能开关** —— 「交互与结构」（第 1/3/4/6/7 项，含原生菜单选项槽）与「外观主题」（第 2/5 项）各一个开关，在「插件」页本包卡片里独立开关；值存在 profile 的本包配置里（Host 设置命名空间），关闭立即撤下该组、打开立即挂回，不重启、不重装。
9. **隐藏其他插件的品牌块** —— ds-bot 在它自己的侧栏顶栏里渲染 `<span class="bt-brand">DS Bot</span>`；本层用这个稳定 class token 把它隐藏，规则带加长的 `:root` 选择器 + `!important`，层级高于所有者自己的 `.bt-brand` / `.bt-side-top .bt-brand` 规则。

**后续规划**：在本包内继续增加其它交互优化。每个新优化应遵循下文「新增一个优化功能」的流程，并与现有功能在同一 patch 层内共处。

## 当前功能：两级模型选择（provider → model）

`dsh-ui-interaction` 的浏览器端是内置 `@deepseek-ai/dsh-client-ui-model-selection` 表面（composer 的 `conversation.input.model` 席位 + `/model` popupSelect 命令，建立在共享的按会话模型目录之上）的自包含移植，唯一的行为变化是：composer 席位的 Model 下钻现在是**先提供商、再选该提供商的模型**，而不是一个按提供商分组的大列表。

- 它接入与内置版本相同的缝隙：`modelDirectories` 服务（`ModelDirectoryResolver`）、`/model` 命令贡献、`conversation.input.model` slot。
- **数据源（dsh 0.1.7 契约）**：目录不再来自已移除的 `session.models` RPC，而由两者合成 —— 「Host 代次共享目录 `ctx.remote.session.modelCatalog()`」（`catalog.ts` 的 `ModelCatalogDirectory`，一次读取服务全部会话，带 generation 失效）+「本会话持久化的 `modelSelection` projection」（`sessions.binding(id).session.projections.faceOf('modelSelection')`）；提交仍走 `remote.session.selectModel`。两个入口读同一份合成结果。`ctx.remote.session` 由 `@deepseek-ai/dsh-api-session-controller/remote` 声明（见下文类型面陷阱）。
- **菜单是 portal**：下拉渲染到 `document.body`（`.menu` 为 `position: fixed`，先以 `visibility: hidden` 在原点量一次真实尺寸，再夹取到视口内）。原因是 composer 轨道会滚动/裁剪绝对定位弹层。触发器留在席位自己的布局里，窄容器（`@container (width <= 360px)`）下标签收起、只留前导图标。键盘（Esc / ↑↓）与失焦关闭同时挂在触发器与 portal 菜单上。
- 本包的 `cordis.patch.yml` **禁用**内置的 `ui-model-selection` 行并**插入**本包自己的行。安装后它完全替换内置表面；不会同时启用内置包（两者会在同一 slot 上冲突）。
- **不要**依赖 workspace 包：`D:\plugin\deepseek-harness\packages\client\ui-model-selection` 是 0.1.0-rc.5 的开发副本；对照物是**已安装闭包里的同名包**及其 `lib/types/**/*.d.ts`。

### 原生模型菜单选项（0.1.23）

恢复版保留 conversation.input.model.options 子槽（list / session），在根菜单中 renderSlot，并传递 locked（含模型提交忙状态）、dismiss（同步回焦）及 reportFailure（菜单外 toast）。原生 ui-agent-team 通过此槽显示“启用智能体团队”；不得重写其投影、请求或关闭确认。键盘候选包含原生 button[role=switch] 并跳过 disabled；Portal 的 Esc / 方向键只处理一次。保存时禁用焦点控件产生的空 relatedTarget blur 不可误关菜单。选项动态出现导致尺寸变化时局部 ResizeObserver 重新定位，关闭时清理。

此版本只恢复原生选项，不能顺带接回已回退的组件动效模块。

## 当前功能：两组功能开关（switches.ts + 主机端 Config）

整包的每一项优化都归入**两个开关**之一，用户在「插件」页本包自己的页面里独立开关：

- **交互与结构（`interaction`）** —— 两级模型选择器（含 `conversation.input.model.options` 原生选项槽）、侧栏两列面板网格、珊瑚色「新会话」主按钮、全站过渡动效、去掉 logo 的品牌改版。
- **外观主题（`appearance`）** —— Claude 风格亮暗配色、字体与圆角刻度、composer 主色描边。

- **值住在 Host 配置里** —— 主机端 `src/index.ts` 声明 `Config`（两个 `volatile` 布尔）。Host 把本包这一行投影成设置命名空间 `dsh-ui-interaction`；浏览器端只通过 `ctx.configForms.get('dsh-ui-interaction')` 读写。写入会改写 profile 里本包那一行的 `config`，`volatile` 让 fiber 立即重解配置，接受后的 section 再经设置镜像回流到浏览器，所以一次拨动就是**即时挂载/拆除**：不重启、不重装、不刷新。
- **两个开关默认都开** —— `z.boolean().default(true)`：没写过 section 的安装行为与「没有开关的版本」完全一致；Host 根本不提供该命名空间（旧版 dsh、或不在 web profile）时，前端落在默认值，功能照旧全开，而不是静默消失。
- **前端不得把 `configForms` 写进静态 `inject`** —— 走 `ctx.inject(['configForms'], …)` 机会式绑定。写进 `export const inject` 的话，缺该服务的部署会让整个插件 fiber 永远等待，连主题一起失效。
- **挂载即闸门** —— `gateSwitch(ctx, model, field, mount, label)` 用一个 effect 订阅开关：开则 `mount()`（返回 tearDown），关则立刻 tearDown，插件卸载时统一拆除。`mount` 内部照旧用 `ctx.effect`（返回 disposer）或 `ctx.inject`（返回 fiber）登记，拆除时倒序执行 —— 模型两个入口先走，再撤它们读的服务。
- **卡片位置** —— `plugins.bundle.config`（keyed，键 = 包名 `dsh-ui-interaction`），渲染在「插件」页本包页面的 `data-plugin-config` 段里；该 slot 契约在 `slots.ts` **本地声明**，不 import plugin-manager 包（客户端 bundle 不依赖组合层）。
- **关闭 interaction 的已知后果** —— composer 的模型席位随之撤下，而内置 `ui-model-selection` 已被本包 patch 禁用，所以关掉这一组后 composer 不再有模型选择器（`/model` 命令也一起消失）。这是「关闭该组」的字面语义，不是缺陷。

**不可回退的不变量**：
- 两个开关默认必须是 `true`；**不得**为了"更干净"把默认值改成 `false`（那会让一次安装等于什么都没装）。
- 值必须走 Host 设置文档（`Config` + `ctx.configForms`）；**不得**改用 localStorage 之类绕过 profile 的存储，也不得反过来让前端自己拼 profile 写入。
- `configForms` 只能机会式获取（`ctx.inject`），**不得**进入静态 `inject` 列表。
- 同一时刻只允许一个写入在途；卡片在写入期间必须把行置为 disabled（revision fence 只能有一个持有者）。
- 任何新功能都要落进 `gateSwitch` 的两组之一，**不得**在 `apply` 顶层直接 `ctx.effect` 挂载功能；关闭一组必须能完整拆除（样式表、令牌层、slot 注册、服务、命令贡献都不残留）。

## 当前功能：亮暗外观主题（theme.ts）

`dsh-ui-interaction` 在浏览器端挂一层**外观主题**（`theme.ts`）：亮色和暗色分别按用户提供的 Claude 风格 JSON 映射到 ui-theme 别名，无需替换宿主组件。

- **接入缝隙** —— ui-theme（`@deepseek-ai/dsh-client-ui-theme`）是 `--dsw-*` 令牌样式表与配色的唯一权威，并向第三方开放 `ctx.theme`：`overrideTokens(source, { light, dark })` 把一个令牌图层压在当前主题之上（同一 source 再次调用即整层替换）。本包在 `apply` 里 `ctx.inject(['theme'], …)` 取得该服务，用 `overrideTokens('dsh-ui-interaction', THEME_TOKENS)` 注册，随 effect 卸载撤下。**亮/暗两值成对给出**，所以一层即覆盖两种配色，且不夺走用户的光照偏好（light / dark / system 仍由 Settings 决定）。
- **两个半边** —— `applyThemeTokens(theme)` 注册颜色层；`applyThemeStyle()` 注入插件自带样式表，承载令牌层表达不了的部分（默认字体栈、圆角刻度、Markdown 标题衬线、聊天与语法高亮）。二者都在 `apply` 的 `ctx.effect` 中挂载。
- **令牌落到哪** —— 由 ui-theme 自己的 presenter 写进 `body` 的内联自定义属性（`body.style.setProperty`），别名配色不由本模块直接写入 `body.style`。
- **亮色配色** —— 参考色值集中在 `theme.ts` 的 `L`：画布 `#F7F6F3`、侧栏 `#F0EFEB`、卡片与弹层 `#FFFFFF`、正文 `#2A2925`、主色 `#A3442B`、按钮前景 `#FFFFFF`。保留参考值，不套用旧暖纸质主题的亮度上限。编辑/文档预览面 `#FBFAF8` 与聊天代码块 `#F3F2EE` 需区分。
- **暗色配色** —— 参考色值集中在 `theme.ts` 的 `D`，按用途映射到 `THEME_TOKENS`：画布 `#262624`、侧栏 `#20201E`、卡片与弹层 `#30302D`、正文 `#E3DFD6`、主色 `#D97757`、按钮前景 `#201914`、链接 `#EDA184`。降眩光约束仍适用，`#FAF9F5` 仅用于聊天粗体，不用作常规正文。PDF 的文字选择背景必须保持半透明，否则会遮住底下的 PDF 字形。
- **亮暗附加样式** —— 通过宿主的 `body[data-ds-dark-theme]` 与 `body:not([data-ds-dark-theme])` 分开指定。只有现有 Shiki CSS 变量以及聊天粗体、内联代码文字、文本选区等没有对应 DSH 别名的部分走插件样式表；保留 Shiki 自己的语法分组和字形，不加载 TextMate 主题文件。不为没有对应表面的参考 token 创建空别名。
- **覆盖到的令牌组** —— 页面/抬升面与遮罩、发丝线 1–4、文字阶梯（primary / secondary / tertiary / caption / dimmed / foreground / inverted / shimmer）、品牌与按钮（primary / contrast / elevated / floating / ghost / tool-bar，其中 `button-info-fill` 就是发送按钮）、交互水洗、语义状态（business / error / success / warn / idle）、链接、markdown 与代码（code-block / banner / inline-code / tag / citation / segment）、diff 底色、feature 面（`specific-sidebar-fill`、`specific-bubble`、`specific-input-major`、selector / tip / `menu-surface-fill` / `menu-group-header-fill` / settings-card，落在 surface-card 上）、滚动条、switch 拇指、toast / tooltip、onboarding、四个阴影令牌，以及两处 thinking 渐变。
- **排版** —— 设计系统是「编辑体衬线标题 + humanist sans 正文」的拆分，在 `html:root` 上落三套栈：`--dsh-font-family-text-default` = StyreneB / Inter / Roboto / 系统中西文回落；`--dsh-font-family-code-default` = JetBrains Mono / SF Mono / Fira Code / Consolas / monospace；`--dsw-font-family-brand` = Copernicus / Tiempos Headline / **Cormorant Garamond** / EB Garamond / Garamond / Times New Roman / 中文衬线（宋体、Noto Serif CJK）。
- **代码行高** —— 标准代码块和文本预览走 `--dsw-font-markdown-code-block`，行高为字号的 `1.6` 倍。简写放在 `html body` 上，仍从宿主读取 `--dsh-code-font-size` 与 `--ds-font-family-code`，不接管用户字体/字号，也不覆盖内联代码、终端或 diff 的独立行高度量。
- **标题的编辑体规则** —— markdown 标题（`[data-chat-flow] h1…h4`）走 display 衬线，并强制 **`font-weight: 400`**（设计系统明确「display 字重永不加粗」）与逐级收紧的负字距（h1 -1px / h2 -0.5px / h3-h4 -0.3px）。缺了负字距，衬线标题会立刻变得不像这套设计。
- **圆角刻度** —— `--dsw-radius-xs … xl` 与 `--dsw-radius-panel` = 4 / 6 / 8 / 12 / 16 / 16px（design system 的 rounded 刻度，比平台默认紧一档）。用 `html:root` 而非 `:root` 是为了**不依赖样式表注入顺序**地压过 ui-theme 的 `:root` 声明。
- **层级靠色块，不靠阴影** —— 另覆盖四个阴影令牌（`--dsw-shadow-lv1` / `-lv1-blur` / `-lv2` / `-lv3`）为**暖墨低透明度**阴影，保留必要的浮起分离，但不引入中性黑的重投影；深度主要由 `--dsw-alias-bg-layer-*` 的米色阶与暗色阶提供。
- **用户字体优先** —— ui-theme 把 `--dsw-font-family` 组合成「用户清单, 默认栈」，所以本包只替换默认栈；用户在 Settings 里选的字体依旧排在最前。
- **不需要 `!important`** —— 令牌走常规层叠（body 内联属性 + 样式表的 `html:root`），既没有也不需要覆盖式声明。
- **不 import ui-theme 的类型** —— 已安装闭包里 `dsh-client-ui-theme` 不带 `.d.ts`，所以 `theme.ts` 用本地结构类型 `ThemeTokenHost`（只含 `overrideTokens` 一个成员）描述取到的服务面，既拿到类型也不制造一个假的类型依赖。

**不可回退的不变量**：
- DSH 别名只能通过 `ctx.theme.overrideTokens` 叠加；**不得**直接改 ui-theme 的令牌样式表，也不得替换它的 presenter。没有别名的附加色值只挂在「外观主题」自有样式表下，并按宿主明暗状态分别生效。
- 每个令牌必须给出 `{ light, dark }` 成对值（ui-theme 会校验，裸字符串直接抛错）；给单值会让用户切换配色后不可读。
- 令牌名必须是 ui-theme 里真实存在的 `--dsw-*` 名；拼错会被静默忽略，表现为某块表面没跟着换色。
- 这是纯呈现：不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。
- 注入样式表里的注释**不得含反引号**（模板字符串会被提前终止，导致构建失败）。

## 当前功能：侧边栏面板两列网格（sidebar-panels.ts）

左侧栏顶部的**全局面板列表**（ui-sidebar 的 `nav` → `sidebar.panellist` 行：插件 / Superagent / 自动化任务 / 我的工作台 / 更多）原本是单列、整宽 36px 的行，5 个面板吃掉 5 行高度。本层把它改成**两列网格**，5 行变 3 行，省下的高度归 `sidebar.workspaces`（工作区/会话列表）。

- **挂载方式** —— `apply` 通过 `ctx.effect` 调用 `applySidebarPanelGrid()`，注入一张纯 CSS 样式表（与 `applyThemeStyle` / `applyDshBranding` 同款模式）；卸载时移除。
- **只需 CSS 的原因** —— 这些行就是 ui-sidebar 自己渲染的普通 `<button>`，整个列表是一个 `<nav>`；重排它不需要数据、slot 或命令，所以一串样式规则就是全部改动，React 重渲染也不会撤销。
- **稳定选择器** —— 只用 class **local 名片段**定位，且必须用 `*=`：`[class*="_panelList"]`（nav）、`[class*="_panelRow"]`（行按钮）、`[class*="_panelTitle"]`（行标签）。哈希前缀每次构建都变，绝不写死。
- **不能用 `$=` 后缀匹配（踩过的坑）** —— React 会把状态类**追加**在 local 类后面：选中行是 `…_panelRow …_panelActive`、宽态标签是 `…_panelTitle …_wide`。后缀匹配因此会**恰好漏掉变化了状态的那一行**：选中行掉回 ui-sidebar 自己的 `min-height:36px; padding:7px 8px; line-height:22px` 度量，点一下这一格就长高 4px，整列网格随之抖一下（用户报告的抖动就是这个）。改成片段匹配后所有行都被规则覆盖。
- **盒模型钉死** —— 除了选择器正确，行本身也把 `height: 32px` / `padding: 0 8px` / `line-height: 20px` 写死，nav 再加 `grid-auto-rows: 32px`：即使将来又冒出别的状态类带来不同度量，也不会再把轨道撑开。
- **列数** —— `grid-template-columns: repeat(auto-fit, minmax(104px, 1fr))`：默认栏宽下正好两列；把侧栏拖得很窄时自动退回单列（行标签本来就有 ellipsis，不会溢出）。`> *` 统一 `display: flex; min-width: 0`，因为每行外面包着一层 primitives 的 Tooltip（有无 wrapper 都能撑满）。
- **奇数列收尾** —— `> *:last-child:nth-child(odd)` 让最后一行（当前是「更多」）跨两列，不留下半格空洞。
- **折叠轨道不受影响** —— ui-sidebar 只在轨道态给根元素加 `…_collapsed` local 类，而轨道态的行是固定 36×36 的纯图标按钮。所有规则都挂在 `[class*="_panelList"]:not([class*="_collapsed"] *)` 上，因此只作用于展开态。
- **纯装饰** —— 不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

**不可回退的不变量**：
- 只作用于展开态；折叠轨道（36×36 图标列）**不得**被网格化。
- 定位必须用 local 名**片段**（`*=`），**不得**依赖每次构建会变的 hashed 前缀；也**不得**改成 `$=` 后缀匹配（状态类会被追加在后面，选中行会掉出规则）。
- 行的几何必须钉死（行高 32px + 轨道 32px），**不得**只给 `min-height`：否则任何状态类的度量变化都会让整列抖一下。
- 布局必须能优雅退化：窄栏回落到单列，标签 ellipsis 而不是溢出/换行。
- 这是纯呈现：不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

## 当前功能：侧栏「新会话」主按钮（sidebar-cta.ts）

左侧栏的新会话按钮原本是「中性底（`--dsw-alias-button-elevated-fill`）+ 1px 发丝线 + 墨色文字」，和下面的面板行长得太像，不像是这一列的主操作。本层把它换成 **composer 发送按钮的同一套色值**：填充 `--dsw-alias-button-info-fill`（珊瑚橙）、前景 `--dsw-alias-label-on-color`（亮色白、暗色深墨；旧宿主缺该令牌时回退到白）、hover `--dsw-alias-button-info-hover`。两个主操作随主题一起改色。

- **挂载方式** —— `apply` 通过 `ctx.effect` 调用 `applySidebarCta()`，注入纯 CSS 样式表（与 `applySidebarPanelGrid` / `applyDshBranding` 同款）；卸载时移除。
- **稳定选择器** —— `body [class$="_newSession"]:not([class*="_collapsed"] *)`：这里刻意用 **`$=` 后缀**而不是片段匹配，因为同一个前缀家族里还有 `…_newSessionLabel` / `…_newSessionContent` / `…_newSessionShortcut`，用 `*=` 会把它们一起染成珊瑚底。`body` 前缀把特异性抬到 (0,2,0) 以压过 ui-sidebar 的 `[data-platform=darwin]` 与轨道规则，**不用 `!important`**。
- **只作用于展开态** —— 折叠轨道里同一个按钮是 36×36 无边框图标，铺珊瑚橙会变成一块重色点，因此排除。
- **不改变形状** —— 只换色值：圆角、尺寸、内边距、快捷键提示条都还是 ui-sidebar 自己的；右侧的快捷键 chip 也继承主按钮前景（原本是三级文字色）。
- **纯装饰** —— 不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

**不可回退的不变量**：
- 色值必须与 composer 发送按钮同源（`--dsw-alias-button-info-fill` / `-hover` 与 `--dsw-alias-label-on-color`），**不得**写死新的十六进制色。
- 只作用于展开态；折叠轨道的图标按钮**不得**被填充。
- 定位必须用 local 名后缀，**不得**依赖 hashed 前缀；也**不得**靠 `!important` 抢层级。
- 这是纯呈现：不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

## 当前功能：输入框高亮描边（composer-frame.ts）

composer 的卡片**没有 CSS 边框**：它的边是共享的 elevation 发丝线（`--dsw-elevation-soft` 里的 `0 0 0 .5px`，颜色 `--dsw-alias-border-l2`），和卡片填充 `--dsw-specific-input-major` 都是低对比度的中性色。这条 0.5px 线单独使用时容易看不清。本层给它加一圈 **珊瑚色高亮环**，聚焦时加深。

- **用 `outline` 而不是 `border`** —— `border` 会占布局（卡片会变胖 4px、内容重排）；`outline` 不参与布局，且会跟随 `border-radius`，用 `outline-offset: -1px` 压在原发丝线上，尺寸零变化。
- **颜色与主题同源** —— 环色是 `color-mix(in srgb, var(--dsw-alias-brand-primary) N%, var(--dsw-specific-input-major))`（静止 65%、聚焦 90%）：把珊瑚橙与卡片自身的填充混合，亮色下是暖珊瑚棕、暗色下是压深的珊瑚，两套配色都成立，且主题换色时自动跟随。
- **两档状态** —— 静止 **1px**、65% 混合；`:focus-within` 升到 90% 混合（`outline-color` 过渡 .15s）。宽度只要整像素：Chromium 在某些缩放档会把小数值的 outline 宽度取整，1.5px 会掉成比 1px 还轻，所以只用 1px 这一档，靠颜色承载分量。
- **稳定锚点** —— `[data-composer-card]`：ui-conversation 给卡片打的稳定 data 属性，不涉及 hashed 类名。
- **纯装饰** —— 不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

**不可回退的不变量**：
- 必须用 `outline`（或等价的零布局方案），**不得**改成 `border` 把卡片撑大。
- 环色必须从 `--dsw-alias-brand-primary` 混出，**不得**写死十六进制色（暗色主题会失配）。
- 定位必须用 `data-composer-card`，**不得**依赖 hashed 类名。
- 这是纯呈现：不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

## 当前功能：全站过渡动效（motion.ts）

产品的动效底座几乎是空的。在已安装的 dsh 0.2.2-rc.1 上实测：全产品共有 **743 条**会改变颜色的 `:hover` / `:focus-visible` / `[aria-expanded]` 规则，其中只有 **87 条（11.7%）**声明了 `transition`；`dsh-client-ui-primitives` 的 `Button` / `Input` / `Menu` / `MenuSurface` / `Pill` / `Tag` / `Tooltip` / `Checkbox` 全都是零过渡（只有 `Switch` 的拇指、`SegmentedControl`、`DisclosureRow` 等少数几处自带）；侧栏 23 条、模型选择器 16 条、工作区 13 条状态规则也全是单帧硬切。ui-theme 其实已经给出了动效刻度 —— `--ds-transition-duration-fast` 0.1s / `--ds-transition-duration` 0.2s / `--ds-transition-duration-slow` 0.3s 与 `--ds-ease-in-out` —— 只是几乎没人消费。

本层补的就是这个底座，**一张纯 CSS 样式表**：

- **只过渡颜色类属性** —— `background-color` / `color` / `border-color` / `outline-color` / `box-shadow` / `opacity`。hover 与 focus 走 `--ds-transition-duration-fast`（100ms）+ `ease-out`；阴影走 `--ds-transition-duration`（200ms）+ `--ds-ease-in-out`。**绝不出现 `all`、`height`、`width`、`margin`、`transform`**：本层不能重排任何布局，也不能和自带动效的组件（侧栏轨道、switch 拇指、菜单 surface）抢同一个属性。
- **特异性归零** —— 整个选择器列表包在 `:where()` 里。组件自己声明的 `transition`、以及侧栏拖动期间的 `[data-animating] … { transition: none }` 因此永远压过本层，本层只会在"原本没有任何过渡"的地方补一条。
- **不枚举任何类名** —— 底座是 `:where(html, body, body *)`，即全站每个元素，一个 hashed 类名都不写。产品的 CSS-module 类名既带构建哈希、又是驼峰（`_sessionRow` / `_panelRow` / `_cardMain`），按片段枚举会**静默漏掉整族**（`[class*="_row"]` 匹配不到 `_sessionRow`，实测覆盖率只有 17.7%），要补全就得写上几百个随版本腐坏的名字。因为只过渡颜色类属性，铺到每个元素上是安全的：不改色的元素不付任何代价。
- **侧栏快捷键 chip** —— `…_newSessionShortcut` 靠 `opacity: 0 → 1` 出现且没有过渡（一 hover 就"啪"地跳出），单独补一条 `opacity` 100ms 淡入。
- **减动效偏好** —— 整张表包在 `@media (prefers-reduced-motion: no-preference)` 里（平台有 105 处同样写法），偏好 reduce 时本层完全不存在。
- **切换主题时不淡入** —— 换明暗会重写全部令牌，全站颜色属性一起变，底座会把这次换色演成整页 cross-fade。那不是本层的目的（它是给 hover/focus 用的），因此挂一个“停手”守卫：监听 ui-theme 的 `theme/change`，在事件里同步给 `html` 打上 `data-dshui-motion-off`，该属性下 `html[…], html[…] *` 的 `transition: none`（特异性 0,1,1，压过特异性 0 的底座，也压过组件自己的类级过渡）；两帧之后（新配色已经画完）再摘掉。所以切主题仍是瞬时换色，而不是一次 100ms 的整页淡入。
- **刻意不做的三件事** —— 菜单淡入平台已经自己做（`[data-menu-phase]` + `--dsh-menu-enter`，纯 opacity）；按下反馈（`scale(.98)`）属于设计口味，未采纳；会话行 hover 操作按钮是 `display: none → inline-flex`，要改成常驻 + `opacity` 就会改布局，因此放弃。

**不可回退的不变量**：
- 只过渡颜色/阴影/透明度；**不得**加入 `all`、`height`、`width` 或 `transform` —— 那会重排布局，并和组件自有动效打架。
- 选择器必须整体包在 `:where()` 里（特异性 0），底座保持 `html / body / body *` 全覆盖；**不得**改成靠 hashed 类名片段枚举"精准命中"（驼峰名会被整族漏掉），也**不得**用 `!important` 或类选择器去压组件的 `transition` / `animation`。
- 必须整体包在 `@media (prefers-reduced-motion: no-preference)` 内。
- 换主题必须保持瞬时：`theme/change` 上的 `data-dshui-motion-off` 守卫**不得**删除，也**不得**把摘除时机提前到一帧内（首帧还在算样式，提前摘掉会让换色重新开始过渡）。
- 时长与曲线读平台令牌并带 fallback（`var(--ds-transition-duration-fast, 100ms)`），**不得**另起一套写死的刻度。
- 这是纯呈现：不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

## 当前功能：品牌改版（branding.ts）

`dsh-ui-interaction` 还在浏览器端挂载一层**品牌改版**（`branding.ts`），去掉 DeepSeek 的鲸鱼/鱼形 logo，**品牌文字保持不变**。

- **挂载方式** —— `apply` 通过 `ctx.effect` 调用 `applyDshBranding()`，注入一段纯 CSS 样式表（与 `theme.ts` 的 `applyThemeStyle` 同款模式）；卸载时移除该样式。
- **dsh 0.1.7 的 slot 拆分** —— 品牌区不再是单个整体 SVG：`sidebar.brand.mark`（logo）与 `sidebar.brand.name`（文字）是两个独立 slot，且 `BrandWordmark` 新增 `includeMark` 开关。内置的 `@deepseek-ai/dsh-client-ui-brand-official` 用 `FishLogo` 填 mark slot、用 `includeMark: false` 的 wordmark（`viewBox="26 0 156 24"`）填 name slot。因此「只去 logo、留文字」现在是精确可达的。
- **稳定 DOM 签名** —— 用 `viewBox` 精确识别 `FishLogo`：`viewBox="0 0 23.16 17.04"` → `display: none`。该签名由 `FISH_LOGO_VIEWBOX`（`{ width: 23.16, height: 17.04 }`）在渲染时以模板字符串拼出，所以 DOM 属性值仍是稳定字面量。**一条规则覆盖全部鱼形标记**：侧栏 mark slot（折叠态工具栏 + 展开态头部）与新会话英雄区的动态鱼形头图（ui-conversation 自己用 `FISH_LOGO_PATH` 组合 svg，但 viewBox 同源）。
- **不隐藏 `0 0 182 24`** —— 那是 `includeMark: true` 的整块 wordmark（鲸鱼 + 文字）。0.1.7 默认不渲染它，且隐藏它会连品牌文字一起隐藏，与「保留品牌文字」相悖。0.1.5 时代隐藏整块 wordmark 的做法**已废弃**。
- **React 安全** —— 用 `display: none` 隐藏而非删除节点：删除会让 React 重新创建并顶掉替换内容；纯 CSS 声明式，React 重渲染不会撤销。
- **纯装饰** —— 不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

**不可回退的不变量**：
- 定位必须用稳定的 `viewBox` 签名（`0 0 23.16 17.04`），**不得**依赖每次构建会变的 hashed 类名。
- 只隐藏 logo；**不得**隐藏 `sidebar.brand.name` 的品牌文字（`26 0 156 24`）。
- 用 `display: none` 隐藏而非删除节点，避免 React 重新创建。
- 这是纯装饰：不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

## 当前功能：隐藏其他插件的品牌块（hide-brand.ts）

有些插件会往同一个界面里塞自己的品牌块。当前要治的是 **ds-bot**：它在自建的侧栏顶栏 `bt-side-top` 里渲染 `<span class="bt-brand"><span>DS Bot</span></span>`。

- **稳定钩子是 class token 本身** —— ds-bot 的 `bt-*` 命名是**普通类名**（不是 CSS-module 哈希），所以 `.bt-brand` 可以精确匹配；用类选择器而不是 `[class*="bt-brand"]`，因为后者会连带命中同族的 `.bt-brand-whale`（那个鲸鱼标记不在本层职责内）。
- **层级刻意最高** —— 所有者自己发 `.bt-brand{display:inline-flex}` 与 `.bt-side-top .bt-brand{…}`，且插件加载顺序不受本包控制。所以规则同时上 `!important` **和**加长选择器：`:root:root:root body .bt-brand`（特异性 (0,4,1)）。只靠特异性不够（对方若加 `!important` 就会反过来赢），只靠 `!important` 也不够（同重要级比特异性），两者都要。
- **治不了的那种** —— 内联 `style="display:…!important"` 任何样式表都压不过；ds-bot 没有这么写，若将来出现，只能改成 JS 摘节点（但那会让 React 重建，违背本包的 React 安全约定，需重新评估）。
- **只隐藏，不删除** —— 与品牌改版同款：注入一张 `<style data-plugin>`，`display:none` 隐藏；React 重渲染不会撤销，也不碰所有者的任何状态。
- **挂在「交互与结构」组** —— 与品牌改版（第 7 项）同属结构/铬件清理；关掉该开关时整张样式表一起撤下。

**不可回退的不变量**：
- 只能匹配 `.bt-brand` 这个整 class token；**不得**改成 `[class*="bt-brand"]`（会误伤 `.bt-brand-whale` 等同族类），也不得改成任何 hashed 类片段。
- 规则必须同时保留 `!important` 与加长特异性（`:root` 重复 + `body`）；把任一半删掉都会让所有者规则在某种加载顺序下重新赢。
- 只隐藏、不删节点；**不得**改所有者的投影、状态或事件。
- 这是纯呈现：不接入数据、slot 或命令，不产生任何 model-visible 输入，**不得**触发会话事件。

## 插件身份：icon 与本地化显示文本

插件管理页（`dsh-client-ui-plugin-manager`）的卡片用宿主侧 `readPluginMeta`（`dsh-app-boot`）读到的 `meta` 渲染：图标 + 标题 + 一句话介绍。两者都要显式声明，否则卡片会退化成默认图标 + 包名 + 英文 `description`。

- **图标** —— `package.json` 顶层 `"icon": "./icon.svg"`，值必须是**相对包根的路径**（绝对路径、URL 都会被拒），支持 `.svg / .png / .jpg / .jpeg / .webp`，未压缩上限 256KB；宿主会把它转成 `data:` URL 交给卡片渲染。图标按 **36×36 viewBox** 设计：卡片是 48px 框内渲染 36px，列表行是 40px 框内渲染 30px。`icon.svg` 必须进 `files`，否则不随包发布。
- **本地化显示文本** —— `locale/<language>.json`，形如 `{ "meta": { "title": "...", "description": "..." } }`；`en.json` 是必需基准（宿主由它发现整个 locale 目录），其余语言按 `LANGUAGE_ID` 命名（`zh`、`zh-CN` 都合法）。**必须同时在 `exports` 里导出 `"./locale/*.json"`** —— 宿主是用包导出解析出的路径去读这些 JSON 的；漏了这条，`meta` 会静默退回包名 + 英文 `description`（踩过一次：图标生效而标题仍是包名）。
- **回退链** —— locale 文案缺失时回退到 `package.json` 的 `name` / `description`，所以 `description` 也写成中文，作为卡片与 npm 页面的兜底。
- **生效时机** —— 宿主在清单加载时读一次；改完 `icon`/`locale` 后要**重启**桌面端才看到新标题（图标字段在下次清单刷新即可见，但别依赖这个时序）。

**不可回退的不变量**：
- `icon` 必须是包根相对路径且进 `files`；**不得**写绝对路径或 data URL。
- `exports` 必须包含 `"./locale/*.json"`；`locale/en.json` 必须存在（它是 locale 目录的发现入口）。
- `package.json` 的 `description` 保持中文，作为 locale 缺失时的兜底。

## 目录结构

```
dsh-ui-interaction/
├── package.json          # 声明 dsh.bundle.patch + dsh.client（双面包）+ icon + exports(locale)
├── icon.svg              # 插件卡片图标（36×36 viewBox，珊瑚色块 + 布局图形）
├── locale/zh.json        # 插件卡片本地化标题与一句话介绍（另需 en.json 作为发现入口）
├── cordis.patch.yml      # 组合层：禁用 ui-model-selection，插入本包行
├── src/
│   ├── index.ts          # 节点端 — 只声明 Config（两个 volatile 开关），其余为纯浏览器 UI
│   └── client/           # 浏览器端（功能开关 + 模型选择 + 外观主题 + 侧栏网格/主按钮 + 输入框描边 + 过渡动效 + 品牌改版）
│       ├── index.ts      # apply()：开关模型 + 两组闸门（交互 / 外观）+ 卡片注册 + /model popup + composer 席位
│       ├── switches.ts   # 两组功能开关：FeatureSwitchModel（Host 设置命名空间读/写）与 gateSwitch 闸门
│       ├── FeatureSwitches.tsx       # 「插件」页本包卡片：两行 Switch
│       ├── FeatureSwitches.module.css
│       ├── service.ts    # ModelDirectoryResolver（ctx.modelDirectories）
│       ├── catalog.ts    # ModelCatalogDirectory：Host 代次共享的模型目录
│       ├── directory.ts  # 按会话的 ModelDirectory store（catalog + projection）
│       ├── describe.ts   # 行 id 与内置模型描述的本地化（popup 与席位共用）
│       ├── slots.ts      # 席位的注入面类型
│       ├── locales.ts    # `model` 命名空间字典
│       ├── theme.ts      # 外观主题：亮暗调色板、ui-theme 令牌层、排版与亮暗语法高亮样式表
│       ├── sidebar-panels.ts # 侧边栏全局面板两列网格（纯 CSS）
│       ├── sidebar-cta.ts   # 侧栏「新会话」主按钮：与发送按钮同色值
│       ├── composer-frame.ts # 输入框珊瑚色高亮描边（outline，零布局）
│       ├── motion.ts     # 全站过渡动效：颜色/阴影/透明度底座（零几何改动）
│       ├── branding.ts   # 品牌改版：隐藏鲸鱼/鱼形 logo，保留品牌文字（纯 CSS）
│       ├── hide-brand.ts # 隐藏其他插件（ds-bot）的 .bt-brand 品牌块（纯 CSS，!important 最高层级）
│       ├── ModelSelect.tsx        # 两级「提供商 → 模型」席位
│       └── ModelSelect.module.css
├── scripts/
│   ├── build.mjs         # tsdown 包装器（Windows 上强制 UTF-8 代码页）
│   └── check-pack.mjs    # prepack 门槛：npm pack 前校验组合包完整性
└── tsdown.config.ts      # 节点 ESM + 浏览器 ModuleLoader bundle
```

## 两级下钻交互

composer 席位打开一个根菜单，含 **Model / Effort** 两个单元。Model 下钻**两次**：

1. **providers** —— 提供商组的列表（当前激活的提供商带标记）。点一个进入其内部。
2. **models** —— 仅该提供商的模型，顶部有返回提供商列表的面包屑。

Esc 逐层返回（models → providers → root → 关闭）。`/model` popup 保持不变（它本来就是提供商/明细分组的）。Effort 下钻不变。

## 不可回退的不变量

这些是模型选择表面来之不易的行为。回退任一条都会破坏真实会话。

- **两个入口共享一份按会话的目录。** `/model` popup 与 composer 席位通过 `ctx.modelDirectories` 解析同一个 `ModelDirectory`，任一端切换都会反映到另一端。不要分叉状态。
- **`available` 是 Agent 绑定 RPC 的门槛。** 已寻址 subagent 会话不得暴露任一入口；其目录拒绝加载、选择与重连刷新（`remote.session.selectModel` 与 session binding/projection 订阅会激活持久化的子历史）。
- **composer block 只跟随 `routable`。** 明确的 `false` 使输入停用；`null`（首次加载前或失败后）不得停用，否则慢 Host 会锁死可用 composer。目录成员关系也不阻断（一条仍在服务、只是不再公布该模型的路由完全可用）。
- **被拒绝的 SELECTION 通过瞬时 toast 宣告；菜单内 Retry 条只服务于目录 LOAD。** 由 `lastActionRef` 区分。
- **Esc 先退出最深的窗格。** `models → providers → root → close`。
- **提供商列表（重新）打开时清空当前激活组**，避免陈旧分组跨重载残留。
- **触发器显示模型名 + Effort**（caption 色调），当前选择未被公布时回退到 `选择模型` / `Select model`。
- **不合成陈旧行**：当精确的提供商/模型对离开公布分组时，可路由的选择保持原样，触发器改为提示选择。
- **目录上的代次计数器**：旧响应永不覆盖新响应。

## 新增一个优化功能

在现有两级模型选择之外增加新的交互优化时，遵循本流程：

1. **先看能否复用现有基础结构。** 新优化如果是纯浏览器 UI（如同当前模型选择器），沿用 `dsh.client` 浏览器端 + 空节点端 + `window.__ModuleLoader__.load` bundle 的模式。
2. **在 `cordis.patch.yml` 中明确其接管/覆盖关系。** 若要替换某内置表面，用 `id` + `name` 守卫将其 `disabled: true`，再 `insert` 本包自己的行；不要留下与内置包并存的冲突。
3. **接入缝隙优先于改 loop。** 新行为走 slot 注册、命令贡献、或 ctx 服务等既有扩展点，不要改动 `agent-loop` 或核心会话逻辑。
4. **保持不可回退不变量。** 每个优化在 README/AGENTS 里写清它的不变量与依赖的缝隙。
5. **更新文档。** 本文件的「当前功能」与 README 要随新功能同步更新。

## 构建与编码

```sh
cd plugins/dsh-ui-interaction && pnpm install && pnpm run build
# 或同时运行 prepack 完整性门槛：
pnpm pack
```

构建**不做类型检查**（`dts: false`），类型由 `tsc -p tsconfig.typecheck.json --noEmit` 把关：这份 tsconfig **刻意不继承** `../../tsconfig.base.json`，因为 base 的 `paths` 把 `@deepseek-ai/*` 指向 workspace 自己的源码（0.1.0-rc.5 / vendor 副本），会对着本包根本不会运行的版本报出几十条假错误（`IconCheckOutlineRegular` 不存在、`Volatile` 不存在、`description` 不是函数……）。它必须只依赖已安装的包解析。

`scripts/build.mjs` 在运行 tsdown 前把 Windows 控制台代码页切到 UTF-8（65001）。**中文 Windows（ANSI 代码页 936）上必须如此**：否则 rolldown 把 UTF-8 源码按 CP936 读取，`lib/client.js` 里的中文产品文案会被破坏。POSIX 上该包装器为空操作。

## cordis.patch.yml

组合层禁用内置表面并插入本行：

```yaml
- id: ui-model-selection
  name: "@deepseek-ai/dsh-client-ui-model-selection"
  disabled: true

- insert:
    - id: dsh-ui-interaction
      name: dsh-ui-interaction
```

`name` 必须是**安装到 profile `node_modules` 里的完整包说明符**（pnpm 按真实名称链接包）；裸名解析会失败（`ERR_MODULE_NOT_FOUND`）。`check-pack.mjs` 校验 patch 是否引用了包名。

## 目标 dsh 版本（版本对齐）

本包当前对齐 **dsh 0.1.7-alpha.1**（`dsh --version`；profile 里 `@deepseek-ai/dsh` 的安装版本）。0.1.7 相对 0.1.5-rc.1 的关键变化（任一条都会让旧 bundle 静默失效或类型假绿）：

- **`ModelCatalog` 换家**：`@deepseek-ai/dsh-api-remotes/client` 不再导出 `ModelCatalog`；它现在由 **`@deepseek-ai/dsh-api-session-controller/types`** 导出。从旧路径 import 会得到 `TS2305`。
- **`ctx.remote.session` 的声明在 `./remote` 子路径**：`modelCatalog` / `selectModel` 由 **`@deepseek-ai/dsh-api-session-controller/remote`** 的 `declare module '@deepseek-ai/dsh-typert-protocol'` 声明（生成物 `typert.remote-client.d.ts`）。只 import `/client` 或 `/types` 都**不会**让 `ctx.remote.session` 存在（`TS2339: Property 'session' does not exist on type 'TypertClientRemote'`）。**必须** `import type {} from '@deepseek-ai/dsh-api-session-controller/remote'`。
- **`ctx.remote.$on` 是白名单键**：合法键由 `TypertRemoteEvent = Extract<TypertForwardableEvent, keyof TypertRemoteEventSelection>` 决定，而该 selection 由 `@deepseek-ai/dsh-api-remotes/client` 的 `API_REMOTE_FORWARDED_EVENTS` 合并而来。本包用的 `llm/adapters-updated`、`settings/document-updated`、`credentials/reference-updated` 仍在白名单内；`connection/reset` 走 `ctx.on`（不是 `$on`），也仍在用。
- **图标命名从尺寸后缀改为笔画后缀**：`IconCheckOutline16` / `IconChevronDownOutline14` / `IconDataOutline16` / `IconWarningOutline16` 等**全部消失**，改为 `IconCheckOutlineRegular`、`IconChevronDownOutlineRegular`、`IconChevronLeftOutlineRegular`、`IconChevronRightOutlineRegular`、`IconDataOutlineRegular`、`IconWarningOutlineRegular`（另有 `*Medium` 变体）。旧名在运行时是 `undefined`，渲染即崩。内置 `ui-model-selection` 的 0.1.7 bundle 正是用这组 `*Regular`。
- **`SessionId` 是品牌类型**：`ctx.slots.register` 的 factory `inject` 参数类型是 `SessionIdOf`，它从 `SessionStandardProps` 推导；而 `sessionId: SessionId` 由 **`@deepseek-ai/dsh-client-ui-session/client`** 合并。若该包不在程序里，`SessionIdOf` 退化为 `string`，`sessions.subagentAddress(...)` / `models.directoryFor(...)` 就会报 `TS2345: string is not assignable to SessionId`。这是**类型环境缺包**的假报错，不是源码问题 —— 复核时务必把 `dsh-client-ui-session` 装进临时目录（本包已把它列为 devDep）。
- **品牌区拆成独立 slot**：新增 `@deepseek-ai/dsh-client-ui-brand-official`，品牌 mark 与 name 变成 `sidebar.brand.mark` / `sidebar.brand.name` 两个 slot，`BrandWordmark` 新增 `includeMark`（`true` → `0 0 182 24`，`false` → `26 0 156 24`）。品牌改版的适配见上文。
- **`FishLogo` 的 viewBox 改为模板字符串渲染**（`0 0 ${FISH_LOGO_VIEWBOX.width} ${FISH_LOGO_VIEWBOX.height}`），DOM 属性值仍是 `0 0 23.16 17.04`，所以按 viewBox 的 CSS 定位依旧有效。

0.1.5 相对 0.1.0-rc.5 的变化（历史，仍适用）：

- 浏览器 module table 去掉 `@deepseek-ai/dsh-client-runtime`，store 契约搬到 **`@deepseek-ai/dsh-client-store`**（`createSnapshotStore` / `SnapshotStore` / `ObservableSnapshot`，`update(draft)` 为 immer 语义）。旧 bundle 顶层 `require("@deepseek-ai/dsh-client-runtime/client")` 会**在 factory 阶段抛错** —— 整个插件（主题、品牌、模型选择）一起失效。
- `session.models` RPC 移除 → `ctx.remote.session.modelCatalog()` + session 的 `modelSelection` projection。
- `ctx.slots` 现在由 **`@deepseek-ai/dsh-client-ui-renderer/client`** 声明（旧版在 ui-slots）；ui-slots 只剩纯契约类型。
- 命令贡献的 `description` 从字符串改为 **`() => string`**（每次候选 pass 重新解析）；`ui.popupSelect.options` 多一个 `AbortSignal` 参数。
- 席位菜单改为 **portal + 固定定位**；旧的行属性 `data-time-hover-root` 消失（助手回合尾改为 `data-actions-reveal`，用户消息用 `data-chat-flow-kind="user"`）。
- markdown 内容根的 hashed 类名从 `_markdown_1r4m5_5` 变为 `_markdown_kcgor_5` 之类：**不要写死 hash**，只匹配 local 名片段。

**如何复核对齐（不污染 workspace）**：

1. 在临时目录备一份目标版本的真实类型面包。**推荐直接从已安装的 dsh 闭包拷贝**（`<global node_modules>/@deepseek-ai/dsh/node_modules/@deepseek-ai/`），因为 `npm i` 只装显式列出的包，**传递类型依赖会缺失并产生假报错**。至少要覆盖：`dsh-client-store`、`dsh-api-remotes`、`dsh-api-session-controller`、`dsh-api-gateway`、`dsh-client-connection`、`dsh-client-locale`、`dsh-client-ui-commands`、`dsh-client-ui-conversation`、`dsh-client-ui-input-trigger`、`dsh-client-ui-primitives`、`dsh-client-ui-renderer`、`dsh-client-ui-slots`、**`dsh-client-ui-session`**、`dsh-session`、`dsh-typert-protocol`、`@deepseek-ai/cordis`（+ `cosmokit` / `schemastery`）、`react` / `react-dom` / `@types/react(-dom)`。
   - 若用 `npm i` 先装 react/typescript，注意**它会把先前拷进去的 `@deepseek-ai/*` 全部删掉**，必须先 npm 后拷贝。
2. 把 `src/` 复制进该临时目录，用一个**不继承 workspace `tsconfig.base.json`** 的 tsconfig（`moduleResolution: Bundler`、`allowImportingTsExtensions`、`strict`、`noUncheckedIndexedAccess`、`exactOptionalPropertyTypes`、`noUnusedLocals/Parameters`、`noEmit`）跑 `--noEmit`。**必须不继承**：base 的 `paths` 把 `@deepseek-ai/dsh-*` 指向 workspace 的 0.1.0-rc.5 源码，会给出假绿。
3. 构建不 typecheck（`dts: false`），所以类型只在第 2 步把关；构建后复核实际 external 列表（见下）。

## 依赖与闭包

dsh 0.1.5 起，浏览器端的平台模块由**页面 module table**（seed 模块）提供，不再需要把 dsh 包装进 profile 当 peer。因此本包只声明一个 peer（`@deepseek-ai/cordis`）。

**唯一的运行期依赖是 `@deepseek-ai/schemastery`**（`dependencies`，`~3.19.0`）：节点端用 `z.object(...)` 写出 `Config`，cordis 用它校验配置、Host 用它把本包投影成设置命名空间。不要把它挪成 devDep，也不要换成本地手写的 schema。其余 `@deepseek-ai/*` 全部是**构建/类型期 devDeps**，只用于对照目标 dsh 版本的类型面：`dsh-api-remotes`、`dsh-api-session-controller`、`dsh-client-locale`、`dsh-client-store`、`dsh-client-ui-commands`、`dsh-client-ui-conversation`、`dsh-client-ui-input-trigger`、`dsh-client-ui-primitives`、`dsh-client-ui-renderer`、`dsh-client-ui-slots`、`dsh-client-ui-session`（提供 `SessionStandardProps.sessionId` 的品牌类型合并，类型复核必需）、`dsh-session`、`dsh-typert-protocol`，外加 `tsdown` / `typescript` / `lightningcss` / `@types/react(-dom)` / `clsx` / `react` / `react-dom`。

`dsh.client.inject` 列的是**必须先加载的客户端插件 id**（对应本包 `inject` 需要的服务面）：`@deepseek-ai/dsh-api-remotes`、`@deepseek-ai/dsh-api-session-controller`、`@deepseek-ai/dsh-client-locale`、`@deepseek-ai/dsh-client-ui-commands`、`@deepseek-ai/dsh-client-ui-settings`（提供 `configForms`：功能开关的读/写面；**只是加载顺序**，`configForms` 本身仍走 `ctx.inject` 机会式获取）。这里**只能**写真的客户端插件：写进去一个纯库（如 `@deepseek-ai/dsh-client-store`）或一个已被移除的包（如 `@deepseek-ai/dsh-client-runtime`），插件 fiber 会永远等待依赖而静默不生效。

> **构建期注意事项（重要）**：浏览器端 externals 必须**只**列 module table 能提供的平台模块。dsh 0.1.7-alpha.1 的表（与 0.1.5 相同，未变）为：`react`、`react/jsx-runtime`、`react-dom`、`react-dom/client`、`@deepseek-ai/cordis`、`@deepseek-ai/dsh-client-store`、`@deepseek-ai/dsh-client-ui-slots`、`@deepseek-ai/dsh-client-ui-primitives`、`@deepseek-ai/dsh-client-ui-dockkit`。**`clsx` 不是平台模块，必须内联** —— 否则运行时会抛 `require("clsx") missed the module table`（一次真实事故）。构建后复核：

```sh
Select-String -Path lib/client.js -Pattern 'require\("([^"]+)"\)' -AllMatches |
  ForEach-Object { $_.Matches } | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
```

## 打包、安装、发布

```sh
# 构建 + 打包（prepack 运行完整性门槛）
cd plugins/dsh-ui-interaction && npm pack     # -> dsh-ui-interaction-0.1.25.tgz

# 安装进 web profile（从源码目录或 tgz 路径均可）
dsh plugin --profile web add D:\path\to\dsh-ui-interaction           # from source dir
dsh plugin --profile web add D:\path\to\dsh-ui-interaction-0.1.25.tgz
dsh plugin --profile web remove dsh-ui-interaction                   # 移除依赖 + 层
# 安装/移除后重启 `dsh web`
```

`package.json` 中 `publishConfig.access` 未设置；仅在真正发布时再添加。**除非明确要求，不要实际 `npm publish`**。不要提交 `.tgz` 与 `node_modules`（已在 gitignore）；**`lib/` 是被 git 跟踪的**（历史如此），改完源码必须重新构建并一起提交，否则安装到 profile 的仍是旧 bundle。`.npmignore` 额外排除 `scripts/`、`src/` 与 ts 配置。

## 编辑本文件

让它与本包的**真实行为**保持同步。当内置 workspace 包 `packages/client/ui-model-selection` 发生行为变化时，仅在本包受影响时才镜像相关契约。
