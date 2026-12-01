# SassDoc Runner

Standalone SassDoc project runner and CLI.

`runSassDoc()` compiles Sass/SCSS with Dart Sass, extracts SassDoc annotations, emits CSSDoc bridge artifacts, writes HIA documents, and produces a `documentation-producer-result` manifest.

## Choose the CSSDoc extraction format

Select the formal `hia-cssdoc-extraction@1.0.0` artifact with the CLI:

```sh
sassdoc --config sassdoc.config.json --out-dir dist/sassdoc-cssdoc1 --cssdoc-contract-version 1.0.0
```

Programmatic and SDK callers set `options.cssDocContractVersion: "1.0.0"`
on the runner request. The flag also works with positional inputs. Both
source maps are required and enabled by default. The bridge file, producer
result and documentation source map identify the exact same artifact. The
source-content policy is independent and defaults to `none`. For strict
coordinate verification, also enable `options.emitCoordinateProfile: true`
and use policy `none`.

Omitting the option writes the independent `cssdoc-extraction@0.1.0-draft`
artifact. The existing versioned JSON config has its original schema. Add
the CLI flag when invoking a stored config. To migrate an old build, rerun
from authorized Sass sources into a fresh output directory and use the new
artifact and its maps from that build together.

For a localized project Portal, normalize the new extraction with
`cssExtractionToHiaDocument()` from `@hia-doc/css-doc-adapter`. List the
resulting `hia-document` and the corresponding `doc-source-map` as inputs
in the project manifest.

中文：正式 CSSDoc 1.0.0 通过命令参数或运行请求显式启用，需要两类地图。迁移时用获准的
Sass 源码重建，并一起消费同轮输出。原配置文件继续按原 schema 读取。

When enabled, the documentation source map uses `doc-source-map@1.1.0`; its actual `contractVersion` is copied to the HIA document reference and producer artifact. `emitDocSourceMap: false` omits the map file and both references.

Set `options.emitCoordinateProfile: true` to write an additional `<artifactBasePath>.coordinate-profile.json` sidecar with `ordinary-source-map-coordinate-profile@1.0.0`. This option is off by default and requires both source maps plus `sourcesContentPolicy: "none"`. It records byte digests and the original Sass source slot from the same build, while leaving imported slots without independent documentation source evidence out of the sidecar. The producer result lists it as an `ordinary-source-map-coordinate-profile` artifact. A consumer must still check the actual map and authorized source bytes with a strict reader before claiming an exact source anchor; the sidecar alone is not proof. Review source digests before publishing the sidecar, since hashes of low entropy sources can reveal equality.

A valid source that emits no CSS mapping segment produces `sourceSlots: []`, which cannot certify an exact anchor. Every processed input removes its prior sidecar first, including a rebuild with the option switched off. An opt-in build checks the candidate in private staging and writes the sidecar last. A failed result may leave uncertified intermediate files if operating-system I/O fails during publication; no sidecar is left to certify them. If an input is removed from the request altogether, clear obsolete output files before publishing the directory because that input is no longer processed.
