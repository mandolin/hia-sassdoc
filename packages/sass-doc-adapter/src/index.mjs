/**
 * @lang zh-CN 将 Sass 提取转换为 HIA core 0.2.0 文档，并在提供显式地图路径时登记地图。
 * @lang en Converts Sass extraction into an HIA core 0.2.0 document and registers a map when given an explicit map path.
 * @param {object} extraction <lang><zh-CN>含 Sass 来源、符号和语言数据的提取工件。</zh-CN><en>Extraction artifact with Sass source, symbols and locale data.</en></lang>
 * @param {object} [options] <lang><zh-CN>可覆写身份、标题和语言。提供地图路径时，可一起传入实际地图的契约版本。</zh-CN><en>Optional identity, title and locale overrides. Supply the actual map contract version with the map path.</en></lang>
 * @returns {object} <lang><zh-CN>带 Sass 符号和来源元数据的 HIA 文档。未提供地图版本时沿用历史配对。</zh-CN><en>HIA document with Sass symbols and source metadata. Omitting the map version preserves the historical pairing.</en></lang>
 */
export function sassExtractionToHiaDocument(extraction, options = {}) {
  const sourcePath = normalizePath(extraction.source?.path ?? "source.scss");
  const symbols = (extraction.symbols ?? []).map((symbol) => toHiaSymbol(symbol, sourcePath));
  const defaultLocale = options.defaultLocale ?? extraction.defaultLocale ?? "en";

  return {
    schemaVersion: "0.2.0",
    id: options.id ?? `sassdoc:${sourcePath}`,
    title: options.title ?? "SassDoc",
    defaultLocale,
    locales: collectDocumentLocales(options.locales, extraction.locales, symbols, defaultLocale),
    nodes: [
      {
        id: "node.sassdoc",
        kind: "module",
        title: "SassDoc",
        symbolIds: symbols.map((symbol) => symbol.id),
        children: []
      }
    ],
    symbols,
    diagnostics: [...(extraction.diagnostics ?? [])],
    metadata: {
      source: "sassdoc",
      ...(options.docSourceMapPath ? {
        docSourceMaps: [
          {
            contract: "doc-source-map",
            contractVersion: options.docSourceMapContractVersion ?? "0.1.0-draft",
            path: normalizePath(options.docSourceMapPath),
            entryArtifact: null
          }
        ]
      } : {})
    }
  };
}

function toHiaSymbol(symbol, sourcePath) {
  const range = symbol.source?.range ?? symbol.annotation?.range ?? null;
  const mapped = {
    id: symbol.id,
    kind: symbol.kind === "sass-design-token" ? "design-token" : "css-component-style",
    name: symbol.name,
    summary: symbol.i18n?.fields?.description?.defaultText ?? symbol.summary ?? (symbol.kind === "sass-design-token" ? `Sass design token ${symbol.name}.` : `Sass component style ${symbol.name}.`),
    metadata: {
      sassdoc: {
        kind: symbol.kind,
        selector: symbol.selector ?? null,
        customProperty: symbol.metadata?.customProperty ?? null,
        variable: symbol.metadata?.variable ?? null,
        value: symbol.value ?? null
      }
    },
    source: {
      model: "hia-source",
      modelVersion: "0.2.0",
      mode: "link",
      definedIn: {
        kind: "defined-in",
        relativePath: sourcePath,
        language: "scss",
        position: range?.start ?? { line: 1, column: 1 },
        range,
        link: {
          enabled: false,
          openMode: "same-tab"
        }
      },
      primaryBlock: null,
      references: [],
      fragments: [],
      diagnostics: []
    }
  };
  if (symbol.i18n) {
    mapped.i18n = symbol.i18n;
  }
  return mapped;
}

function normalizePath(value) {
  return String(value).replaceAll("\\", "/");
}

function collectDocumentLocales(optionLocales, artifactLocales, symbols, defaultLocale) {
  const locales = [
    defaultLocale,
    ...(Array.isArray(optionLocales) ? optionLocales : []),
    ...(Array.isArray(artifactLocales) ? artifactLocales : [])
  ];
  for (const symbol of symbols) {
    locales.push(...(Array.isArray(symbol.i18n?.locales) ? symbol.i18n.locales : []));
  }
  return [...new Set(locales.map((locale) => normalizeLocale(locale)).filter(Boolean))];
}

function normalizeLocale(value) {
  const locale = String(value ?? "").trim().replace(/_/g, "-");
  return /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(locale) ? locale : "";
}
