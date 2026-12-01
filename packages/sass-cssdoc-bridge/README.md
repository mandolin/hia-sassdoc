# Sass CSSDoc Bridge

Projects SassDoc component styles and design tokens into the historical
`cssdoc-extraction@0.1.0-draft` artifact. Existing symbol-level language
models and the extracted locale context are carried with their Sass
source references. This identity is distinct from the CSSDoc reader’s
`hia-cssdoc-extraction` contract.

Pass `cssDocContractVersion: "1.0.0"` and the same build's relative
`docSourceMapPath` to request the formal `hia-cssdoc-extraction@1.0.0`
projection. The bridge records the supplied path. The runner writes the
actual maps and coordinates the producer inventory. Existing consumers can
keep the independent format by omitting the version option.

中文：组件和令牌携带各自已有的语言与 Sass 来源。正式投影用显式版本和同轮相对文档地图路径，
运行器负责真实写盘与配对。历史独立工件仍可通过默认调用生成。
