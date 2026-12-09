window.__ModuleLoader__.load({
	id: "dsh-ui-interaction",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let _deepseek_ai_cordis = require("@deepseek-ai/cordis");
		let _deepseek_ai_dsh_client_store = require("@deepseek-ai/dsh-client-store");
		let react = require("react");
		let react_dom = require("react-dom");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/locales.ts
		/**
		* `model` namespace dictionaries (the model surfaces) and
		* `settings.interaction` dictionaries (the bundle's switch card on the
		* Plugins page).
		*
		* `trigger.selectAria` reads identically to `trigger.fallback` today and is
		* still a separate key: the visible fallback label and the accessible name of
		* an unset trigger are free to diverge per locale, and folding it into
		* `trigger.aria` would announce the degenerate "Select model, current Select
		* model".
		*
		* `option.deepseekV4Flash.description` / `option.deepseekV4Pro.description`
		* translate the two built-in provider descriptions the Host advertises in
		* English; the menu shows the localized copy only while the advertised text is
		* still the built-in one (see `descriptionOf` in index.ts).
		*/
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"command.description": "选择本会话使用的模型",
			"option.loadError": "目录加载失败：{message}",
			"option.deepseekV4Flash.description": "快速、高效且经济；适合目标明确、常规或并行任务。",
			"option.deepseekV4Pro.description": "更强的自主编码、知识与复杂推理能力；适合复杂或质量优先的任务，但成本更高。",
			"trigger.fallback": "选择模型",
			"trigger.loading": "正在加载模型…",
			"trigger.selectAria": "选择模型",
			"trigger.aria": "选择模型，当前 {model}",
			"trigger.ariaEffort": "选择模型，当前 {model}，推理等级 {effort}",
			"menu.aria": "模型与推理等级",
			"menu.model": "模型",
			"menu.effort": "推理等级",
			"effort.providerDefault": "Default",
			"status.loading": "正在刷新模型列表…",
			"error.action": "模型操作失败：{message}",
			"action.reload": "重新加载",
			"warning.groupLoad": "{name} 加载失败：{message}",
			"empty.models": "没有可用的模型。",
			"empty.providers": "没有可用的提供商。",
			"blocked.composer": "当前模型不可用，请先选择模型",
			"empty.efforts": "当前模型未提供推理等级。"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"command.description": "Select the model for this conversation",
			"option.loadError": "Catalog failed to load: {message}",
			"option.deepseekV4Flash.description": "Fast, efficient, and economical; suited to focused, routine, or parallel tasks.",
			"option.deepseekV4Pro.description": "Stronger agentic coding, knowledge, and difficult reasoning; suited to complex or quality-critical tasks at higher cost.",
			"trigger.fallback": "Select model",
			"trigger.loading": "Loading models…",
			"trigger.selectAria": "Select model",
			"trigger.aria": "Select model, current {model}",
			"trigger.ariaEffort": "Select model, current {model}, reasoning effort {effort}",
			"menu.aria": "Model and reasoning effort",
			"menu.model": "Model",
			"menu.effort": "Effort",
			"effort.providerDefault": "Default",
			"status.loading": "Refreshing model list…",
			"error.action": "Model operation failed: {message}",
			"action.reload": "Reload",
			"warning.groupLoad": "{name} failed to load: {message}",
			"empty.models": "No models available.",
			"empty.providers": "No providers available.",
			"blocked.composer": "This model is unavailable — select one to continue",
			"empty.efforts": "This model provides no reasoning effort levels."
		};
		/** Dictionary namespace owning the bundle's switch card copy. */
		const SWITCHES_LOCALE_NS = "settings.interaction";
		/** Simplified Chinese switch-card dictionary (the key-set source of truth). */
		const switchesZh = {
			"title": "交互优化开关",
			"description": "两组建模互不影响：关掉一组立刻撤下该组功能，关掉再打开即原样恢复，不需要重启或重装。",
			"interaction.label": "交互与结构",
			"interaction.hint": "两级「提供商 → 模型」选择器（含原生模型菜单选项槽）、侧栏两列面板网格、珊瑚色「新会话」主按钮、全站过渡动效、去掉 logo 的品牌改版。",
			"appearance.label": "外观主题",
			"appearance.hint": "亮暗配色、字体与圆角刻度，以及输入框的主题色描边。"
		};
		/** English switch-card dictionary, checked complete against the zh key set. */
		const switchesEn = {
			"title": "Interaction switches",
			"description": "The two groups are independent: switching one off removes that group immediately, and switching it back on restores it — no restart, no reinstall.",
			"interaction.label": "Interaction and structure",
			"interaction.hint": "The two-level provider → model picker (with its native model-menu options slot), the two-column sidebar panel grid, the coral New Session button, the site-wide motion layer, and the logo-free brand retouch.",
			"appearance.label": "Appearance theme",
			"appearance.hint": "Light and dark palettes, type and corner radii, and the composer input's accent ring."
		};
		// src/client/describe.ts
		/** One selectable row's id: an opaque row key (resolved by lookup, never parsed). */
		function rowId(providerId, modelId) {
			return `${providerId}/${modelId}`;
		}
		/**
		* Built-in provider rows whose Host-advertised description is English prose
		* rather than provider-authored free text. Keyed by row id; the value names the
		* dictionary key carrying the localized copy.
		*/
		const BUILTIN_DESCRIPTION_KEYS = {
			"deepseek-official/deepseek-v4-flash": "option.deepseekV4Flash.description",
			"deepseek-official/deepseek-v4-pro": "option.deepseekV4Pro.description"
		};
		/**
		* Localize a model description, keeping provider-authored text verbatim.
		* @param providerId - the owning provider group id.
		* @param model - the advertised model.
		* @param t - the bound namespace translator.
		* @returns the description to render, or undefined when the model carries none.
		*/
		function descriptionOf(providerId, model, t) {
			const key = BUILTIN_DESCRIPTION_KEYS[rowId(providerId, model.id)];
			return key !== void 0 && model.description === en[key] ? t(key) : model.description;
		}
		// \0@oxc-project+runtime@0.156.0/helpers/esm/typeof.js
		function _typeof(o) {
			"@babel/helpers - typeof";
			return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
				return typeof o;
			} : function(o) {
				return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
			}, _typeof(o);
		}
		// \0@oxc-project+runtime@0.156.0/helpers/esm/toPrimitive.js
		function toPrimitive(t, r) {
			if ("object" != _typeof(t) || !t) return t;
			var e = t[Symbol.toPrimitive];
			if (void 0 !== e) {
				var i = e.call(t, r || "default");
				if ("object" != _typeof(i)) return i;
				throw new TypeError("@@toPrimitive must return a primitive value.");
			}
			return ("string" === r ? String : Number)(t);
		}
		// \0@oxc-project+runtime@0.156.0/helpers/esm/toPropertyKey.js
		function toPropertyKey(t) {
			var i = toPrimitive(t, "string");
			return "symbol" == _typeof(i) ? i : i + "";
		}
		// \0@oxc-project+runtime@0.156.0/helpers/esm/defineProperty.js
		function _defineProperty(e, r, t) {
			return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
				value: t,
				enumerable: !0,
				configurable: !0,
				writable: !0
			}) : e[r] = t, e;
		}
		// src/client/catalog.ts
		/** Loads at most one model catalog for the current Host generation. */
		var ModelCatalogDirectory = class {
			/**
			* @param ctx - the providing plugin's context, whose `remote.session`
			* namespace carries the Host-generation catalog.
			*/
			constructor(ctx) {
				this.ctx = ctx;
				_defineProperty(this, "store", (0, _deepseek_ai_dsh_client_store.createSnapshotStore)({
					value: null,
					status: "idle",
					error: null
				}));
				_defineProperty(this, "generation", 0);
				_defineProperty(this, "inflight", void 0);
			}
			/**
			* Return the current generation's catalog, sharing its one in-flight load.
			* @returns the loaded global catalog.
			*/
			load() {
				const state = this.store.getSnapshot();
				if (state.status === "ready" && state.value !== null) return Promise.resolve(state.value);
				if (this.inflight !== void 0) return this.inflight;
				const generation = this.generation;
				this.store.update((draft) => {
					draft.status = "loading";
					draft.error = null;
				});
				const operation = this.ctx.remote.session.modelCatalog().then((response) => {
					if (!response.ok) throw new Error(`${response.error.code}: ${response.error.message}`);
					if (generation === this.generation) this.store.set({
						value: response.value,
						status: "ready",
						error: null
					});
					return response.value;
				}).catch((error) => {
					if (generation === this.generation) this.store.update((draft) => {
						draft.status = "error";
						draft.error = error instanceof Error ? error.message : String(error);
					});
					throw error;
				}).finally(() => {
					if (generation === this.generation && this.inflight === operation) this.inflight = void 0;
				});
				this.inflight = operation;
				return operation;
			}
			/**
			* Invalidate the loaded catalog; the next explicit menu read reloads it.
			* @param clear - whether values from the previous Host generation must be hidden.
			*/
			invalidate(clear = false) {
				this.generation += 1;
				this.inflight = void 0;
				const value = clear ? null : this.store.getSnapshot().value;
				this.store.set({
					value,
					status: "idle",
					error: null
				});
			}
			/** Invalidate and reload the catalog after a Host-side model input changes. */
			refresh() {
				this.invalidate();
				this.load().catch(() => {});
			}
			/** Clear Host-specific values and load the replacement Host generation. */
			resetGeneration() {
				this.invalidate(true);
				this.load().catch(() => {});
			}
		};
		// src/client/directory.ts
		/**
		* The projection face value is opaque to this package; the Host shapes it into
		* the durable model-selection fold. Absent means "this Session has not folded
		* a selection yet", which is not the same as an empty one.
		* @param value - the projection snapshot's raw value.
		* @returns the typed fold, or undefined when the Session carries none.
		*/
		function modelSelectionProjection(value) {
			return value === void 0 || value === null ? void 0 : value;
		}
		/** One session's shared directory controller; disposed with the session scope. */
		var ModelDirectory = class {
			/**
			* @param sessions - the session wire face (captured from the plugin's root connection).
			* @param sessionId - the owning session.
			* @param available - whether this session may use Agent-bound model RPCs.
			* @param catalog - Host-generation catalog shared by every Session.
			* @param projected - durable model selection projected from Session history.
			*/
			constructor(sessions, sessionId, available, catalog, projected) {
				this.sessions = sessions;
				this.sessionId = sessionId;
				this.available = available;
				this.catalog = catalog;
				this.projected = projected;
				_defineProperty(this, "store", (0, _deepseek_ai_dsh_client_store.createSnapshotStore)({
					current: null,
					routable: null,
					groups: [],
					failures: [],
					status: "idle",
					error: null
				}));
				_defineProperty(this, "generation", 0);
				_defineProperty(this, "disposed", false);
				_defineProperty(this, "resolved", false);
				_defineProperty(this, "unsubscribeCatalog", void 0);
				_defineProperty(this, "unsubscribeSelection", void 0);
				this.unsubscribeCatalog = catalog.store.subscribe(() => {
					this.syncInputs();
				});
				this.unsubscribeSelection = projected.subscribe(() => {
					this.syncInputs();
				});
				this.syncInputs();
			}
			/**
			* Ensure the Host generation's shared advisory catalog is loaded.
			* @returns the fresh directory value.
			*/
			async load() {
				this.assertAvailable();
				await this.catalog.load();
				this.syncInputs();
				return this.store.getSnapshot();
			}
			/**
			* Select the complete provider/model/reasoning selection (both entries submit through here). The durable
			* projection frame updates the shared current; failure surfaces on the store
			* and throws so each entry's own retry surface engages.
			* @param selection - provider, provider-owned model id, and optional adapter-owned effort.
			*/
			async select(selection) {
				this.assertAvailable();
				const generation = ++this.generation;
				this.store.update((s) => {
					s.status = "selecting";
					s.error = null;
				});
				const result = await this.sessions.selectModel({
					sessionId: this.sessionId,
					provider: selection.provider,
					model: selection.model,
					...selection.reasoningEffort === void 0 ? {} : { reasoningEffort: selection.reasoningEffort }
				});
				if (this.disposed || generation !== this.generation) {
					if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`);
					return;
				}
				if (!result.ok) {
					this.store.update((s) => {
						s.status = "error";
						s.error = `${result.error.code}: ${result.error.message}`;
					});
					throw new Error(`session.selectModel failed: ${result.error.code}: ${result.error.message}`);
				}
				this.store.update((s) => {
					s.status = "ready";
					s.error = null;
				});
				this.syncInputs();
			}
			/**
			* Invalidate an in-flight selection response from the previous Host generation.
			*/
			resetConnected() {
				if (this.disposed) return;
				++this.generation;
				this.store.update((state) => {
					if (state.status === "selecting") state.status = "idle";
					state.error = null;
				});
				this.syncInputs();
			}
			/** Scope teardown: late settlements lose write access to the store. */
			dispose() {
				this.disposed = true;
				this.unsubscribeSelection();
				this.unsubscribeCatalog();
			}
			assertAvailable() {
				if (!this.available()) throw new Error("model selection is unavailable for addressed subagent sessions");
			}
			/**
			* Project the shared catalog + this Session's durable selection onto the
			* rendered snapshot. The catalog and the projection arrive independently, so
			* this runs on either change: nothing renders until both are readable, and a
			* catalog failure after a successful resolve is surfaced without discarding
			* the last good groups.
			*/
			syncInputs() {
				if (this.disposed) return;
				const catalog = this.catalog.store.getSnapshot();
				const projected = modelSelectionProjection(this.projected.getSnapshot());
				if (catalog.status !== "ready" || catalog.value === null || projected === void 0) {
					if (this.resolved) {
						if (catalog.status === "error") this.store.update((state) => {
							state.status = "error";
							state.error = catalog.error;
						});
						return;
					}
					this.store.set({
						current: null,
						routable: null,
						groups: [],
						failures: [],
						status: catalog.status === "error" ? "error" : "loading",
						error: catalog.error
					});
					return;
				}
				const current = projected.next ?? catalog.value.default;
				this.resolved = true;
				this.store.set({
					current,
					routable: catalog.value.routableProviders.includes(current.provider),
					groups: catalog.value.groups,
					failures: catalog.value.failures,
					status: this.store.getSnapshot().status === "selecting" ? "selecting" : "ready",
					error: null
				});
			}
		};
		// src/client/service.ts
		/**
		* ModelDirectoryResolver (`ctx.modelDirectories`): the root owner of per-session
		* {@link ModelDirectory} instances. Both selection entries (the /model popup
		* and the composer model seat) resolve their session's directory through
		* this service, which is what makes the dual entry one shared state.
		*
		* Since dsh 0.1.5 the Host-generation model catalog is owned here too (one
		* shared read for every Session), and each session directory is composed from
		* that catalog plus the session's own `modelSelection` projection.
		*
		* Per-session storage follows the client service pattern (InputTriggerService /
		* CommandUiRuntime): a lazy service-internal map whose entry is deleted by the
		* owning scope's disposer.
		*/
		/** The `ctx.modelDirectories` session model-selection service. */
		var ModelDirectoryResolver = class extends _deepseek_ai_cordis.Service {
			/**
			* @param ctx - owning root context (the service registers itself as `modelDirectories`).
			* @param config - the bound translator for this plugin's own dictionary.
			*/
			constructor(ctx, config) {
				super(ctx, "modelDirectories");
				_defineProperty(this, "live", { directories: /* @__PURE__ */ new Map() });
				_defineProperty(this, "catalog", void 0);
				_defineProperty(this, "blockReason", void 0);
				this.blockReason = config.blockReason;
				this.catalog = new ModelCatalogDirectory(ctx);
				this.catalog.load().catch(() => {});
				ctx.on("connection/reset", () => {
					this.catalog.resetGeneration();
					for (const directory of this.live.directories.values()) directory.resetConnected();
				});
				ctx.remote.$on("llm/adapters-updated", () => {
					this.catalog.refresh();
				});
				ctx.remote.$on("settings/document-updated", () => {
					this.catalog.refresh();
				});
				ctx.remote.$on("credentials/reference-updated", () => {
					this.catalog.refresh();
				});
			}
			/**
			* Resolve the per-session shared directory (lazy; the scope disposer
			* removes and disposes it). Unknown sessions fail loud.
			* @param sessionId - the owning session.
			* @returns the resident directory both entries share.
			*/
			directoryFor(sessionId) {
				const { live } = this;
				const existing = live.directories.get(sessionId);
				if (existing !== void 0) return existing;
				const sessions = this.ctx.sessions;
				const actx = sessions.scope(sessionId);
				if (actx === void 0) throw new Error(`dsh-ui-interaction: session "${String(sessionId)}" resolved no scope`);
				const binding = sessions.binding(sessionId);
				if (binding === void 0) throw new Error(`dsh-ui-interaction: session "${String(sessionId)}" resolved no binding`);
				const directory = new ModelDirectory(this.ctx.remote.session, sessionId, () => sessions.subagentAddress(sessionId) === void 0, this.catalog, binding.session.projections.faceOf("modelSelection"));
				live.directories.set(sessionId, directory);
				const conversation = this.ctx.get("conversation");
				if (conversation !== void 0) {
					const publish = () => {
						conversation.blocks.set(sessionId, directory.store.getSnapshot().routable === false ? { reason: this.blockReason() } : void 0);
					};
					publish();
					actx.effect(() => {
						const stop = directory.store.subscribe(publish);
						return () => {
							stop();
							conversation.blocks.set(sessionId, void 0);
						};
					}, "dsh-ui-interaction: composer block");
				}
				actx.effect(() => () => {
					directory.dispose();
					live.directories.delete(sessionId);
				}, "dsh-ui-interaction: session directory");
				return directory;
			}
		};
		_defineProperty(ModelDirectoryResolver, "inject", [
			"sessions",
			"remote",
			"remote.session"
		]);
		// node_modules/.pnpm/clsx@2.1.1/node_modules/clsx/dist/clsx.mjs
		function r(e) {
			var t, f, n = "";
			if ("string" == typeof e || "number" == typeof e) n += e;
			else if ("object" == typeof e) if (Array.isArray(e)) {
				var o = e.length;
				for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
			} else for (f in e) e[f] && (n && (n += " "), n += f);
			return n;
		}
		function clsx() {
			for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
			return n;
		}
		// \0dsh-css:E:\orca\workspaces\dsh-ui-interaction\新功能\src\client\ModelSelect.module.css.mjs
		const css$1 = ".kSootW_root{min-width:0;position:relative}.kSootW_trigger{min-width:0;max-width:min(360px,45cqw);height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:24px;outline:none;align-items:center;gap:4px;padding:0 4px 0 8px;font-size:13px;font-weight:500;line-height:20px;display:flex}.kSootW_trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.kSootW_trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}.kSootW_trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}.kSootW_triggerLabel{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.kSootW_triggerEffort{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--dsw-alias-label-caption);flex-shrink:1000;overflow:hidden}.kSootW_triggerIcon{flex:none;display:none}@container (width<=360px){.kSootW_triggerIcon{display:block}.kSootW_triggerLabel,.kSootW_triggerEffort{display:none}}.kSootW_chevron{color:var(--dsw-alias-label-caption);flex:none;transition:transform .12s}.kSootW_chevronOpen{transform:rotate(180deg)}.kSootW_menu{z-index:1100;background-color:var(--dsw-alias-bg-layer-2);background-image:linear-gradient(var(--dsw-specific-menu), var(--dsw-specific-menu));width:max-content;min-width:min(240px,100vw - 32px);max-width:min(420px,100vw - 32px);max-height:min(360px,100vh - 96px);box-shadow:var(--dsw-elevation-prominent);color:var(--dsw-alias-label-primary);--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);border:0;border-radius:20px;flex-direction:column;padding:4px;display:flex;position:fixed;overflow:hidden}.kSootW_status,.kSootW_empty{color:var(--dsw-alias-label-tertiary);padding:10px;font-size:13px;line-height:20px}.kSootW_error,.kSootW_warning{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);border-radius:8px;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px;padding:7px 8px;font-size:12px;line-height:18px;display:flex}.kSootW_warning{background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-state-warn-label)}.kSootW_retry{color:inherit;font:inherit;cursor:pointer;background:0 0;border:none;flex:none;padding:0;font-weight:600}.kSootW_groups{min-height:0;overflow-y:auto}.kSootW_provider{box-sizing:border-box;width:auto;min-width:100%;min-height:38px;color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left;background:0 0;border:none;border-radius:10px;outline:none;align-items:center;gap:8px;padding:6px 8px;font-size:14px;font-weight:500;line-height:20px;display:flex}.kSootW_provider:hover:not(:disabled),.kSootW_provider:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}.kSootW_provider+.kSootW_provider{margin-top:2px}.kSootW_selectedProvider{background:var(--dsw-alias-interactive-bg-active);color:var(--dsw-alias-label-primary)}.kSootW_selectedProvider:hover:not(:disabled),.kSootW_selectedProvider:focus-visible{background:var(--dsw-alias-interactive-bg-active)}.kSootW_providerCheck{color:var(--dsw-alias-label-primary);flex:none}.kSootW_back{width:100%;height:34px;color:var(--dsw-alias-label-tertiary);cursor:pointer;text-align:left;background:0 0;border:none;border-radius:10px;outline:none;flex:none;align-items:center;gap:4px;padding:0 8px;font-size:13px;line-height:20px;display:flex}.kSootW_back:hover,.kSootW_back:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}.kSootW_backChevron{color:inherit;flex:none}.kSootW_option{box-sizing:border-box;width:auto;min-width:100%;min-height:38px;color:inherit;text-align:left;cursor:pointer;background:0 0;border:none;border-radius:10px;outline:none;align-items:center;gap:8px;padding:6px 8px;display:flex}.kSootW_option:hover:not(:disabled),.kSootW_option:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}.kSootW_selected{background:0 0}.kSootW_option:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}.kSootW_optionCopy{flex-direction:column;flex:1;min-width:0;display:flex}.kSootW_modelName{color:inherit;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:500;line-height:20px;overflow:hidden}.kSootW_description{max-width:300px;color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:18px;overflow:hidden}.kSootW_check{color:var(--dsw-alias-label-primary);flex:0 0 18px;place-items:center;display:grid}.kSootW_cell{box-sizing:border-box;width:auto;min-width:100%;height:40px;color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left;background:0 0;border:none;border-radius:10px;align-items:center;gap:8px;padding:0 10px;font-size:14px;line-height:22px;display:flex}.kSootW_cell:hover{background:var(--dsw-alias-interactive-bg-hover)}.kSootW_cellLabel{text-overflow:ellipsis;white-space:nowrap;flex:auto;min-width:0;overflow:hidden}.kSootW_cell .kSootW_cellLabel{flex:none}.kSootW_cellValue{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--dsw-alias-label-tertiary);flex:0 auto;overflow:hidden}.kSootW_cell .kSootW_cellValue{text-align:right;flex:auto}.kSootW_cellChevron{color:var(--dsw-alias-label-tertiary);flex:none}";
		const tagId$1 = "dsh-ui-interaction/ModelSelect.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-ui-interaction";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var ModelSelect_module_css_default = {
			"trigger": "kSootW_trigger",
			"triggerEffort": "kSootW_triggerEffort",
			"providerCheck": "kSootW_providerCheck",
			"retry": "kSootW_retry",
			"groups": "kSootW_groups",
			"backChevron": "kSootW_backChevron",
			"modelName": "kSootW_modelName",
			"cellValue": "kSootW_cellValue",
			"triggerLabel": "kSootW_triggerLabel",
			"status": "kSootW_status",
			"empty": "kSootW_empty",
			"selectedProvider": "kSootW_selectedProvider",
			"menu": "kSootW_menu",
			"cell": "kSootW_cell",
			"warning": "kSootW_warning",
			"chevron": "kSootW_chevron",
			"provider": "kSootW_provider",
			"triggerIcon": "kSootW_triggerIcon",
			"cellLabel": "kSootW_cellLabel",
			"description": "kSootW_description",
			"option": "kSootW_option",
			"cellChevron": "kSootW_cellChevron",
			"optionCopy": "kSootW_optionCopy",
			"root": "kSootW_root",
			"check": "kSootW_check",
			"error": "kSootW_error",
			"chevronOpen": "kSootW_chevronOpen",
			"back": "kSootW_back",
			"selected": "kSootW_selected"
		};
		// src/client/ModelSelect.tsx
		/**
		* ModelSelect: the composer's named model seat (`conversation.input.model`).
		* Two-level selection: the root menu is the Model / Effort row pair (label +
		* current value + a right chevron). Model drills twice 鈥?providers first,
		* then the chosen provider's models 鈥?over the shared directory; effort
		* drills into the selected model's levels. The trigger shows both: model
		* name + effort in the caption tone.
		* Data and submission ride the SAME per-session ModelDirectory as the
		* /model popup; exact-model reasoning metadata and the selected effort come
		* from the Host rather than a client-owned vocabulary. A rejected selection
		* announces through the shared transient Toast anchored to the composer
		* card; the in-menu strip with Retry remains the catalog-load surface.
		*
		* The menu is portaled to `document.body` at a fixed, viewport-clamped
		* position (measured through a hidden first pass), because the composer rail
		* can scroll and clip an absolutely positioned popup. Only the trigger stays
		* in the seat's own layout, so the trigger is what the seat's width drives:
		* in a narrow rail the label collapses into a leading icon.
		*/
		/** Unplaced portal card: hidden but laid out at a fixed origin so offsetWidth/offsetHeight are real (the menu's measure pass). */
		const MEASURE_STYLE = {
			visibility: "hidden",
			left: 0,
			top: 0
		};
		/** Closest the placed menu may sit to any viewport edge. */
		const MENU_MARGIN = 12;
		/**
		* Render the composer model seat.
		* @param props - owner share (locked) + injected face (shared directory
		* store/verbs) + the standard locale seat.
		* @returns the trigger and, while open, the two-level menu.
		*/
		function ModelSelect({ locked, available, directory, load, select, t, renderSlot }) {
			const state = (0, react.useSyncExternalStore)((fn) => directory.subscribe(fn), () => directory.getSnapshot());
			const [open, setOpen] = (0, react.useState)(false);
			const [pane, setPane] = (0, react.useState)("root");
			const [activeGroupId, setActiveGroupId] = (0, react.useState)(null);
			const lastActionRef = (0, react.useRef)("load");
			const [toast, setToast] = (0, react.useState)(null);
			const toastSeq = (0, react.useRef)(0);
			const rootRef = (0, react.useRef)(null);
			const triggerRef = (0, react.useRef)(null);
			const menuRef = (0, react.useRef)(null);
			const [menuPos, setMenuPos] = (0, react.useState)(null);
			const itemRefs = (0, react.useRef)([]);
			const id = (0, react.useId)();
			const choices = (0, react.useMemo)(() => state.groups.flatMap((group) => group.models.map((model) => ({
				group,
				model,
				selection: {
					provider: group.id,
					model: model.id,
					...model.reasoning?.defaultEffort === void 0 ? {} : { reasoningEffort: model.reasoning.defaultEffort }
				}
			}))), [state.groups]);
			const currentChoice = choices[state.current === null ? -1 : choices.findIndex((c) => c.selection.provider === state.current?.provider && c.selection.model === state.current.model)];
			const reasoning = currentChoice?.model.reasoning;
			const effectiveEffort = state.current?.reasoningEffort ?? reasoning?.defaultEffort;
			const effortLabel = reasoning === void 0 ? void 0 : effectiveEffort === void 0 ? t("effort.providerDefault") : reasoning.efforts.find((level) => level.id === effectiveEffort)?.name ?? effectiveEffort;
			const effortChoices = (0, react.useMemo)(() => reasoning === void 0 ? [] : [...reasoning.defaultEffort === void 0 ? [{
				key: "provider-default",
				effort: void 0,
				label: t("effort.providerDefault")
			}] : [], ...reasoning.efforts.map((effort) => ({
				key: `effort:${effort.id}`,
				effort: effort.id,
				label: effort.name,
				...effort.description === void 0 ? {} : { description: effort.description }
			}))], [reasoning, t]);
			const busy = state.status === "selecting";
			const reload = () => {
				lastActionRef.current = "load";
				load();
			};
			(0, react.useEffect)(() => {
				if (!open) return;
				const closeOutside = (event) => {
					if (rootRef.current?.contains(event.target) === true) return;
					if (menuRef.current?.contains(event.target) === true) return;
					setOpen(false);
				};
				document.addEventListener("mousedown", closeOutside);
				return () => {
					document.removeEventListener("mousedown", closeOutside);
				};
			}, [open]);
			(0, react.useLayoutEffect)(() => {
				if (!open) {
					setMenuPos(null);
					return;
				}
				const place = () => {
					const rect = triggerRef.current?.getBoundingClientRect();
					if (rect === void 0) return;
					const width = menuRef.current?.offsetWidth ?? 0;
					const height = menuRef.current?.offsetHeight ?? 0;
					let x = rect.right - width;
					let y = rect.top - 8 - height;
					if (width > 0) x = Math.min(Math.max(x, MENU_MARGIN), window.innerWidth - width - MENU_MARGIN);
					if (height > 0) y = Math.min(Math.max(y, MENU_MARGIN), window.innerHeight - height - MENU_MARGIN);
					setMenuPos({
						left: x,
						top: y
					});
				};
				place();
				const resize = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(place);
				if (menuRef.current !== null) resize?.observe(menuRef.current);
				window.addEventListener("scroll", place, true);
				window.addEventListener("resize", place);
				return () => {
					window.removeEventListener("scroll", place, true);
					window.removeEventListener("resize", place);
					resize?.disconnect();
				};
			}, [
				open,
				pane,
				state
			]);
			if (!available) return null;
			const show = () => {
				setPane("root");
				setActiveGroupId(null);
				setOpen(true);
				reload();
			};
			const close = (restoreFocus = false) => {
				setOpen(false);
				setPane("root");
				setActiveGroupId(null);
				if (restoreFocus) queueMicrotask(() => {
					triggerRef.current?.focus();
				});
			};
			const moveFocus = (offset) => {
				const items = [...menuRef.current?.querySelectorAll("button[role=\"menuitem\"]:not(:disabled), button[role=\"menuitemradio\"]:not(:disabled), button[role=\"switch\"]:not(:disabled)") ?? []].filter((item) => item.getAttribute("aria-disabled") !== "true");
				if (items.length === 0) return;
				const active = items.findIndex((item) => item === document.activeElement);
				items[active === -1 ? offset > 0 ? 0 : items.length - 1 : (active + offset + items.length) % items.length]?.focus();
			};
			const onRootKeyDown = (event) => {
				if (event.key === "Escape" && open) {
					event.preventDefault();
					event.stopPropagation();
					if (pane === "models") setPane("providers");
					else if (pane !== "root") setPane("root");
					else close(true);
					return;
				}
				if (!open) return;
				if (event.key === "ArrowDown" || event.key === "ArrowUp") {
					event.preventDefault();
					event.stopPropagation();
					moveFocus(event.key === "ArrowDown" ? 1 : -1);
				}
			};
			const onBlur = (event) => {
				if (event.relatedTarget === null && event.target instanceof HTMLButtonElement && event.target.disabled) {
					triggerRef.current?.focus({ preventScroll: true });
					return;
				}
				if (event.relatedTarget instanceof Node) {
					if (rootRef.current?.contains(event.relatedTarget) === true) return;
					if (menuRef.current?.contains(event.relatedTarget) === true) return;
				}
				close();
			};
			const settleSelection = (accepted) => {
				if (accepted) {
					if (rootRef.current !== null) close(true);
					return;
				}
				const message = directory.getSnapshot().error;
				if (message !== null) {
					toastSeq.current += 1;
					setToast({
						seq: toastSeq.current,
						text: t("error.action", { message })
					});
				}
			};
			const choose = (selection) => {
				if (state.current?.provider === selection.provider && state.current.model === selection.model) {
					close(true);
					return;
				}
				lastActionRef.current = "select";
				select(selection).then(settleSelection);
			};
			const chooseEffort = (effort) => {
				if (state.current === null) return;
				if (effectiveEffort === effort) {
					close(true);
					return;
				}
				const selection = {
					provider: state.current.provider,
					model: state.current.model,
					...effort === void 0 ? {} : { reasoningEffort: effort }
				};
				lastActionRef.current = "select";
				select(selection).then(settleSelection);
			};
			const waiting = state.current === null && state.status === "loading";
			const modelLabel = waiting ? t("trigger.loading") : currentChoice?.model.name ?? (state.current === null ? t("trigger.fallback") : `${state.current.provider}/${state.current.model}`);
			const triggerLabel = effortLabel === void 0 ? modelLabel : `${modelLabel} 路 ${effortLabel}`;
			const triggerAria = waiting ? t("trigger.loading") : state.current === null ? t("trigger.selectAria") : effortLabel === void 0 ? t("trigger.aria", { model: modelLabel }) : t("trigger.ariaEffort", {
				model: modelLabel,
				effort: effortLabel
			});
			const activeGroup = activeGroupId === null ? void 0 : state.groups.find((group) => group.id === activeGroupId);
			const openProviderList = () => {
				setActiveGroupId(null);
				setPane("providers");
			};
			const openModels = (groupId) => {
				setActiveGroupId(groupId);
				setPane("models");
			};
			itemRefs.current = [];
			let itemIndex = 0;
			const itemRef = () => {
				const at = itemIndex++;
				return (node) => {
					itemRefs.current[at] = node;
				};
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: rootRef,
				className: ModelSelect_module_css_default.root,
				onKeyDown: onRootKeyDown,
				onBlur,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						ref: triggerRef,
						type: "button",
						className: ModelSelect_module_css_default.trigger,
						"aria-label": triggerAria,
						"aria-haspopup": "menu",
						"aria-expanded": open,
						"aria-controls": open ? `${id}-menu` : void 0,
						title: triggerLabel,
						disabled: locked,
						onClick: () => {
							if (open) close();
							else show();
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconDataOutlineRegular, { className: ModelSelect_module_css_default.triggerIcon }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ModelSelect_module_css_default.triggerLabel,
								children: modelLabel
							}),
							effortLabel !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ModelSelect_module_css_default.triggerEffort,
								children: effortLabel
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: clsx(ModelSelect_module_css_default.chevron, open && ModelSelect_module_css_default.chevronOpen) })
						]
					}),
					open && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: menuRef,
						id: `${id}-menu`,
						className: ModelSelect_module_css_default.menu,
						style: menuPos ?? MEASURE_STYLE,
						role: "menu",
						"aria-label": t("menu.aria"),
						"aria-busy": state.status === "loading" || busy,
						onKeyDown: onRootKeyDown,
						onBlur,
						children: [
							pane === "root" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									ref: itemRef(),
									type: "button",
									role: "menuitem",
									className: ModelSelect_module_css_default.cell,
									onClick: openProviderList,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: ModelSelect_module_css_default.cellLabel,
											children: t("menu.model")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: ModelSelect_module_css_default.cellValue,
											children: modelLabel
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronRightOutlineRegular, { className: ModelSelect_module_css_default.cellChevron })
									]
								}),
								reasoning !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									ref: itemRef(),
									type: "button",
									role: "menuitem",
									className: ModelSelect_module_css_default.cell,
									onClick: () => {
										setPane("effort");
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: ModelSelect_module_css_default.cellLabel,
											children: t("menu.effort")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: ModelSelect_module_css_default.cellValue,
											children: effortLabel
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronRightOutlineRegular, { className: ModelSelect_module_css_default.cellChevron })
									]
								}),
								renderSlot?.("conversation.input.model.options", {
									locked: locked || busy,
									dismiss: () => {
										close();
										triggerRef.current?.focus({ preventScroll: true });
									},
									reportFailure: (message) => {
										setToast({
											seq: ++toastSeq.current,
											text: message
										});
									}
								})
							] }),
							pane === "providers" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								state.status === "loading" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: ModelSelect_module_css_default.status,
									children: t("status.loading")
								}),
								state.error !== null && lastActionRef.current === "load" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: ModelSelect_module_css_default.error,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("error.action", { message: state.error }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: ModelSelect_module_css_default.retry,
										onClick: reload,
										children: t("action.reload")
									})]
								}),
								state.failures.map((failure) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: ModelSelect_module_css_default.warning,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("warning.groupLoad", {
										name: failure.name,
										message: failure.message
									}) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: ModelSelect_module_css_default.retry,
										onClick: reload,
										children: t("action.reload")
									})]
								}, failure.id)),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: clsx(ModelSelect_module_css_default.groups, "scrollable"),
									children: state.groups.map((group) => {
										const selected = state.current?.provider === group.id;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											ref: itemRef(),
											type: "button",
											role: "menuitemradio",
											"aria-checked": selected,
											className: clsx(ModelSelect_module_css_default.provider, selected && ModelSelect_module_css_default.selectedProvider),
											title: group.name,
											onClick: () => {
												openModels(group.id);
											},
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: ModelSelect_module_css_default.cellLabel,
													children: group.name
												}),
												selected && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular, { className: ModelSelect_module_css_default.providerCheck }),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronRightOutlineRegular, { className: ModelSelect_module_css_default.cellChevron })
											]
										}, group.id);
									})
								}),
								state.status === "ready" && state.groups.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: ModelSelect_module_css_default.empty,
									children: t("empty.providers")
								})
							] }),
							pane === "models" && activeGroup !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									ref: itemRef(),
									type: "button",
									role: "menuitem",
									className: ModelSelect_module_css_default.back,
									onClick: openProviderList,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronLeftOutlineRegular, { className: ModelSelect_module_css_default.backChevron }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: ModelSelect_module_css_default.cellLabel,
										children: activeGroup.name
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: clsx(ModelSelect_module_css_default.groups, "scrollable"),
									children: activeGroup.models.map((model) => {
										const selected = state.current?.provider === activeGroup.id && state.current.model === model.id;
										const description = descriptionOf(activeGroup.id, model, t);
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											ref: itemRef(),
											type: "button",
											role: "menuitemradio",
											"aria-checked": selected,
											className: clsx(ModelSelect_module_css_default.option, selected && ModelSelect_module_css_default.selected),
											title: model.name,
											disabled: busy,
											onClick: () => {
												choose({
													provider: activeGroup.id,
													model: model.id
												});
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: ModelSelect_module_css_default.optionCopy,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: ModelSelect_module_css_default.modelName,
													children: model.name
												}), description !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: ModelSelect_module_css_default.description,
													children: description
												})]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: ModelSelect_module_css_default.check,
												children: selected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular, {}) : null
											})]
										}, model.id);
									})
								}),
								activeGroup.models.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: ModelSelect_module_css_default.empty,
									children: t("empty.models")
								})
							] }),
							pane === "effort" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [state.error !== null && lastActionRef.current === "load" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: ModelSelect_module_css_default.error,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("error.action", { message: state.error }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: ModelSelect_module_css_default.retry,
									onClick: reload,
									children: t("action.reload")
								})]
							}), effortChoices.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: ModelSelect_module_css_default.empty,
								children: t("empty.efforts")
							}) : effortChoices.map((level) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								ref: itemRef(),
								type: "button",
								role: "menuitemradio",
								"aria-checked": effectiveEffort === level.effort,
								className: clsx(ModelSelect_module_css_default.option, effectiveEffort === level.effort && ModelSelect_module_css_default.selected),
								disabled: busy,
								onClick: () => {
									chooseEffort(level.effort);
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: ModelSelect_module_css_default.optionCopy,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: ModelSelect_module_css_default.modelName,
										children: level.label
									}), level.description !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: ModelSelect_module_css_default.description,
										children: level.description
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ModelSelect_module_css_default.check,
									children: effectiveEffort === level.effort ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular, {}) : null
								})]
							}, level.key))] })
						]
					}), document.body),
					toast !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
						text: toast.text,
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconWarningOutlineRegular, {}),
						anchor: rootRef.current?.closest("[data-composer-card]") ?? null,
						onDone: () => {
							setToast(null);
						}
					}, toast.seq)
				]
			});
		}
		// src/client/theme.ts
		/** Style-tag namespace shared with the plugin's other chrome modules. */
		const PLUGIN_ID$6 = "dsh-ui-interaction";
		/** Layer identity handed to the theme service — one override layer per source. */
		const THEME_SOURCE = PLUGIN_ID$6;
		/** id stamped onto the injected <style> so the loader can find plugin-owned css. */
		const STYLE_ID$6 = PLUGIN_ID$6 + "/theme";
		/** Light palette from the reference JSON, including distinct preview and code-block surfaces. */
		const L = {
			canvas: "#F7F6F3",
			editor: "#FBFAF8",
			ink: "#2A2925",
			card: "#FFFFFF",
			primary: "#A3442B",
			onPrimary: "#FFFFFF",
			secondary: "#ECEBE7",
			muted: "#524E48",
			accent: "#E7E6E1",
			border: "#DCDAD4",
			sidebar: "#F0EFEB",
			sidebarActive: "#E8E6E0",
			badge: "#E6E3DD",
			bubble: "#EDECE8",
			bold: "#1C1B18",
			chatMuted: "#5E5950",
			inlineCode: "#ECEAE5",
			codeBlock: "#F3F2EE",
			link: "#91402B",
			selection: "#E6DDD5",
			added: "#3D5F2C",
			addedBg: "#EAF1E4",
			removed: "#9E3B32",
			removedBg: "#F8E8E4",
			green: "#456832",
			amber: "#805D22",
			blue: "#2B557A"
		};
		/** Dark palette from the reference JSON, named by role rather than by DSH alias. */
		const D = {
			canvas: "#262624",
			editor: "#1A1A19",
			ink: "#E3DFD6",
			card: "#30302D",
			primary: "#D97757",
			onPrimary: "#201914",
			secondary: "#383833",
			muted: "#B9B3A7",
			accent: "#2E2E2B",
			border: "#494840",
			sidebar: "#20201E",
			sidebarActive: "#2D2C28",
			badge: "#3D332A",
			bubble: "#33322E",
			bold: "#FAF9F5",
			chatMuted: "#9E988D",
			inlineCode: "#33312C",
			link: "#EDA184",
			selection: "#493A30",
			added: "#A4BF88",
			addedBg: "#293625",
			removed: "#E6A08B",
			removedBg: "#3B2723",
			amber: "#D6B575",
			blue: "#9FBBD1"
		};
		/** Shorthand for one per-scheme token value. */
		function pair(light, dark) {
			return {
				light,
				dark
			};
		}
		/**
		* The alias-token layer — one line per surface the palette re-colors. Every
		* name is a live token in the ui-theme sheets; values are literal colors (or
		* color-mix expressions over literals) so no consumer's own variables leak in.
		* Exported as the palette's single source of truth.
		*/
		const THEME_TOKENS = {
			"--dsw-alias-bg-base": pair(L.canvas, D.canvas),
			"--dsw-alias-bg-layer-1": pair(L.editor, D.accent),
			"--dsw-alias-bg-layer-2": pair(L.card, D.card),
			"--dsw-alias-bg-layer-3": pair(L.secondary, D.secondary),
			"--dsw-alias-bg-overlay": pair(L.card, D.card),
			"--dsw-alias-bg-module-platform": pair(L.secondary, D.secondary),
			"--dsw-alias-bg-multi-select": pair(L.accent, D.accent),
			"--dsw-alias-bg-document-preview": pair(L.editor, D.editor),
			"--dsw-alias-bg-skeleton": pair(L.ink + "0a", D.ink + "14"),
			"--dsw-alias-bg-document-selection": pair("color-mix(in srgb, " + L.primary + " 28%, transparent)", "color-mix(in srgb, " + D.primary + " 34%, transparent)"),
			"--dsw-alias-bg-mask-1": pair(L.bold + "3d", D.editor + "80"),
			"--dsw-alias-bg-mask-2": pair(L.bold + "1f", D.editor + "33"),
			"--dsw-alias-bg-mask-3": pair(L.bold + "7a", D.editor + "7a"),
			"--dsw-alias-bg-mask-photo": pair(L.bold + "e0", D.editor + "e0"),
			"--dsw-alias-bg-mask-drop": pair(L.canvas + "b3", D.card + "b3"),
			"--dsw-alias-border-l1": pair(L.border + "99", D.border + "99"),
			"--dsw-alias-border-l2": pair(L.border, D.border),
			"--dsw-alias-border-l2-darkmode-thin": pair(L.border, D.border + "99"),
			"--dsw-alias-border-l3": pair(L.border, D.border),
			"--dsw-alias-border-l4": pair("color-mix(in srgb, " + L.border + " 80%, " + L.muted + ")", "color-mix(in srgb, " + D.border + " 80%, " + D.muted + ")"),
			"--dsw-alias-border-selected": pair(L.primary, D.primary),
			"--dsw-alias-border-inverted": pair("transparent", D.ink + "0f"),
			"--dsw-alias-border-inverted2": pair("transparent", D.ink + "14"),
			"--dsw-alias-label-primary": pair(L.ink, D.ink),
			"--dsw-alias-label-primary-dimmed": pair(L.ink, D.ink),
			"--dsw-alias-label-primary-bluish": pair(L.ink, D.ink),
			"--dsw-alias-label-primary-foreground": pair(L.onPrimary, D.onPrimary),
			"--dsw-alias-label-on-color": pair(L.onPrimary, D.onPrimary),
			"--dsw-alias-label-primary-inverted": pair(L.card, D.card),
			"--dsw-alias-label-secondary": pair(L.muted, D.muted),
			"--dsw-alias-label-tertiary": pair(L.chatMuted, D.chatMuted),
			"--dsw-alias-label-caption": pair(L.chatMuted, D.chatMuted),
			"--dsw-alias-label-dimmed": pair(L.border, D.border),
			"--dsw-alias-label-shimmer": pair("color-mix(in srgb, " + L.ink + " 30%, transparent)", "color-mix(in srgb, " + D.ink + " 45%, transparent)"),
			"--dsw-alias-label-deep-diving": pair(L.link, D.link),
			"--dsw-alias-label-deep-diving-shimmer": pair(L.primary + "66", D.primary + "99"),
			"--dsw-alias-label-document-preview": pair(L.muted, D.muted),
			"--dsw-alias-menu-icon": pair(L.ink, D.ink),
			"--dsw-alias-brand-primary": pair(L.primary, D.primary),
			"--dsw-alias-brand-primary-invert": pair(L.ink, D.ink),
			"--dsw-alias-brand-text": pair(L.ink, D.ink),
			"--dsw-alias-brand-primary-new-colorprimary-new-color": pair(L.primary, D.link),
			"--dsw-alias-button-primary-fill": pair(L.primary, D.primary),
			"--dsw-alias-button-primary-hover": pair(L.link, D.link),
			"--dsw-alias-button-primary-dimmed": pair(L.secondary, D.secondary),
			"--dsw-alias-button-contrast-fill": pair(L.ink, D.ink),
			"--dsw-alias-button-elevated-fill": pair(L.card, D.card),
			"--dsw-alias-button-floating-fill": pair(L.card, D.card),
			"--dsw-alias-button-floating-hover": pair(L.secondary, D.secondary),
			"--dsw-alias-button-ghost-active-fill": pair(L.accent, D.accent),
			"--dsw-alias-button-ghost-active-hover": pair(L.sidebarActive, D.secondary),
			"--dsw-alias-button-ghost-active-border": pair(L.border, D.border),
			"--dsw-alias-button-info-fill": pair(L.primary, D.primary),
			"--dsw-alias-button-info-hover": pair(L.link, D.link),
			"--dsw-alias-button-tool-bar-fill": pair(L.ink + "80", D.secondary + "99"),
			"--dsw-alias-button-tool-bar-fill-invisible": pair(L.ink + "5c", D.secondary + "5c"),
			"--dsw-alias-button-tool-bar-hover": pair(L.ink + "99", D.secondary + "b3"),
			"--dsw-alias-interactive-bg-hover": pair(L.ink + "0c", D.ink + "0c"),
			"--dsw-alias-interactive-bg-active": pair(L.ink + "18", D.ink + "18"),
			"--dsw-alias-interactive-bg-hover-accent": pair(L.primary + "1f", D.primary + "29"),
			"--dsw-alias-interactive-bg-hover-danger": pair(L.removed + "1a", D.removed + "29"),
			"--dsw-alias-interactive-bg-hover-solid": pair(L.accent, D.accent),
			"--dsw-alias-state-business-primary": pair(L.primary, D.primary),
			"--dsw-alias-state-business-tertiary": pair(L.badge, D.badge),
			"--dsw-alias-state-error-primary": pair(L.removed, D.removed),
			"--dsw-alias-state-error-secondary": pair("color-mix(in srgb, " + L.removed + " 72%, " + L.canvas + ")", "color-mix(in srgb, " + D.removed + " 72%, " + D.canvas + ")"),
			"--dsw-alias-state-idle-primary": pair("color-mix(in srgb, " + L.border + " 55%, " + L.muted + ")", "color-mix(in srgb, " + D.border + " 70%, " + D.muted + ")"),
			"--dsw-alias-state-success-primary": pair(L.added, D.added),
			"--dsw-alias-state-success-secondary": pair("color-mix(in srgb, " + L.added + " 72%, " + L.canvas + ")", "color-mix(in srgb, " + D.added + " 72%, " + D.canvas + ")"),
			"--dsw-alias-state-success-tertiary": pair(L.addedBg, D.addedBg),
			"--dsw-alias-state-warn-label": pair(L.amber, D.amber),
			"--dsw-alias-state-warn-primary": pair(L.amber, D.amber),
			"--dsw-alias-state-warn-secondary": pair("color-mix(in srgb, " + L.amber + " 72%, " + L.canvas + ")", "color-mix(in srgb, " + D.amber + " 72%, " + D.canvas + ")"),
			"--dsw-alias-state-warn-tertiary": pair(L.badge, D.badge),
			"--dsw-alias-link": pair(L.link, D.link),
			"--dsw-alias-chart-messages": pair(L.primary, D.primary),
			"--dsw-alias-chart-system": pair(L.green, D.added),
			"--dsw-alias-chart-tools": pair(L.amber, D.amber),
			"--dsw-alias-markdown-code-block": pair(L.codeBlock, D.editor),
			"--dsw-alias-markdown-code-block-banner": pair(L.card, D.card),
			"--dsw-alias-markdown-inline-code": pair(L.inlineCode, D.inlineCode),
			"--dsw-alias-markdown-citation": pair(L.accent, D.accent),
			"--dsw-alias-markdown-tag": pair(L.secondary, D.secondary),
			"--dsw-alias-markdown-placeholder": pair(L.secondary, D.card),
			"--dsw-alias-markdown-code-segment-selected": pair(L.card, D.card),
			"--dsw-alias-markdown-code-segment-unselected": pair(L.codeBlock, D.editor),
			"--dsw-alias-turn-trigger-bg": pair(L.accent, D.accent),
			"--dsw-alias-turn-trigger-bg-hover": pair(L.secondary, D.secondary),
			"--dsw-alias-code-diff-added": pair(L.addedBg, D.addedBg),
			"--dsw-alias-code-diff-deleted": pair(L.removedBg, D.removedBg),
			"--dsw-alias-file-diff-added-bg": pair(L.addedBg, D.addedBg),
			"--dsw-alias-file-diff-added-gutter": pair(L.addedBg, D.addedBg),
			"--dsw-alias-file-diff-added-marker": pair(L.added, D.added),
			"--dsw-alias-file-diff-deleted-bg": pair(L.removedBg, D.removedBg),
			"--dsw-alias-file-diff-deleted-gutter": pair(L.removedBg, D.removedBg),
			"--dsw-alias-file-diff-deleted-marker": pair(L.removed, D.removed),
			"--dsw-specific-sidebar-fill": pair(L.sidebar, D.sidebar),
			"--dsw-specific-bubble": pair(L.bubble, D.bubble),
			"--dsw-specific-bubble-highlight": pair(L.selection, D.selection),
			"--dsw-specific-input-major": pair(L.card, D.card),
			"--dsw-specific-login-input": pair(L.card, D.card),
			"--dsw-specific-selector": pair(L.accent, D.accent),
			"--dsw-specific-tip": pair(L.card, D.card),
			"--dsw-specific-sidebar-nav-item-active": pair(L.sidebarActive, D.sidebarActive),
			"--dsw-specific-sidebar-nav-item-active-accent": pair(L.sidebarActive, D.sidebarActive),
			"--dsw-specific-sidebar-nav-item-hover": pair(L.accent, D.accent),
			"--dsw-menu-surface-fill": pair(L.card, D.card),
			"--dsw-alias-menu-group-header-fill": pair(L.accent, D.accent),
			"--dsw-alias-settings-card-fill": pair(L.card, D.card),
			"--dsw-alias-settings-card-stroke": pair(L.border, D.border),
			"--dsw-alias-scrollbar-bg-l1": pair(L.border, D.secondary),
			"--dsw-alias-scrollbar-bg-l2": pair("color-mix(in srgb, " + L.border + " 80%, " + L.muted + ")", D.border),
			"--dsw-alias-scrollbar-hover-l1": pair("color-mix(in srgb, " + L.border + " 74%, " + L.muted + ")", D.border),
			"--dsw-alias-scrollbar-hover-l2": pair("color-mix(in srgb, " + L.border + " 68%, " + L.muted + ")", "color-mix(in srgb, " + D.border + " 80%, " + D.muted + ")"),
			"--dsw-alias-switch-thumb": pair(L.card, D.muted),
			"--dsw-alias-toast-bg": pair(L.bold, D.card),
			"--dsw-alias-toast-label": pair(L.card, D.ink),
			"--dsw-alias-tooltip-bg": pair(L.ink, D.card),
			"--dsw-alias-tooltip-key-bg": pair(L.muted, D.secondary),
			"--dsw-alias-onboarding-accent": pair(L.primary, D.primary),
			"--dsw-alias-onboarding-card-fill": pair(L.card + "cc", D.card + "cc"),
			"--dsw-alias-onboarding-secondary-fill": pair(L.canvas, D.secondary),
			"--dsw-alias-onboarding-checkbox-border": pair(L.border, D.border),
			"--dsw-shadow-lv1": pair("0 1px 3px 0 " + L.bold + "14", "0 1px 3px 0 #00000059"),
			"--dsw-shadow-lv1-blur": pair("0 4px 12px 0 " + L.bold + "0f", "0 4px 12px 0 #0000004d"),
			"--dsw-shadow-lv2": pair("0 1px 3px 0 " + L.bold + "14, 0 4px 12px 0 " + L.bold + "14", "0 1px 3px 0 #00000059, 0 4px 12px 0 #0000004d"),
			"--dsw-shadow-lv3": pair("0 0 1px 0 " + L.bold + "1f, 0 8px 24px 0 " + L.bold + "1f", "0 0 1px 0 #00000080, 0 8px 24px 0 #00000080"),
			"--dsw-linear-gradient-think": pair("linear-gradient(180deg, " + L.canvas + " 20.19%, " + L.canvas + "00 100%)", "linear-gradient(180deg, " + D.canvas + " 20.19%, " + D.canvas + "00 100%)"),
			"--dsw-linear-think-select": pair("linear-gradient(180deg, " + L.card + " 20.19%, " + L.card + "00 100%)", "linear-gradient(180deg, " + D.card + " 20.19%, " + D.card + "00 100%)")
		};
		/**
		* The stylesheet half: `html:root` deliberately outranks ui-theme's own
		* `:root` declarations so the plugin does not depend on style-tag order, while
		* still sitting *behind* the user's font preferences (ui-theme composes
		* `--dsw-font-family` as the user's list, then these defaults, so a chosen
		* font keeps winning).
		*/
		/** Display serif stack: Copernicus / Tiempos Headline, then the open-source
		*  stand-ins the design system names (Cormorant Garamond, EB Garamond), then the
		*  CJK serif faces so Chinese headings keep the editorial voice. */
		const DISPLAY_FAMILY = "\"Copernicus\", \"Tiempos Headline\", \"Cormorant Garamond\", \"EB Garamond\", Garamond, \"Times New Roman\", \"Songti SC\", \"Noto Serif CJK SC\", \"Noto Serif SC\", SimSun, serif";
		/** Style the host's fixed Shiki categories and chat colors without changing TextMate rules. */
		function chatThemeCss(body, palette, stringColor) {
			return [
				"html " + body + " {",
				"  --shiki-foreground: var(--dsw-alias-label-primary);",
				"  --shiki-background: var(--dsw-alias-markdown-code-block);",
				"  --shiki-token-comment: " + palette.muted + ";",
				"  --shiki-token-keyword: " + palette.link + ";",
				"  --shiki-token-string: " + stringColor + ";",
				"  --shiki-token-string-expression: " + stringColor + ";",
				"  --shiki-token-constant: " + palette.amber + ";",
				"  --shiki-token-parameter: " + palette.amber + ";",
				"  --shiki-token-function: " + palette.blue + ";",
				"  --shiki-token-punctuation: " + palette.ink + ";",
				"  --shiki-token-link: " + palette.link + ";",
				"}",
				body + " [data-chat-flow] strong { color: " + palette.bold + "; }",
				body + " [data-chat-flow] :not(pre) > code { color: var(--dsw-alias-link); }",
				body + " [data-chat-flow] ::selection {",
				"  background-color: " + palette.selection + ";",
				"  color: var(--dsw-alias-label-primary);",
				"}",
				""
			];
		}
		const THEME_CSS = [
			"html:root {",
			"  /* Typography: the editorial split of the design system — humanist sans for",
			"     interface and prose, monospace for code, display serif for headings and",
			"     brand text. */",
			"  --dsh-font-family-text-default: \"StyreneB\", \"Inter\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Helvetica Neue\", Helvetica, Arial, sans-serif;",
			"  --dsh-font-family-code-default: \"JetBrains Mono\", \"SF Mono\", \"Fira Code\", Consolas, monospace;",
			"  --dsw-font-family-brand: " + DISPLAY_FAMILY + ";",
			"  /* Corner radius scale of the design system, one step tighter than the",
			"     platform default so surfaces keep the crisp printed feel. */",
			"  --dsw-radius-xs: 4px;",
			"  --dsw-radius-sm: 6px;",
			"  --dsw-radius-md: 8px;",
			"  --dsw-radius-lg: 12px;",
			"  --dsw-radius-xl: 16px;",
			"  --dsw-radius-panel: 16px;",
			"}",
			"html body {",
			"  --dsw-font-markdown-code-block-line-height: 1.6;",
			"  --dsw-font-markdown-code-block: var(--dsh-code-font-size, 11px) / var(--dsw-font-markdown-code-block-line-height) var(--ds-font-family-code);",
			"}",
			"/* Markdown headings carry the display serif plus the two rules that keep it",
			"   editorial: weight 400 (the display face never bolds) and negative tracking",
			"   that tightens as the size grows. data-chat-flow is the stable chat-column",
			"   hook, so this holds across builds without naming any hashed class. */",
			"[data-chat-flow] h1,",
			"[data-chat-flow] h2,",
			"[data-chat-flow] h3,",
			"[data-chat-flow] h4 {",
			"  font-family: " + DISPLAY_FAMILY + ";",
			"  font-weight: 400;",
			"  letter-spacing: -0.3px;",
			"}",
			"[data-chat-flow] h1 { letter-spacing: -1px; }",
			"[data-chat-flow] h2 { letter-spacing: -0.5px; }",
			"",
			...chatThemeCss("body:not([data-ds-dark-theme])", L, L.green),
			...chatThemeCss("body[data-ds-dark-theme]", D, D.added)
		].join("\n");
		/**
		* Stack the palette over whatever theme the user picked.
		* @param theme - the ui-theme service surface.
		* @returns a disposer removing exactly this token layer.
		*/
		function applyThemeTokens(theme) {
			return theme.overrideTokens(THEME_SOURCE, THEME_TOKENS);
		}
		/**
		* Inject the stylesheet half (fonts, radii, heading faces and syntax/chat colors).
		* @returns a disposer that removes the style tag.
		*/
		function applyThemeStyle() {
			if (document.querySelector("style[data-plugin-css=" + JSON.stringify(STYLE_ID$6) + "]") !== null) return () => {};
			const style = document.createElement("style");
			style.dataset.plugin = PLUGIN_ID$6;
			style.dataset.pluginCss = STYLE_ID$6;
			style.textContent = THEME_CSS;
			document.head.append(style);
			return () => {
				style.remove();
			};
		}
		// src/client/sidebar-panels.ts
		/**
		* Two-column sidebar panel grid. The sidebar's global panel list (the
		* `sidebar.panellist` rows: 插件 / Superagent / 自动化任务 / 我的工作台 / 更多 …)
		* ships as a single vertical column of full-width 36px rows, which eats the
		* height the workspace/session list needs. This layer turns that one list into
		* a two-column grid of half-width rows, so five panels cost three rows instead
		* of five and every pixel below goes back to `sidebar.workspaces`.
		*
		* Why CSS only: the rows are ordinary `<button>`s rendered by ui-sidebar's own
		* `SidebarRoot`, and the list is a single `<nav>`. Re-laying it out needs no
		* data, no slot and no command — a stylesheet over the stable class fragments
		* (`_panelList`, `_panelRow`, `_panelTitle`) is the whole change, so React
		* re-renders cannot undo it.
		*
		* Scope: the collapsed rail keeps its single icon column. ui-sidebar adds its
		* `…_collapsed` local class to the root element exactly while the rail is
		* shown, and the rail's rows are fixed 36x36 icon buttons — so every rule here
		* is scoped to the panel list minus that rail, which can only be true in the
		* expanded column.
		*
		* Pure presentation: no data, no slots, no commands, nothing model-visible.
		*/
		/** The plugin's own element namespace, matching the other surfaces. */
		const PLUGIN_ID$5 = "dsh-ui-interaction";
		/** id stamped onto the injected <style> so the loader can find plugin-owned css. */
		const STYLE_ID$5 = PLUGIN_ID$5 + "/sidebar-panels";
		/**
		* Selector prefix shared by every rule: the panel list, minus the rail.
		*
		* The class is matched by its stable local **fragment** with `*=`, never with
		* `$=`: React appends its state classes after the local one
		* (`…_panelRow …_panelActive`, `…_panelTitle …_wide`), so a suffix match drops
		* precisely the rows that changed state. That bug is why the active row used
		* to fall back to ui-sidebar's own 36px metrics and made the whole grid jump a
		* few pixels on every click — the row that was selected was the one row this
		* stylesheet no longer reached.
		*/
		const LIST = "[class*=\"_panelList\"]:not([class*=\"_collapsed\"] *)";
		/**
		* The grid. Two equal columns, a 2px row gap to keep the pair rhythm of the
		* original stack, and a slightly wider column gap so the two cells read as
		* separate targets. Children are wrapped by the primitives' Tooltip, so each
		* direct child becomes a stretching flex box and the row button fills it.
		*/
		const SIDEBAR_PANEL_CSS = [
			LIST + " {",
			"  display: grid;",
			"  grid-template-columns: repeat(auto-fit, minmax(104px, 1fr));",
			"  grid-auto-rows: 32px;",
			"  gap: 2px 4px;",
			"}",
			LIST + " > * {",
			"  display: flex;",
			"  min-width: 0;",
			"}",
			LIST + " [class*=\"_panelRow\"] {",
			"  box-sizing: border-box;",
			"  flex: 1 1 auto;",
			"  width: 100%;",
			"  min-width: 0;",
			"  height: 32px;",
			"  min-height: 32px;",
			"  margin: 0;",
			"  padding: 0 8px;",
			"  gap: 6px;",
			"  line-height: 20px;",
			"}",
			LIST + " [class*=\"_panelTitle\"] {",
			"  font-size: 13px;",
			"  line-height: 20px;",
			"}",
			LIST + " > *:last-child:nth-child(odd) {",
			"  grid-column: 1 / -1;",
			"}",
			""
		].join("\n");
		/**
		* Mount the two-column panel grid.
		* @returns a disposer that removes the style tag.
		*/
		function applySidebarPanelGrid() {
			if (document.querySelector("style[data-plugin-css=" + JSON.stringify(STYLE_ID$5) + "]") !== null) return () => {};
			const style = document.createElement("style");
			style.dataset.plugin = PLUGIN_ID$5;
			style.dataset.pluginCss = STYLE_ID$5;
			style.textContent = SIDEBAR_PANEL_CSS;
			document.head.append(style);
			return () => {
				style.remove();
			};
		}
		// src/client/sidebar-cta.ts
		/**
		* Sidebar "New Session" primary CTA. The sidebar's New Session button ships as a
		* neutral surface button — canvas fill (`--dsw-alias-button-elevated-fill`), a
		* one-pixel hairline, ink label — which reads as one more row next to the panel
		* list rather than as the column's primary action. This layer paints it with the
		* composer's send button palette instead: the coral `button-info-fill` as the
		* fill, `label-on-color` for the label, and `button-info-hover` on hover. Both
		* surfaces therefore get their colors from the same theme tokens.
		*
		* Scope: the expanded column only. In the collapsed rail the same button is a
		* 36x36 borderless icon button (`…_collapsed` on the sidebar root), where a
		* coral block would be a heavy dot; the rail keeps its own treatment.
		*
		* Pure presentation: no data, no slots, no commands, nothing model-visible.
		*/
		/** The plugin's own element namespace, matching the other surfaces. */
		const PLUGIN_ID$4 = "dsh-ui-interaction";
		/** id stamped onto the injected <style> so the loader can find plugin-owned css. */
		const STYLE_ID$4 = PLUGIN_ID$4 + "/sidebar-cta";
		/**
		* The button, matched by its stable `_newSession` class suffix (the hashed
		* module prefix changes per build), minus the collapsed rail. The
		* `body`-anchored selector plus the `:not()` keep specificity above
		* ui-sidebar's own platform and rail rules without resorting to `!important`.
		*/
		const BUTTON = "body [class$=\"_newSession\"]:not([class*=\"_collapsed\"] *)";
		const SIDEBAR_CTA_CSS = [
			BUTTON + " {",
			"  background: var(--dsw-alias-button-info-fill);",
			"  border-color: transparent;",
			"  color: var(--dsw-alias-label-on-color, #fff);",
			"}",
			BUTTON + ":hover {",
			"  background: var(--dsw-alias-button-info-hover);",
			"}",
			BUTTON + " [class$=\"_newSessionShortcut\"] {",
			"  color: inherit;",
			"}",
			""
		].join("\n");
		/**
		* Mount the New Session CTA restyle.
		* @returns a disposer that removes the style tag.
		*/
		function applySidebarCta() {
			if (document.querySelector("style[data-plugin-css=" + JSON.stringify(STYLE_ID$4) + "]") !== null) return () => {};
			const style = document.createElement("style");
			style.dataset.plugin = PLUGIN_ID$4;
			style.dataset.pluginCss = STYLE_ID$4;
			style.textContent = SIDEBAR_CTA_CSS;
			document.head.append(style);
			return () => {
				style.remove();
			};
		}
		// src/client/composer-frame.ts
		/**
		* Composer frame: give the message input a visible highlight edge.
		*
		* The composer card carries no CSS border at all — its edge is the shared
		* elevation hairline (`--dsw-elevation-soft` draws `0 0 0 .5px` in
		* `--dsw-alias-border-l2`). That soft hairline can be hard to distinguish from
		* the card fill (`--dsw-specific-input-major`).
		*
		* This layer adds a brand-colored ring around the card and deepens it while the card has
		* focus. An `outline` is used on purpose: it paints over the existing hairline
		* and follows the card's border radius, but takes no space in layout, so the
		* composer cannot change size when the ring appears. The ring colour is mixed
		* with the card fill rather than a fixed hex, so it stays in palette in the
		* light and the dark theme alike.
		*
		* Pure presentation: no data, no slots, no commands, nothing model-visible.
		*/
		/** The plugin's own element namespace, matching the other surfaces. */
		const PLUGIN_ID$3 = "dsh-ui-interaction";
		/** id stamped onto the injected <style> so the loader can find plugin-owned css. */
		const STYLE_ID$3 = PLUGIN_ID$3 + "/composer-frame";
		/**
		* The composer card. ui-conversation stamps the stable `data-composer-card`
		* attribute on the element, so no hashed class name is involved.
		*/
		const CARD = "[data-composer-card]";
		const COMPOSER_FRAME_CSS = [
			CARD + " {",
			"  outline: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 65%, var(--dsw-specific-input-major));",
			"  outline-offset: -1px;",
			"  transition: outline-color .15s var(--ds-ease-in-out, ease-in-out);",
			"}",
			CARD + ":focus-within {",
			"  outline-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 90%, var(--dsw-specific-input-major));",
			"}",
			""
		].join("\n");
		/**
		* Mount the composer frame ring.
		* @returns a disposer that removes the style tag.
		*/
		function applyComposerFrame() {
			if (document.querySelector("style[data-plugin-css=" + JSON.stringify(STYLE_ID$3) + "]") !== null) return () => {};
			const style = document.createElement("style");
			style.dataset.plugin = PLUGIN_ID$3;
			style.dataset.pluginCss = STYLE_ID$3;
			style.textContent = COMPOSER_FRAME_CSS;
			document.head.append(style);
			return () => {
				style.remove();
			};
		}
		// src/client/branding.ts
		/**
		* Branding retouch for the neon-chrome profile: drop the DeepSeek whale/fish
		* logo marks while KEEPING the brand text.
		*
		* dsh 0.1.7 split branding into independent slots (`sidebar.brand.mark` /
		* `sidebar.brand.name`) and gave `BrandWordmark` an `includeMark` switch, so
		* the mark and the name are now separable. The shipped official brand package
		* (`@deepseek-ai/dsh-client-ui-brand-official`) fills the sidebar with
		* `FishLogo` for the mark slot and a mark-less wordmark for the name slot.
		* That means hiding the fish mark alone is now exactly "no logo, brand text
		* unchanged" — the whole-wordmark hide the 0.1.5 build needed is obsolete and
		* would have taken the brand text with it.
		*
		* Pure CSS so it survives React reconciliation — the svg is hidden, not
		* deleted, because deleting it lets React re-create it.
		*
		* Targets ride one stable DOM signature, never a hashed class prefix: the
		* `FishLogo` svg's `viewBox`, which is rendered from `FISH_LOGO_VIEWBOX`
		* (`{ width: 23.16, height: 17.04 }`) as a template literal and therefore
		* still lands in the DOM as the literal attribute `0 0 23.16 17.04`. That one
		* rule covers every fish mark: the sidebar brand mark slot (collapsed rail and
		* expanded header) and the conversation hero's animated fish.
		*
		* No data, no slots, nothing model-visible.
		*/
		/** The plugin's own element namespace, matching the other surfaces. */
		const PLUGIN_ID$2 = "dsh-ui-interaction";
		/** id stamped onto the injected <style> so the loader can find plugin-owned css. */
		const STYLE_ID$2 = `${PLUGIN_ID$2}/branding`;
		/**
		* Global stylesheet for the branding retouch: hide the whale/fish logo svg by
		* its stable viewBox. The brand text is deliberately left alone.
		*/
		const GLOBAL_CSS$1 = `
svg[viewBox="0 0 23.16 17.04"] {
  display: none;
}
`;
		/**
		* Mount the branding retouch by injecting its stylesheet.
		* @returns a disposer that removes the stylesheet.
		*/
		function applyDshBranding() {
			const style = document.createElement("style");
			style.dataset.plugin = PLUGIN_ID$2;
			style.dataset.pluginCss = STYLE_ID$2;
			style.textContent = GLOBAL_CSS$1;
			document.head.append(style);
			return () => {
				style.remove();
			};
		}
		// src/client/hide-brand.ts
		/**
		* Hide a brand block that belongs to ANOTHER plugin.
		*
		* ds-bot renders its own sidebar top bar and paints "DS Bot" into it as
		* `<span class="bt-brand">` (its `bt-*` class namespace is plain, not hashed,
		* so the class itself is the stable hook). This bundle hides that one element —
		* the class token `bt-brand` exactly, so sibling tokens such as
		* `bt-brand-whale` are left alone.
		*
		* Precedence is deliberately the highest this bundle uses: the owner ships
		* `.bt-brand{display:inline-flex}` and `.bt-side-top .bt-brand{…}`, and a
		* later-loaded plugin could add more, so the rule carries `!important` AND a
		* padded selector (`:root` repeated three times plus `body`, specificity
		* (0,4,1)). Specificity alone would not be safe — an owner rule with
		* `!important` at lower specificity still loses to ours, which is the point.
		* The one thing it cannot beat is an INLINE `style="display:…!important"`,
		* which no stylesheet can override; the owner does not set inline display.
		*
		* Pure CSS, like the other presentation layers: the element is hidden, never
		* removed, so React reconciliation cannot re-create it and no owner state is
		* touched. No data, no slots, nothing model-visible.
		*/
		/** The plugin's own element namespace, matching the other surfaces. */
		const PLUGIN_ID$1 = "dsh-ui-interaction";
		/** id stamped onto the injected <style> so the loader can find plugin-owned css. */
		const STYLE_ID$1 = `${PLUGIN_ID$1}/hide-foreign-brand`;
		/**
		* Global stylesheet: hide the foreign brand block at the highest precedence
		* this bundle uses. `:root` is repeated to pad specificity deliberately.
		*/
		const GLOBAL_CSS = `
:root:root:root body .bt-brand {
  display: none !important;
}
`;
		/**
		* Mount the foreign-brand hide by injecting its stylesheet.
		* @returns a disposer that removes the stylesheet.
		*/
		function applyForeignBrandHiding() {
			const style = document.createElement("style");
			style.dataset.plugin = PLUGIN_ID$1;
			style.dataset.pluginCss = STYLE_ID$1;
			style.textContent = GLOBAL_CSS;
			document.head.append(style);
			return () => {
				style.remove();
			};
		}
		// src/client/motion.ts
		/**
		* Motion layer: the missing base transition for the whole interface.
		*
		* The platform ships a motion scale in `ui-theme` — `--ds-transition-duration-fast`
		* (0.1s), `--ds-transition-duration` (0.2s), `--ds-transition-duration-slow`
		* (0.3s) and `--ds-ease-in-out` — but almost nothing consumes it: of the ~743
		* rules in the product that change a colour on `:hover` / `:focus-visible` /
		* `[aria-expanded]`, only 11.7% declare a transition, and the primitives layer
		* (`Button`, `Input`, `Menu`, `Pill`, `Tag`, `Tooltip`, `Checkbox`) declares none
		* at all. Hover and focus therefore swap colour in a single frame, which reads as
		* stiff.
		*
		* This layer adds that base as one stylesheet: colour-ish properties only, never
		* geometry. Height, width, margin and `transform` are deliberately absent, so no
		* rule here can re-flow a layout or fight a component that animates its own box
		* (the sidebar rail, the switch thumb, the menu surfaces all keep their own
		* motion). Every selector sits inside `:where()`, which drops its specificity to
		* zero: any component that already declares a transition — or switches
		* transitions off while the user drags the sidebar — still wins, so this layer
		* only ever adds motion where there was none.
		*
		* The base is deliberately universal (`html`, `body` and every descendant)
		* rather than a list of class fragments. The product's CSS-module names are
		* hashed per build and camel-cased (`_sessionRow`, `_panelRow`, `_cardMain`), so a
		* fragment list silently misses whole families — `[class*="_row"]` never matches
		* `_sessionRow` — and the escape hatch would be to enumerate hundreds of names
		* that rot on the next release. Since only colour properties are transitioned,
		* applying them everywhere is safe: an element that does not repaint pays
		* nothing, and an element that animates opacity or background through a
		* keyframe or its own transition still wins on specificity.
		*
		* The one place the base is deliberately muted is a theme swap: switching
		* light/dark rewrites every token on `body`, so a colour transition on every
		* element would turn the switch into a full-page cross-fade. That is not the
		* intent of this layer (it is there for hover/focus, not for a scheme change),
		* so the guard below turns transitions off for exactly the frames in which the
		* new palette is committed: ui-theme emits `theme/change`, the attribute goes
		* on before the browser recalculates style, and it comes off two frames later,
		* once the new colours are already painted.
		*
		* Pure presentation: no data, no slots, no commands, nothing model-visible.
		*/
		/** The plugin's own element namespace, matching the other surfaces. */
		const PLUGIN_ID = "dsh-ui-interaction";
		/** id stamped onto the injected <style> so the loader can find plugin-owned css. */
		const STYLE_ID = PLUGIN_ID + "/motion";
		/**
		* The shared timing. Hover/focus colour work rides ui-theme's fast step with
		* `ease-out` (leaves the cursor's frame immediately, settles); elevation rides
		* the standard step on the platform's own in-out curve.
		*/
		const BASE_TRANSITION = [
			"    transition:",
			"      background-color var(--ds-transition-duration-fast, 100ms) ease-out,",
			"      color var(--ds-transition-duration-fast, 100ms) ease-out,",
			"      border-color var(--ds-transition-duration-fast, 100ms) ease-out,",
			"      outline-color var(--ds-transition-duration-fast, 100ms) ease-out,",
			"      box-shadow var(--ds-transition-duration, 200ms) var(--ds-ease-in-out, cubic-bezier(.4, 0, .2, 1)),",
			"      opacity var(--ds-transition-duration-fast, 100ms) ease-out;"
		].join("\n");
		/**
		* Attribute stamped on `html` while a new palette is being committed. It has
		* to out-specify the base rule, which is why this one selector is not wrapped
		* in `:where()`: 0,1,1 beats the base's 0,0,0, and it also beats a component's
		* own class-level transition so a theme swap cannot start one anywhere.
		*/
		const SETTLE_ATTR = "data-dshui-motion-off";
		const MOTION_CSS = [
			"@media (prefers-reduced-motion: no-preference) {",
			"  /* Base: colour, elevation and opacity fade; geometry untouched. */",
			"  :where(html, body, body *) {",
			BASE_TRANSITION,
			"  }",
			"",
			"  /* The New Session shortcut chip: fade in instead of pop. */",
			"  :where([class*=\"_newSessionShortcut\"]) {",
			"    transition: opacity var(--ds-transition-duration-fast, 100ms) ease-out;",
			"  }",
			"}",
			"",
			"/* A palette swap is a re-colour, not an interaction: hold every transition",
			"   off for the frames in which the new tokens are committed. */",
			"html[" + SETTLE_ATTR + "],",
			"html[" + SETTLE_ATTR + "] * {",
			"  transition: none;",
			"}",
			""
		].join("\n");
		/**
		* Mount the motion layer, and hold transitions off across palette swaps.
		* @param host - the client context; only its `on` is used (for `theme/change`).
		* @returns a disposer that removes the style tag and the theme listener.
		*/
		function applyMotion(host) {
			if (document.querySelector("style[data-plugin-css=" + JSON.stringify(STYLE_ID) + "]") !== null) return () => {};
			const style = document.createElement("style");
			style.dataset.plugin = PLUGIN_ID;
			style.dataset.pluginCss = STYLE_ID;
			style.textContent = MOTION_CSS;
			document.head.append(style);
			const root = document.documentElement;
			let frame = 0;
			const bind = host;
			const listener = () => {
				root.setAttribute(SETTLE_ATTR, "");
				if (frame !== 0) return;
				frame = requestAnimationFrame(() => {
					frame = requestAnimationFrame(() => {
						frame = 0;
						root.removeAttribute(SETTLE_ATTR);
					});
				});
			};
			const stop = typeof bind?.on === "function" ? bind.on("theme/change", listener) : void 0;
			return () => {
				style.remove();
				if (frame !== 0) cancelAnimationFrame(frame);
				root.removeAttribute(SETTLE_ATTR);
				if (typeof stop === "function") stop();
			};
		}
		// src/client/switches.ts
		/** Profile entry id, which is also this plugin's settings namespace. */
		const SWITCHES_NAMESPACE = "dsh-ui-interaction";
		/** Values before the Host answers — and forever on a Host that serves no section. */
		const DEFAULT_SWITCHES = Object.freeze({
			interaction: true,
			appearance: true
		});
		/** Switch fields in display order. */
		const SWITCH_FIELDS = ["interaction", "appearance"];
		/**
		* One shared switch state: the card renders it, every feature gate follows it.
		* The form is attached later (the settings service arrives asynchronously, and
		* may never arrive), which is why the model owns the snapshot instead of
		* projecting on demand.
		*/
		var FeatureSwitchModel = class {
			constructor() {
				_defineProperty(this, "listeners", /* @__PURE__ */ new Set());
				_defineProperty(this, "snapshot", {
					...DEFAULT_SWITCHES,
					writable: false,
					pending: void 0
				});
				_defineProperty(this, "form", void 0);
				_defineProperty(this, "off", void 0);
				_defineProperty(this, "pending", void 0);
				_defineProperty(
					this,
					/** @returns the current state (stable reference until the next change). */
					"getSnapshot",
					() => this.snapshot
				);
				_defineProperty(
					this,
					/**
					* Observe state changes.
					* @param listener - invoked after each change.
					* @returns the disposer removing this listener.
					*/
					"subscribe",
					(listener) => {
						this.listeners.add(listener);
						return () => {
							this.listeners.delete(listener);
						};
					}
				);
			}
			/**
			* Attach the Host-backed form once the settings service is available.
			* @param form - the shared form of this plugin's entry.
			*/
			bind(form) {
				this.off?.();
				this.form = form;
				this.off = form.subscribe(() => {
					this.publish();
				});
				this.publish();
			}
			/** Detach the form; the switches fall back to their defaults. */
			unbind() {
				this.off?.();
				this.off = void 0;
				this.form = void 0;
				this.publish();
			}
			/**
			* Whether one feature group is on.
			* @param field - the switch this group follows.
			* @returns the switch value now in force.
			*/
			enabled(field) {
				return this.snapshot[field];
			}
			/**
			* Flip one switch. Ignored while another write is in flight or when the Host
			* document is read-only, so two writes cannot race over one revision fence.
			* @param field - the switch to write.
			* @param next - the value the user picked.
			*/
			set(field, next) {
				const form = this.form;
				if (form === void 0 || this.pending !== void 0 || !this.snapshot.writable) return;
				this.pending = field;
				this.publish();
				form.set(field, next).catch(() => false).finally(() => {
					this.pending = void 0;
					this.publish();
				});
			}
			/** Release the form subscription and every listener. */
			dispose() {
				this.off?.();
				this.off = void 0;
				this.form = void 0;
				this.listeners.clear();
			}
			/** @returns the state projected from the attached form (or the defaults). */
			project() {
				const section = this.form?.getSnapshot();
				return {
					interaction: section?.value?.interaction ?? DEFAULT_SWITCHES.interaction,
					appearance: section?.value?.appearance ?? DEFAULT_SWITCHES.appearance,
					writable: section?.writable ?? false,
					pending: this.pending
				};
			}
			/** Publish the projected state, keeping the reference stable when nothing moved. */
			publish() {
				const next = this.project();
				const current = this.snapshot;
				if (next.interaction === current.interaction && next.appearance === current.appearance && next.writable === current.writable && next.pending === current.pending) return;
				this.snapshot = next;
				for (const listener of [...this.listeners]) listener();
			}
		};
		/**
		* Run one feature group while its switch is on: mounted on the flip to on,
		* torn down on the flip to off, and always disposed with the plugin.
		* @param ctx - the client root context the mount lives under.
		* @param model - the shared switch state.
		* @param field - the switch this group follows.
		* @param mount - builds the group now and returns its teardown.
		* @param label - effect label shown in fiber diagnostics.
		*/
		function gateSwitch(ctx, model, field, mount, label) {
			ctx.effect(() => {
				let off;
				const sync = () => {
					const on = model.enabled(field);
					if (on === (off !== void 0)) return;
					if (!on) {
						const stop = off;
						off = void 0;
						stop?.();
						return;
					}
					off = mount();
				};
				const unsubscribe = model.subscribe(sync);
				sync();
				return () => {
					unsubscribe();
					off?.();
					off = void 0;
				};
			}, label);
		}
		// \0dsh-css:E:\orca\workspaces\dsh-ui-interaction\新功能\src\client\FeatureSwitches.module.css.mjs
		const css = "._30a4xW_card{flex-direction:column;gap:12px;display:flex}._30a4xW_head{flex-direction:column;gap:4px;display:flex}._30a4xW_title{color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px}._30a4xW_hint{color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}._30a4xW_rows{flex-direction:column;display:flex}._30a4xW_row{border-top:.5px solid var(--dsw-alias-border-l2);justify-content:space-between;align-items:center;gap:24px;padding:12px 0;display:flex}._30a4xW_rowCopy{flex-direction:column;gap:2px;min-width:0;display:flex}._30a4xW_rowLabel{color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px}._30a4xW_rowHint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}";
		const tagId = "dsh-ui-interaction/FeatureSwitches.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-ui-interaction";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var FeatureSwitches_module_css_default = {
			"head": "_30a4xW_head",
			"hint": "_30a4xW_hint",
			"rowLabel": "_30a4xW_rowLabel",
			"title": "_30a4xW_title",
			"row": "_30a4xW_row",
			"card": "_30a4xW_card",
			"rows": "_30a4xW_rows",
			"rowHint": "_30a4xW_rowHint",
			"rowCopy": "_30a4xW_rowCopy"
		};
		// src/client/FeatureSwitches.tsx
		/**
		* The bundle's configuration card: two feature switches, rendered in the
		* Plugins page on this bundle's own page (`plugins.bundle.config`, keyed by
		* package name).
		*
		* The card is a view over {@link FeatureSwitchModel}: every switch reflects the
		* section the Host accepted, so a refused write snaps back on its own, and each
		* row is disabled while a write is in flight or when the Host document is
		* read-only.
		*/
		/**
		* Render one switch row.
		* @param props - the field, the switch state, the copy, and the write.
		* @returns the labelled row.
		*/
		function SwitchRow({ field, state, pending, writable, t, onToggle }) {
			const label = t(`${field}.label`);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: FeatureSwitches_module_css_default.row,
				"data-dsh-ui-interaction-switch": field,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: FeatureSwitches_module_css_default.rowCopy,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: FeatureSwitches_module_css_default.rowLabel,
						children: label
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: FeatureSwitches_module_css_default.rowHint,
						children: t(`${field}.hint`)
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
					checked: state,
					disabled: !writable || pending !== void 0,
					label,
					onChange: onToggle
				})]
			});
		}
		/**
		* Render the two feature switches.
		* @param props - the runtime share, the copy namespace, and the switch face.
		* @returns the configuration card.
		*/
		function FeatureSwitches({ t, switches }) {
			const state = (0, react.useSyncExternalStore)(switches.subscribe, switches.getSnapshot);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: FeatureSwitches_module_css_default.card,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: FeatureSwitches_module_css_default.head,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: FeatureSwitches_module_css_default.title,
						children: t("title")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: FeatureSwitches_module_css_default.hint,
						children: t("description")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: FeatureSwitches_module_css_default.rows,
					children: SWITCH_FIELDS.map((field) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SwitchRow, {
						field,
						state: state[field],
						pending: state.pending,
						writable: state.writable,
						t,
						onToggle: (next) => {
							switches.set(field, next);
						}
					}, field))
				})]
			});
		}
		// src/client/index.ts
		/** Flatten the directory into popup rows; failure rows are listed for visibility but never selectable. */
		function optionsOf(directory, t) {
			const rows = [];
			for (const group of directory.groups) for (const model of group.models) {
				const description = descriptionOf(group.id, model, t);
				rows.push({
					id: rowId(group.id, model.id),
					label: model.name,
					detail: description !== void 0 ? `${group.name} · ${description}` : group.name,
					...directory.current !== null && directory.current.provider === group.id && directory.current.model === model.id ? { active: true } : {}
				});
			}
			for (const failure of directory.failures) rows.push({
				id: `failure/${failure.id}`,
				label: failure.name,
				detail: t("option.loadError", { message: failure.message })
			});
			return rows;
		}
		/**
		* Resolve a picked row back to its model selection by matching against the loaded
		* groups (the same data the rows were built from — ids stay opaque).
		* @param state - the session's directory snapshot.
		* @param id - the picked row id.
		* @returns the row's model selection, or undefined for failure rows / stale ids.
		*/
		function selectionOf(state, id) {
			for (const group of state.groups) for (const model of group.models) {
				if (rowId(group.id, model.id) !== id) continue;
				const reasoningEffort = state.current?.provider === group.id && state.current.model === model.id ? state.current?.reasoningEffort ?? model.reasoning?.defaultEffort : model.reasoning?.defaultEffort;
				return {
					provider: group.id,
					model: model.id,
					...reasoningEffort === void 0 ? {} : { reasoningEffort }
				};
			}
		}
		/** Dictionary namespace owned by this plugin. */
		const NS = "model";
		/** Required services: the contribution registry, the seat's slot registry, locale, and the service's own faces. */
		const inject = [
			"commandUi",
			"locale",
			"sessions",
			"slots",
			"remote",
			"remote.session"
		];
		/**
		* Client plugin body: mount ModelDirectoryResolver, register the `model`
		* dictionaries, then register the /model popup contribution and the composer
		* model seat over the service.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-ui-interaction: dictionaries");
			ctx.effect(() => ctx.locale.register(SWITCHES_LOCALE_NS, {
				zh: switchesZh,
				en: switchesEn
			}), "dsh-ui-interaction: switch dictionaries");
			const t = ctx.locale.bind(NS);
			const switches = new FeatureSwitchModel();
			ctx.effect(() => () => {
				switches.dispose();
			}, "dsh-ui-interaction: switch state");
			ctx.inject(["configForms"], (scope) => {
				const forms = scope.get("configForms");
				if (forms === void 0) return;
				switches.bind(forms.get(SWITCHES_NAMESPACE));
				scope.effect(() => () => {
					switches.unbind();
				}, "dsh-ui-interaction: switch source");
			});
			ctx.effect(() => ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
				name: "plugins.bundle.config",
				key: "dsh-ui-interaction",
				locale: SWITCHES_LOCALE_NS,
				inject: () => ({ switches })
			}, FeatureSwitches)), "dsh-ui-interaction: switch card");
			gateSwitch(ctx, switches, "interaction", () => {
				const stops = [];
				stops.push(ctx.effect(() => applySidebarPanelGrid(), "dsh-ui-interaction: sidebar panel grid"));
				stops.push(ctx.effect(() => applySidebarCta(), "dsh-ui-interaction: sidebar new-session cta"));
				stops.push(ctx.effect(() => applyMotion(ctx), "dsh-ui-interaction: motion layer"));
				stops.push(ctx.effect(() => applyDshBranding(), "dsh-ui-interaction: brand retouch"));
				stops.push(ctx.effect(() => applyForeignBrandHiding(), "dsh-ui-interaction: foreign brand hiding"));
				const resolver = ctx.plugin(ModelDirectoryResolver, { blockReason: () => t("blocked.composer") });
				stops.push(() => {
					resolver.dispose();
				});
				const command = ctx.inject(["commandUi", "modelDirectories"], (scope) => {
					const commandUi = scope.get("commandUi");
					const models = scope.modelDirectories;
					const sessions = scope.sessions;
					scope.effect(() => commandUi.register({
						name: "model",
						description: () => t("command.description"),
						available: (session) => sessions.subagentAddress(session.sessionId) === void 0,
						ui: {
							kind: "popupSelect",
							options: async (session) => {
								if (sessions.subagentAddress(session.sessionId) !== void 0) throw new Error("model selection is unavailable for addressed subagent sessions");
								return optionsOf(await models.directoryFor(session.sessionId).load(), t);
							},
							onSelect: async (option, session) => {
								if (sessions.subagentAddress(session.sessionId) !== void 0) throw new Error("model selection is unavailable for addressed subagent sessions");
								const directory = models.directoryFor(session.sessionId);
								const selection = selectionOf(directory.store.getSnapshot(), option.id);
								if (selection === void 0) throw new Error("this provider's catalog failed to load — pick a model from a loaded group");
								await directory.select(selection);
							}
						}
					}), "dsh-ui-interaction: /model contribution");
				});
				stops.push(() => {
					command.dispose();
				});
				const seat = ctx.inject(["slots", "modelDirectories"], (scope) => {
					const models = scope.modelDirectories;
					const sessions = scope.sessions;
					scope.slots.inject("conversation.input.model", () => scope.slots.register({
						name: "conversation.input.model",
						locale: NS,
						children: { "conversation.input.model.options": {
							kind: "list",
							scope: "session"
						} },
						inject: (sessionId) => {
							const directory = models.directoryFor(sessionId);
							const available = sessions.subagentAddress(sessionId) === void 0;
							return {
								available,
								directory: directory.store,
								load: () => {
									if (available) directory.load().catch(() => {});
								},
								select: (selection) => available ? directory.select(selection).then(() => true, () => false) : Promise.resolve(false)
							};
						}
					}, ModelSelect));
				});
				stops.push(() => {
					seat.dispose();
				});
				return () => {
					for (const stop of stops.reverse()) stop();
				};
			}, "dsh-ui-interaction: interaction group");
			gateSwitch(ctx, switches, "appearance", () => {
				const stops = [];
				stops.push(ctx.effect(() => applyThemeStyle(), "dsh-ui-interaction: theme stylesheet"));
				const tokens = ctx.inject(["theme"], (scope) => {
					const theme = scope.get("theme");
					if (theme === void 0) return;
					scope.effect(() => applyThemeTokens(theme), "dsh-ui-interaction: theme tokens");
				});
				stops.push(() => {
					tokens.dispose();
				});
				stops.push(ctx.effect(() => applyComposerFrame(), "dsh-ui-interaction: composer frame"));
				return () => {
					for (const stop of stops.reverse()) stop();
				};
			}, "dsh-ui-interaction: appearance group");
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map