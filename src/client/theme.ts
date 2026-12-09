/**
 * Appearance theme: the reference light and dark palettes folded into the
 * ui-theme token layer without touching host components or switching the
 * user's chosen scheme.
 *
 * Seam: the ui-theme plugin owns the `--dsw-*` token sheets and the color
 * authority; third parties stack alias overrides through `ctx.theme`
 * (`overrideTokens(source, { light, dark })`). The platform presenter writes
 * the composed snapshot onto the body as inline custom properties, which is
 * why every literal here is a plain color/value string and why the layer
 * composes under both color schemes at once instead of replacing the user's
 * light/dark preference.
 *
 * Two halves:
 * - `applyThemeTokens` — the color layer through `ctx.theme.overrideTokens`.
 *   Values are per-scheme pairs, so one registration covers light and dark.
 * - `applyThemeStyle` — default fonts, radii, Markdown headings and the
 *   chat and Shiki colors that have no matching DSH alias.
 *
 * Pure presentation: no data, no slots, no commands, nothing model-visible.
 */

/** One alias token's value in each color scheme. */
export interface ThemeTokenPair {
  light: string
  dark: string
}

/** The slice of the ui-theme service surface this module drives. */
export interface ThemeTokenHost {
  /** Stack a token layer over the active theme; returns a disposer for exactly that layer. */
  overrideTokens(source: string, tokens: Record<string, ThemeTokenPair>): () => void
}

/** Style-tag namespace shared with the plugin's other chrome modules. */
const PLUGIN_ID = 'dsh-ui-interaction'

/** Layer identity handed to the theme service — one override layer per source. */
const THEME_SOURCE = PLUGIN_ID

/** id stamped onto the injected <style> so the loader can find plugin-owned css. */
const STYLE_ID = PLUGIN_ID + '/theme'

/** Light palette from the reference JSON, including distinct preview and code-block surfaces. */
const L = {
  canvas: '#F7F6F3',        // background, active tab
  editor: '#FBFAF8',        // editor-surface
  ink: '#2A2925',           // foreground and neutral surface labels
  card: '#FFFFFF',          // card, popover
  primary: '#A3442B',       // primary, sidebar primary and focus ring
  onPrimary: '#FFFFFF',     // primary-foreground
  secondary: '#ECEBE7',    // secondary, muted surfaces
  muted: '#524E48',         // muted-foreground
  accent: '#E7E6E1',        // accent, sidebar hover
  border: '#DCDAD4',        // border, input, sidebar and split divider
  sidebar: '#F0EFEB',       // sidebar, worktree sidebar and inactive tab
  sidebarActive: '#E8E6E0', // worktree-sidebar-active
  badge: '#E6E3DD',         // host-badge
  bubble: '#EDECE8',        // chat-user-message
  bold: '#1C1B18',          // chat-bold-foreground
  chatMuted: '#5E5950',     // chat-muted-foreground
  inlineCode: '#ECEAE5',    // chat-inline-code
  codeBlock: '#F3F2EE',     // chat-code-block
  link: '#91402B',          // text-link, chat-inline-code-foreground and Shiki keywords
  selection: '#E6DDD5',     // chat-selection
  added: '#3D5F2C',
  addedBg: '#EAF1E4',       // diff-added-background and gutter
  removed: '#9E3B32',
  removedBg: '#F8E8E4',     // diff-removed-background and gutter
  green: '#456832',         // Shiki strings and chart-2
  amber: '#805D22',         // Shiki constants/parameters and chart-3
  blue: '#2B557A',          // Shiki functions
} as const

/** Dark palette from the reference JSON, named by role rather than by DSH alias. */
const D = {
  canvas: '#262624',        // background, active tab
  editor: '#1A1A19',        // editor-surface, chat-code-block
  ink: '#E3DFD6',           // foreground and neutral surface labels
  card: '#30302D',          // card, popover
  primary: '#D97757',       // primary, sidebar primary and focus ring
  onPrimary: '#201914',     // primary-foreground
  secondary: '#383833',    // secondary, muted surfaces
  muted: '#B9B3A7',         // muted-foreground
  accent: '#2E2E2B',        // accent, sidebar hover
  border: '#494840',        // border, input, sidebar and split divider
  sidebar: '#20201E',       // sidebar, worktree sidebar and inactive tab
  sidebarActive: '#2D2C28', // worktree-sidebar-active
  badge: '#3D332A',         // host-badge
  bubble: '#33322E',        // chat-user-message
  bold: '#FAF9F5',          // chat-bold-foreground (not the body text color)
  chatMuted: '#9E988D',     // chat-muted-foreground
  inlineCode: '#33312C',    // chat-inline-code
  link: '#EDA184',          // text-link, chat-inline-code-foreground and Shiki keywords
  selection: '#493A30',     // chat-selection
  added: '#A4BF88',
  addedBg: '#293625',       // diff-added-background and gutter
  removed: '#E6A08B',
  removedBg: '#3B2723',     // diff-removed-background and gutter
  amber: '#D6B575',         // git-decoration-modified and Shiki constants/parameters
  blue: '#9FBBD1',          // Shiki functions and git-decoration-renamed
} as const

/** Shorthand for one per-scheme token value. */
function pair(light: string, dark: string): ThemeTokenPair {
  return { light, dark }
}

/**
 * The alias-token layer — one line per surface the palette re-colors. Every
 * name is a live token in the ui-theme sheets; values are literal colors (or
 * color-mix expressions over literals) so no consumer's own variables leak in.
 * Exported as the palette's single source of truth.
 */
export const THEME_TOKENS: Readonly<Record<string, ThemeTokenPair>> = {
  // --- page and raised surfaces -------------------------------------------
  '--dsw-alias-bg-base': pair(L.canvas, D.canvas),
  '--dsw-alias-bg-layer-1': pair(L.editor, D.accent),
  '--dsw-alias-bg-layer-2': pair(L.card, D.card),
  '--dsw-alias-bg-layer-3': pair(L.secondary, D.secondary),
  '--dsw-alias-bg-overlay': pair(L.card, D.card),
  '--dsw-alias-bg-module-platform': pair(L.secondary, D.secondary),
  '--dsw-alias-bg-multi-select': pair(L.accent, D.accent),
  '--dsw-alias-bg-document-preview': pair(L.editor, D.editor),
  '--dsw-alias-bg-skeleton': pair(L.ink + '0a', D.ink + '14'),
  '--dsw-alias-bg-document-selection': pair(
    'color-mix(in srgb, ' + L.primary + ' 28%, transparent)',
    'color-mix(in srgb, ' + D.primary + ' 34%, transparent)',
  ),
  '--dsw-alias-bg-mask-1': pair(L.bold + '3d', D.editor + '80'),
  '--dsw-alias-bg-mask-2': pair(L.bold + '1f', D.editor + '33'),
  '--dsw-alias-bg-mask-3': pair(L.bold + '7a', D.editor + '7a'),
  '--dsw-alias-bg-mask-photo': pair(L.bold + 'e0', D.editor + 'e0'),
  '--dsw-alias-bg-mask-drop': pair(L.canvas + 'b3', D.card + 'b3'),

  // --- hairlines ----------------------------------------------------------
  '--dsw-alias-border-l1': pair(L.border + '99', D.border + '99'),
  '--dsw-alias-border-l2': pair(L.border, D.border),
  '--dsw-alias-border-l2-darkmode-thin': pair(L.border, D.border + '99'),
  '--dsw-alias-border-l3': pair(L.border, D.border),
  '--dsw-alias-border-l4': pair('color-mix(in srgb, ' + L.border + ' 80%, ' + L.muted + ')', 'color-mix(in srgb, ' + D.border + ' 80%, ' + D.muted + ')'),
  '--dsw-alias-border-selected': pair(L.primary, D.primary),
  '--dsw-alias-border-inverted': pair('transparent', D.ink + '0f'),
  '--dsw-alias-border-inverted2': pair('transparent', D.ink + '14'),

  // --- text ladder --------------------------------------------------------
  '--dsw-alias-label-primary': pair(L.ink, D.ink),
  '--dsw-alias-label-primary-dimmed': pair(L.ink, D.ink),
  '--dsw-alias-label-primary-bluish': pair(L.ink, D.ink),
  '--dsw-alias-label-primary-foreground': pair(L.onPrimary, D.onPrimary),
  '--dsw-alias-label-on-color': pair(L.onPrimary, D.onPrimary),
  '--dsw-alias-label-primary-inverted': pair(L.card, D.card),
  '--dsw-alias-label-secondary': pair(L.muted, D.muted),
  '--dsw-alias-label-tertiary': pair(L.chatMuted, D.chatMuted),
  '--dsw-alias-label-caption': pair(L.chatMuted, D.chatMuted),
  '--dsw-alias-label-dimmed': pair(L.border, D.border),
  '--dsw-alias-label-shimmer': pair(
    'color-mix(in srgb, ' + L.ink + ' 30%, transparent)',
    'color-mix(in srgb, ' + D.ink + ' 45%, transparent)',
  ),
  '--dsw-alias-label-deep-diving': pair(L.link, D.link),
  '--dsw-alias-label-deep-diving-shimmer': pair(L.primary + '66', D.primary + '99'),
  '--dsw-alias-label-document-preview': pair(L.muted, D.muted),
  '--dsw-alias-menu-icon': pair(L.ink, D.ink),

  // --- brand and buttons --------------------------------------------------
  '--dsw-alias-brand-primary': pair(L.primary, D.primary),
  '--dsw-alias-brand-primary-invert': pair(L.ink, D.ink),
  '--dsw-alias-brand-text': pair(L.ink, D.ink),
  '--dsw-alias-brand-primary-new-colorprimary-new-color': pair(L.primary, D.link),
  '--dsw-alias-button-primary-fill': pair(L.primary, D.primary),
  '--dsw-alias-button-primary-hover': pair(L.link, D.link),
  '--dsw-alias-button-primary-dimmed': pair(L.secondary, D.secondary),
  '--dsw-alias-button-contrast-fill': pair(L.ink, D.ink),
  '--dsw-alias-button-elevated-fill': pair(L.card, D.card),
  '--dsw-alias-button-floating-fill': pair(L.card, D.card),
  '--dsw-alias-button-floating-hover': pair(L.secondary, D.secondary),
  '--dsw-alias-button-ghost-active-fill': pair(L.accent, D.accent),
  '--dsw-alias-button-ghost-active-hover': pair(L.sidebarActive, D.secondary),
  '--dsw-alias-button-ghost-active-border': pair(L.border, D.border),
  '--dsw-alias-button-info-fill': pair(L.primary, D.primary),
  '--dsw-alias-button-info-hover': pair(L.link, D.link),
  '--dsw-alias-button-tool-bar-fill': pair(L.ink + '80', D.secondary + '99'),
  '--dsw-alias-button-tool-bar-fill-invisible': pair(L.ink + '5c', D.secondary + '5c'),
  '--dsw-alias-button-tool-bar-hover': pair(L.ink + '99', D.secondary + 'b3'),

  // --- interaction washes -------------------------------------------------
  '--dsw-alias-interactive-bg-hover': pair(L.ink + '0c', D.ink + '0c'),
  '--dsw-alias-interactive-bg-active': pair(L.ink + '18', D.ink + '18'),
  '--dsw-alias-interactive-bg-hover-accent': pair(L.primary + '1f', D.primary + '29'),
  '--dsw-alias-interactive-bg-hover-danger': pair(L.removed + '1a', D.removed + '29'),
  '--dsw-alias-interactive-bg-hover-solid': pair(L.accent, D.accent),

  // --- semantic states ----------------------------------------------------
  '--dsw-alias-state-business-primary': pair(L.primary, D.primary),
  '--dsw-alias-state-business-tertiary': pair(L.badge, D.badge),
  '--dsw-alias-state-error-primary': pair(L.removed, D.removed),
  '--dsw-alias-state-error-secondary': pair('color-mix(in srgb, ' + L.removed + ' 72%, ' + L.canvas + ')', 'color-mix(in srgb, ' + D.removed + ' 72%, ' + D.canvas + ')'),
  '--dsw-alias-state-idle-primary': pair('color-mix(in srgb, ' + L.border + ' 55%, ' + L.muted + ')', 'color-mix(in srgb, ' + D.border + ' 70%, ' + D.muted + ')'),
  '--dsw-alias-state-success-primary': pair(L.added, D.added),
  '--dsw-alias-state-success-secondary': pair('color-mix(in srgb, ' + L.added + ' 72%, ' + L.canvas + ')', 'color-mix(in srgb, ' + D.added + ' 72%, ' + D.canvas + ')'),
  '--dsw-alias-state-success-tertiary': pair(L.addedBg, D.addedBg),
  '--dsw-alias-state-warn-label': pair(L.amber, D.amber),
  '--dsw-alias-state-warn-primary': pair(L.amber, D.amber),
  '--dsw-alias-state-warn-secondary': pair('color-mix(in srgb, ' + L.amber + ' 72%, ' + L.canvas + ')', 'color-mix(in srgb, ' + D.amber + ' 72%, ' + D.canvas + ')'),
  '--dsw-alias-state-warn-tertiary': pair(L.badge, D.badge),
  '--dsw-alias-link': pair(L.link, D.link),

  // Only these three chart roles are exposed by DSH (context meter).
  '--dsw-alias-chart-messages': pair(L.primary, D.primary),
  '--dsw-alias-chart-system': pair(L.green, D.added),
  '--dsw-alias-chart-tools': pair(L.amber, D.amber),

  // --- markdown and code --------------------------------------------------
  '--dsw-alias-markdown-code-block': pair(L.codeBlock, D.editor),
  '--dsw-alias-markdown-code-block-banner': pair(L.card, D.card),
  '--dsw-alias-markdown-inline-code': pair(L.inlineCode, D.inlineCode),
  '--dsw-alias-markdown-citation': pair(L.accent, D.accent),
  '--dsw-alias-markdown-tag': pair(L.secondary, D.secondary),
  '--dsw-alias-markdown-placeholder': pair(L.secondary, D.card),
  '--dsw-alias-markdown-code-segment-selected': pair(L.card, D.card),
  '--dsw-alias-markdown-code-segment-unselected': pair(L.codeBlock, D.editor),
  '--dsw-alias-turn-trigger-bg': pair(L.accent, D.accent),
  '--dsw-alias-turn-trigger-bg-hover': pair(L.secondary, D.secondary),
  '--dsw-alias-code-diff-added': pair(L.addedBg, D.addedBg),
  '--dsw-alias-code-diff-deleted': pair(L.removedBg, D.removedBg),
  '--dsw-alias-file-diff-added-bg': pair(L.addedBg, D.addedBg),
  '--dsw-alias-file-diff-added-gutter': pair(L.addedBg, D.addedBg),
  '--dsw-alias-file-diff-added-marker': pair(L.added, D.added),
  '--dsw-alias-file-diff-deleted-bg': pair(L.removedBg, D.removedBg),
  '--dsw-alias-file-diff-deleted-gutter': pair(L.removedBg, D.removedBg),
  '--dsw-alias-file-diff-deleted-marker': pair(L.removed, D.removed),

  // --- feature surfaces (sidebar, bubbles, composer, menus) ---------------
  '--dsw-specific-sidebar-fill': pair(L.sidebar, D.sidebar),
  '--dsw-specific-bubble': pair(L.bubble, D.bubble),
  '--dsw-specific-bubble-highlight': pair(L.selection, D.selection),
  '--dsw-specific-input-major': pair(L.card, D.card),
  '--dsw-specific-login-input': pair(L.card, D.card),
  '--dsw-specific-selector': pair(L.accent, D.accent),
  '--dsw-specific-tip': pair(L.card, D.card),
  '--dsw-specific-sidebar-nav-item-active': pair(L.sidebarActive, D.sidebarActive),
  '--dsw-specific-sidebar-nav-item-active-accent': pair(L.sidebarActive, D.sidebarActive),
  '--dsw-specific-sidebar-nav-item-hover': pair(L.accent, D.accent),
  '--dsw-menu-surface-fill': pair(L.card, D.card),
  '--dsw-alias-menu-group-header-fill': pair(L.accent, D.accent),
  '--dsw-alias-settings-card-fill': pair(L.card, D.card),
  '--dsw-alias-settings-card-stroke': pair(L.border, D.border),

  // --- affordances --------------------------------------------------------
  '--dsw-alias-scrollbar-bg-l1': pair(L.border, D.secondary),
  '--dsw-alias-scrollbar-bg-l2': pair('color-mix(in srgb, ' + L.border + ' 80%, ' + L.muted + ')', D.border),
  '--dsw-alias-scrollbar-hover-l1': pair('color-mix(in srgb, ' + L.border + ' 74%, ' + L.muted + ')', D.border),
  '--dsw-alias-scrollbar-hover-l2': pair('color-mix(in srgb, ' + L.border + ' 68%, ' + L.muted + ')', 'color-mix(in srgb, ' + D.border + ' 80%, ' + D.muted + ')'),
  '--dsw-alias-switch-thumb': pair(L.card, D.muted),
  '--dsw-alias-toast-bg': pair(L.bold, D.card),
  '--dsw-alias-toast-label': pair(L.card, D.ink),
  '--dsw-alias-tooltip-bg': pair(L.ink, D.card),
  '--dsw-alias-tooltip-key-bg': pair(L.muted, D.secondary),
  '--dsw-alias-onboarding-accent': pair(L.primary, D.primary),
  '--dsw-alias-onboarding-card-fill': pair(L.card + 'cc', D.card + 'cc'),
  '--dsw-alias-onboarding-secondary-fill': pair(L.canvas, D.secondary),
  '--dsw-alias-onboarding-checkbox-border': pair(L.border, D.border),

  // --- elevation: faint shadows behind the raised surfaces ----------------
  '--dsw-shadow-lv1': pair('0 1px 3px 0 ' + L.bold + '14', '0 1px 3px 0 #00000059'),
  '--dsw-shadow-lv1-blur': pair('0 4px 12px 0 ' + L.bold + '0f', '0 4px 12px 0 #0000004d'),
  '--dsw-shadow-lv2': pair(
    '0 1px 3px 0 ' + L.bold + '14, 0 4px 12px 0 ' + L.bold + '14',
    '0 1px 3px 0 #00000059, 0 4px 12px 0 #0000004d',
  ),
  '--dsw-shadow-lv3': pair(
    '0 0 1px 0 ' + L.bold + '1f, 0 8px 24px 0 ' + L.bold + '1f',
    '0 0 1px 0 #00000080, 0 8px 24px 0 #00000080',
  ),

  // --- thinking gradients (painted over the canvas, so they follow it) ----
  '--dsw-linear-gradient-think': pair(
    'linear-gradient(180deg, ' + L.canvas + ' 20.19%, ' + L.canvas + '00 100%)',
    'linear-gradient(180deg, ' + D.canvas + ' 20.19%, ' + D.canvas + '00 100%)',
  ),
  '--dsw-linear-think-select': pair(
    'linear-gradient(180deg, ' + L.card + ' 20.19%, ' + L.card + '00 100%)',
    'linear-gradient(180deg, ' + D.card + ' 20.19%, ' + D.card + '00 100%)',
  ),
}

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
const DISPLAY_FAMILY = '"Copernicus", "Tiempos Headline", "Cormorant Garamond", "EB Garamond", Garamond, "Times New Roman", "Songti SC", "Noto Serif CJK SC", "Noto Serif SC", SimSun, serif'

/** Humanist sans stack: StyreneB, with Inter as the documented substitute. */
const TEXT_FAMILY = '"StyreneB", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif'

/** Default code stack; the host prepends any font list the user supplied. */
const CODE_FAMILY = '"JetBrains Mono", "SF Mono", "Fira Code", Consolas, monospace'

type ChatPalette = Pick<typeof L | typeof D, 'ink' | 'muted' | 'link' | 'amber' | 'blue' | 'bold' | 'selection'>

/** Style the host's fixed Shiki categories and chat colors without changing TextMate rules. */
function chatThemeCss(body: string, palette: ChatPalette, stringColor: string): string[] {
  return [
    // Outrank the host's body[data-ds-dark-theme] rule regardless of load order.
    'html ' + body + ' {',
    '  --shiki-foreground: var(--dsw-alias-label-primary);',
    '  --shiki-background: var(--dsw-alias-markdown-code-block);',
    '  --shiki-token-comment: ' + palette.muted + ';',
    '  --shiki-token-keyword: ' + palette.link + ';',
    '  --shiki-token-string: ' + stringColor + ';',
    '  --shiki-token-string-expression: ' + stringColor + ';',
    '  --shiki-token-constant: ' + palette.amber + ';',
    '  --shiki-token-parameter: ' + palette.amber + ';',
    '  --shiki-token-function: ' + palette.blue + ';',
    '  --shiki-token-punctuation: ' + palette.ink + ';',
    '  --shiki-token-link: ' + palette.link + ';',
    '}',
    body + ' [data-chat-flow] strong { color: ' + palette.bold + '; }',
    body + ' [data-chat-flow] :not(pre) > code { color: var(--dsw-alias-link); }',
    body + ' [data-chat-flow] ::selection {',
    '  background-color: ' + palette.selection + ';',
    '  color: var(--dsw-alias-label-primary);',
    '}',
    '',
  ]
}

export const THEME_CSS = [
  'html:root {',
  '  /* Typography: the editorial split of the design system — humanist sans for',
  '     interface and prose, monospace for code, display serif for headings and',
  '     brand text. */',
  '  --dsh-font-family-text-default: ' + TEXT_FAMILY + ';',
  '  --dsh-font-family-code-default: ' + CODE_FAMILY + ';',
  '  --dsw-font-family-brand: ' + DISPLAY_FAMILY + ';',
  '  /* Corner radius scale of the design system, one step tighter than the',
  '     platform default so surfaces keep the crisp printed feel. */',
  '  --dsw-radius-xs: 4px;',
  '  --dsw-radius-sm: 6px;',
  '  --dsw-radius-md: 8px;',
  '  --dsw-radius-lg: 12px;',
  '  --dsw-radius-xl: 16px;',
  '  --dsw-radius-panel: 16px;',
  '}',
  // Standard code blocks and text previews use this font shorthand. Resolve it
  // on body, where the host applies the user's code family and size settings.
  'html body {',
  '  --dsw-font-markdown-code-block-line-height: 1.6;',
  '  --dsw-font-markdown-code-block: var(--dsh-code-font-size, 11px) / var(--dsw-font-markdown-code-block-line-height) var(--ds-font-family-code);',
  '}',
  '/* Markdown headings carry the display serif plus the two rules that keep it',
  '   editorial: weight 400 (the display face never bolds) and negative tracking',
  '   that tightens as the size grows. data-chat-flow is the stable chat-column',
  '   hook, so this holds across builds without naming any hashed class. */',
  '[data-chat-flow] h1,',
  '[data-chat-flow] h2,',
  '[data-chat-flow] h3,',
  '[data-chat-flow] h4 {',
  '  font-family: ' + DISPLAY_FAMILY + ';',
  '  font-weight: 400;',
  '  letter-spacing: -0.3px;',
  '}',
  '[data-chat-flow] h1 { letter-spacing: -1px; }',
  '[data-chat-flow] h2 { letter-spacing: -0.5px; }',
  '',
  ...chatThemeCss('body:not([data-ds-dark-theme])', L, L.green),
  ...chatThemeCss('body[data-ds-dark-theme]', D, D.added),
].join('\n')

/**
 * Stack the palette over whatever theme the user picked.
 * @param theme - the ui-theme service surface.
 * @returns a disposer removing exactly this token layer.
 */
export function applyThemeTokens(theme: ThemeTokenHost): () => void {
  return theme.overrideTokens(THEME_SOURCE, THEME_TOKENS)
}

/**
 * Inject the stylesheet half (fonts, radii, heading faces and syntax/chat colors).
 * @returns a disposer that removes the style tag.
 */
export function applyThemeStyle(): () => void {
  if (document.querySelector('style[data-plugin-css=' + JSON.stringify(STYLE_ID) + ']') !== null) return () => {}
  const style = document.createElement('style')
  style.dataset.plugin = PLUGIN_ID
  style.dataset.pluginCss = STYLE_ID
  style.textContent = THEME_CSS
  document.head.append(style)
  return () => { style.remove() }
}
