/**
 * @fileoverview Module manifest for the br-vo CLI.
 * A document module generates `<dir>/<doc>/` from templates/document plus the
 * document's own src/documents/<doc>/rules.ts. Add-ons add files to every
 * installed document. Tests keep this list in sync with src/documents.
 */

/** One module per document; each needs src/documents/<name>/rules.ts. */
const DOCUMENTS = ['cpf', 'cnpj', 'cnh', 'renavam', 'pis', 'titulo', 'cns', 'cep', 'placa']

/**
 * @typedef {Object} AddonDef
 * @property {string[]} files Template files (relative to templates/document) only written with the add-on.
 * @property {string[]} npm npm packages the add-on needs at runtime.
 * @property {boolean} [optional] When true, `all` does not include it.
 */

/** @type {Record<string, AddonDef>} */
const ADDONS = {
  zod: { files: ['schemas.ts'], npm: ['zod'] },
  docs: { files: ['AGENTS.md'], npm: [], optional: true },
}

const MODULES = [...DOCUMENTS, ...Object.keys(ADDONS)]

/** Template file that is replaced by the document's rules.ts. */
const RULES_FILE = 'rules.ts'

module.exports = { DOCUMENTS, ADDONS, MODULES, RULES_FILE }
