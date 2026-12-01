import {
  SASSDOC_INPUT_KINDS,
  SASSDOC_OUTPUT_KINDS,
  SASSDOC_RUNNER_VERSION,
  runSassDoc
} from "@hia-doc/sassdoc-runner";

/**
 * @lang zh-CN Sass 文档生成 的固定 SDK 草案描述符。
 * @lang en Fixed draft SDK descriptor for Sass documentation generation.
 * @property {string} contract <lang><zh-CN>生产器描述符的契约名。</zh-CN><en>Descriptor contract name.</en></lang>
 * @property {string} contractVersion <lang><zh-CN>描述符的精确草案版本 0.1.0-draft。</zh-CN><en>Exact descriptor draft version 0.1.0-draft.</en></lang>
 * @property {string} id <lang><zh-CN>宿主用于引用此生产器的标识。</zh-CN><en>Identifier used by the host to refer to this producer.</en></lang>
 * @property {string} version <lang><zh-CN>运行器版本，随生产结果记录。</zh-CN><en>Runner version recorded in production results.</en></lang>
 * @property {string} displayName <lang><zh-CN>供宿主显示的生产器名称。</zh-CN><en>Producer name for host display.</en></lang>
 * @property {string[]} inputKinds <lang><zh-CN>运行器接受的 SCSS 与缩进 Sass 输入种类。</zh-CN><en>SCSS and indented Sass input kinds accepted by the runner.</en></lang>
 * @property {string[]} outputKinds <lang><zh-CN>编译、说明和链接产物种类，坐标侧载采用显式选项。</zh-CN><en>Compilation, documentation and linkage artifact kinds, with an explicit option for the coordinate sidecar.</en></lang>
 * @property {object} capabilities <lang><zh-CN>支持源码关联。增量和监视构建均关闭。</zh-CN><en>Source linkage is supported. Incremental and watch builds are disabled.</en></lang>
 */
export const sassdocProducerDescriptor = Object.freeze({
  contract: "documentation-producer",
  contractVersion: "0.1.0-draft",
  id: "sassdoc",
  version: SASSDOC_RUNNER_VERSION,
  displayName: "SassDoc",
  inputKinds: [...SASSDOC_INPUT_KINDS],
  outputKinds: [...SASSDOC_OUTPUT_KINDS],
  capabilities: {
    sourceLinkage: true,
    incremental: false,
    watch: false
  }
});

/**
 * @lang zh-CN 由 SDK 宿主调用的 Sass 文档生成 入口，直接委托同一个独立运行器。
 * @lang en Sass documentation generation entry point for SDK hosts. Delegates directly to the same standalone runner.
 */
export const sassdocProducer = Object.freeze({
  descriptor: sassdocProducerDescriptor,
  /**
   * @lang zh-CN 委托同一 Sass 运行器处理宿主请求。
   * @lang en Delegates the host request to the same Sass runner.
   * @param {object} request <lang><zh-CN>含授权 Sass／SCSS 入口与输出路径的宿主请求。</zh-CN><en>Host request with authorized Sass or SCSS entries and an output path.</en></lang>
   * @param {object} [context] <lang><zh-CN>可选进度回调和中止信号。</zh-CN><en>Optional progress callback and abort signal.</en></lang>
   * @returns {Promise<object>} <lang><zh-CN>Sass 生产结果和实际登记的工件。</zh-CN><en>Sass producer result with the actual inventoried artifacts.</en></lang>
   */
  produce(request, context = {}) {
    return runSassDoc(request, context);
  }
});

export default sassdocProducer;
