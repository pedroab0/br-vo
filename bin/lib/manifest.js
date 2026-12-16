/**
 * @fileoverview Module manifest for the br-vo CLI.
 * Declares which source files (relative to `src/`) belong to each installable
 * module, their inter-module dependencies and required npm packages.
 * A test guarantees that this manifest covers every file in `src/`.
 */

/**
 * @typedef {Object} ModuleDef
 * @property {string[]} files Paths relative to `src/` (files or directories).
 * @property {string[]} requires Other modules that must be installed with it.
 * @property {string[]} npm npm packages the module needs at runtime.
 * @property {boolean} [optional] When true, `all` does not include it.
 */

/** One module per document, each in `src/documents/<name>.ts`. */
const DOCUMENTS = ['cpf', 'cnpj', 'cnh', 'renavam', 'pis', 'titulo', 'cns', 'cep', 'placa']

/** @type {Record<string, ModuleDef>} */
const MODULES = {
  core: { files: ['core'], requires: [], npm: [] },
  ...Object.fromEntries(
    DOCUMENTS.map((name) => [name, { files: [`documents/${name}.ts`], requires: ['core'], npm: [] }])
  ),
  zod: { files: ['zod.ts'], requires: ['core'], npm: ['zod'] },
  docs: { files: ['AGENTS.md'], requires: [], npm: [], optional: true },
}

/** Files that are intentionally not installable (barrel is generated). */
const GENERATED_FILES = ['index.ts']

module.exports = { MODULES, DOCUMENTS, GENERATED_FILES }
