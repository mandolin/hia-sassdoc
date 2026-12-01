/**
 * @lang zh-CN 将 Sass 组件样式和设计令牌投影到历史 CSSDoc 工件。每个符号沿用提供的 Sass 来源，生成 CSS 单独登记。
 * @lang en Projects Sass component styles and design tokens into the historical CSSDoc artifact. Symbols keep their supplied Sass source and generated CSS is listed separately.
 * @param {object} extraction <lang><zh-CN>SassDoc 提取工件，提供符号和源信息。</zh-CN><en>SassDoc extraction artifact supplying symbols and source metadata.</en></lang>
 * @param {object} [options] <lang><zh-CN>可覆写生成 CSS 路径或来源内容策略。</zh-CN><en>Optional generated CSS path or source-content policy override.</en></lang>
 * @returns {object} <lang><zh-CN>独立 cssdoc-extraction@0.1.0-draft 工件，保留来源、诊断和已有语言模型。</zh-CN><en>Independent cssdoc-extraction@0.1.0-draft artifact retaining sources, diagnostics and supplied locale models.</en></lang>
 */
export function sassDocToCssDocExtraction(extraction, options = {}) {
  const generatedCssPath = normalizePath(options.generatedCssPath ?? "dist/style.css");
  const sourcePath = normalizePath(extraction.source?.path ?? "source.scss");
  const cssSymbols = [];

  for (const symbol of extraction.symbols ?? []) {
    // <lang><zh-CN>保留独立符号的原语言模型及追溯信息，未提供时保持缺省。</zh-CN><en>Keep each symbol’s own locale model and provenance when present.</en></lang>
    const localized = symbol.i18n ? { i18n: symbol.i18n } : {};
    if (symbol.kind === "sass-component-style") {
      cssSymbols.push({
        id: symbol.id,
        kind: "css-component-style",
        name: symbol.name,
        selector: symbol.selector,
        summary: symbol.summary,
        annotation: symbol.annotation,
        source: symbol.source,
        ...localized
      });
    }
    if (symbol.kind === "sass-design-token") {
      cssSymbols.push({
        id: symbol.id,
        kind: "design-token",
        name: symbol.name,
        value: symbol.value,
        source: symbol.source,
        ...localized,
        metadata: {
          cssCustomProperty: symbol.metadata?.customProperty ?? null,
          sassVariable: symbol.metadata?.variable ?? null
        }
      });
    }
  }

  return {
    contract: "cssdoc-extraction",
    contractVersion: "0.1.0-draft",
    id: `cssdoc:${sourcePath}`,
    // <lang><zh-CN>与符号字段一同携带原提取器的语言上下文，不重新计算回退。</zh-CN><en>Carry the extractor’s locale context alongside symbol fields and keep its fallback decisions.</en></lang>
    ...(extraction.defaultLocale === undefined ? {} : { defaultLocale: extraction.defaultLocale }),
    ...(extraction.locales === undefined ? {} : { locales: extraction.locales }),
    sourcesContentPolicy: options.sourcesContentPolicy ?? extraction.sourcesContentPolicy ?? "none",
    source: {
      path: sourcePath,
      language: extraction.source?.language ?? "scss"
    },
    artifacts: [
      {
        id: `artifact:css:${slug(generatedCssPath)}`,
        kind: "generated-css",
        path: generatedCssPath,
        language: "css"
      }
    ],
    symbols: cssSymbols,
    diagnostics: [...(extraction.diagnostics ?? [])]
  };
}

function normalizePath(value) {
  return String(value).replaceAll("\\", "/");
}

function slug(value) {
  return normalizePath(value).replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-|-$/g, "") || "style";
}
