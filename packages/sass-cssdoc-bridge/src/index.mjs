/**
 * @lang zh-CN 按选择将 Sass 组件样式和设计令牌投影为独立历史工件或正式 CSSDoc 1.0.0 工件。
 * @lang en Projects Sass component styles and design tokens into either the independent historical artifact or the explicitly selected CSSDoc 1.0.0 artifact.
 * @param {object} extraction <lang><zh-CN>SassDoc 提取工件，提供符号和源信息。</zh-CN><en>SassDoc extraction artifact supplying symbols and source metadata.</en></lang>
 * @param {object} [options] <lang><zh-CN>生成 CSS 路径、来源策略及输出身份选择。</zh-CN><en>Generated CSS path, source policy and output identity selection.</en></lang>
 * @param {string} [options.cssDocContractVersion] <lang><zh-CN>传 1.0.0 选择正式投影。省略时走独立历史格式。</zh-CN><en>Pass 1.0.0 for the formal projection. Omission selects the independent historical format.</en></lang>
 * @param {string} [options.docSourceMapPath] <lang><zh-CN>正式投影必需的、由同轮生产器写出的相对文档地图路径。</zh-CN><en>Relative path of the documentation map emitted by the same build, required for the formal projection.</en></lang>
 * @returns {object} <lang><zh-CN>所选身份下的 CSS 工件，保留原来源、诊断和语言模型。嵌套数据可复用输入。</zh-CN><en>CSS artifact with the selected identity and original source, diagnostics and locale data. Nested values can share the input.</en></lang>
 * @throws {TypeError} <lang><zh-CN>版本未知，或正式投影的正式来源／地图路径无效。</zh-CN><en>Unknown version or invalid source or map paths for the formal projection.</en></lang>
 */
export function sassDocToCssDocExtraction(extraction, options = {}) {
  // <lang><zh-CN>显式版本选择在任何投影前校验，省略时沿用独立草案。</zh-CN><en>Validate the version choice before projection. Omission retains the independent draft.</en></lang>
  const formal = options.cssDocContractVersion === "1.0.0";
  if (options.cssDocContractVersion !== undefined && !formal) {
    throw new TypeError("cssDocContractVersion must be 1.0.0 when specified.");
  }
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
        // <lang><zh-CN>正式 JSON 省略未定义的可选项，历史投影保留原对象形态。</zh-CN><en>The formal JSON projection omits undefined optional fields; the historical object keeps its original shape.</en></lang>
        ...(!formal || symbol.selector !== undefined ? { selector: symbol.selector } : {}),
        ...(!formal || symbol.summary !== undefined ? { summary: symbol.summary } : {}),
        ...(!formal || symbol.annotation !== undefined ? { annotation: symbol.annotation } : {}),
        source: symbol.source,
        ...localized
      });
    }
    if (symbol.kind === "sass-design-token") {
      cssSymbols.push({
        id: symbol.id,
        kind: "design-token",
        name: symbol.name,
        ...(!formal || symbol.value !== undefined ? { value: symbol.value } : {}),
        source: symbol.source,
        ...localized,
        metadata: {
          cssCustomProperty: symbol.metadata?.customProperty ?? null,
          sassVariable: symbol.metadata?.variable ?? null
        }
      });
    }
  }

  // <lang><zh-CN>先装配两条路线共有的内容。正式信封在下方补配对身份与实际地图引用。</zh-CN><en>Assemble content shared by both routes. The formal envelope below supplies the paired identities and actual map reference.</en></lang>
  const artifact = {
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
  if (!formal) return artifact;

  // <lang><zh-CN>桥接器只接收调用方的地图路径，不查文件。运行器在同一请求内保证双图实际写出。</zh-CN><en>The bridge accepts the caller's map path without file I/O. The runner ensures both maps are emitted by the same request.</en></lang>
  const mapPath = normalizeFormalPath(options.docSourceMapPath);
  normalizeFormalPath(sourcePath);
  normalizeFormalPath(generatedCssPath);
  return {
    ...artifact,
    contract: "hia-cssdoc-extraction",
    contractVersion: "1.0.0",
    producer: { name: "@hia-doc/sass-cssdoc-bridge", version: "0.0.0" },
    profile: { name: "sass-cssdoc-bridge", version: "1.0.0" },
    source: { ...artifact.source, kind: artifact.source.language },
    annotations: cssSymbols.flatMap((symbol) => symbol.annotation ? [symbol.annotation] : []),
    sourceMap: {
      kind: "hia-doc-source-map-ref",
      href: mapPath,
      sourcesContentPolicy: artifact.sourcesContentPolicy
    }
  };
}

/**
 * @lang zh-CN 正式工件路径必须相对同一工作区或输出根，并拒绝绝对路径和父级跳转。
 * @lang en Formal artifact paths are relative to the workspace or output root and reject absolute paths and parent traversal.
 * @param {unknown} value <lang><zh-CN>调用方提供的来源或工件路径。</zh-CN><en>Source or artifact path supplied by the caller.</en></lang>
 * @returns {string} <lang><zh-CN>统一斜杠形式的相对路径。</zh-CN><en>Relative path with normalized separators.</en></lang>
 * @throws {TypeError} <lang><zh-CN>缺省路径或不安全路径。</zh-CN><en>Missing or unsafe path.</en></lang>
 */
function normalizeFormalPath(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError("CSSDoc 1.0.0 requires nonempty relative artifact paths.");
  }
  const relative = normalizePath(value);
  if (/^(?:\/|[a-z][a-z0-9+.-]*:)/i.test(relative) || relative.split("/").includes("..")) {
    throw new TypeError("CSSDoc 1.0.0 requires safe relative artifact paths.");
  }
  return relative;
}

function normalizePath(value) {
  return String(value).replaceAll("\\", "/");
}

function slug(value) {
  return normalizePath(value).replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-|-$/g, "") || "style";
}
