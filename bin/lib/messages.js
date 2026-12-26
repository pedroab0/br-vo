/**
 * @fileoverview i18n messages (en, pt-BR) and translator factory for the br-vo CLI.
 */

const MESSAGES = {
  en: {
    usage: `
Usage:
  npx br-vo add [module...] [options]   Generate documents into your project
  npx br-vo update [module...]          Re-sync installed documents with the package
  npx br-vo status [--check]            Show installed documents and what differs
  npx br-vo list                        List available modules

Documents: {documents}
Add-ons (added to every installed document): {addons}
all: every document + zod

Options:
  --dir <path>   Destination (default: {dir})
  --force        Overwrite files that differ from the package, and a customized index.ts
                 (asks to confirm in a terminal)
  --yes, -y      Skip the confirmation. Outside a terminal (e.g. CI), "update" needs it, or
                 --force, when files differ
  --dry-run      Show what would happen without touching the disk
  --diff         Like --dry-run, plus a diff of each file that differs
  --check        With "status": exit with code 1 when files diverge or nothing is installed
  --quiet, -q    Only print errors and questions
  --lang <en|pt> Output language (default: from BR_VO_LANG or LANG)
  --help, -h     Show this help
  --version, -v  Show the version
`,
    'list.documents': 'Documents:',
    'list.addons': 'Add-ons (added to every installed document):',
    'list.optional': 'optional',
    'mod.cpf': 'CPF',
    'mod.cnpj': 'CNPJ, numeric and alphanumeric',
    'mod.cnh': 'CNH (driver license number)',
    'mod.renavam': 'RENAVAM (vehicle registry)',
    'mod.pis': 'PIS/PASEP/NIT/NIS',
    'mod.titulo': 'Título de eleitor (voter ID)',
    'mod.cns': 'CNS / Cartão SUS (health card)',
    'mod.cep': 'CEP (postal code, structural only)',
    'mod.placa': 'Vehicle plate, old and Mercosul (structural only)',
    'mod.zod': 'Zod schema per document (schemas.ts: cpfTransformSchema, ...)',
    'mod.docs': 'AGENTS.md usage guidelines for AI agents, per document',
    adding: 'Adding [{modules}] to {dir}',
    updating: 'Updating [{modules}] in {dir}',
    'tag.dry': '[dry-run] ',
    'tag.diff': '[diff] ',
    'file.unchanged': '(unchanged)',
    'file.kept': '(differs from the package, kept; use --force to overwrite)',
    'file.overwritten': '(overwritten)',
    'file.toOverwrite': '(would be overwritten)',
    'file.appeared': '(kept: it was created during this run)',
    'file.linked': '(kept: it is a link, or is inside one)',
    'index.generated': 'index.ts (generated)',
    'index.kept': 'index.ts (customized, kept; use --force to regenerate)',
    'confirm.header': 'These files differ from the package and will be overwritten:',
    'confirm.prompt': 'Overwrite them? (y/N) ',
    aborted: 'Aborted. Nothing was written.',
    'summary.counts': '{written} written, {unchanged} unchanged, {kept} kept',
    'summary.toWrite': '{written} to write, {unchanged} unchanged, {kept} kept',
    'summary.done': 'Done: {summary}.',
    'summary.dry': 'Dry run: {summary}. Nothing was changed on disk.',
    'summary.diff': 'Diff: {summary}. Nothing was changed on disk.',
    'npm.hint': 'Install required packages: {cmd}',
    'diff.missing': '("diff" is missing or failed: the changes cannot be shown)',
    'select.header': 'Select modules to add:',
    'select.prompt': 'Numbers or names, comma-separated (e.g. 1,2): ',
    'select.empty': 'No module selected.',
    'status.header': 'Status of {dir}',
    'status.none': 'not installed',
    'status.installed': 'installed',
    'status.partial': 'partial (missing files)',
    'status.modified': 'differs',
    'status.missing': 'missing',
    'status.linked': 'link, not checked',
    'status.indexStale': 'does not match the installed documents; run "npx br-vo update"',
    'status.nothing': 'No br-vo documents installed here.',
    'status.diverged': 'Installed files diverge from the package.',
    'status.clean': 'All installed files match the package.',
    'update.none': 'No installed documents found in {dir}. Use "add" first.',
    'update.notInstalled': 'Not installed: {modules}. Use "add" to install.',
    'err.noDocument': 'Choose at least one document (e.g. "add cpf zod"). Run "npx br-vo list".',
    version: 'br-vo {version}',
    'err.unknownModule': 'Unknown module "{name}". Run "npx br-vo list".',
    'err.unknownOption': 'Unknown option: {name}',
    'err.confirmRequired': 'Nothing was written: {count} file(s) differ from the package. Review them with "npx br-vo update --diff", or pass --yes or --force to overwrite.',
    'err.dirRequired': '--dir requires a path',
    'err.langRequired': '--lang requires "en" or "pt"',
    'err.unknownCommand': 'Unknown command: {name}',
    'err.sourceMissing': 'Source not found: {path}',
    'err.unexpected': 'Unexpected error: {message}',
  },
  pt: {
    usage: `
Uso:
  npx br-vo add [módulo...] [opções]    Gera documentos no seu projeto
  npx br-vo update [módulo...]          Ressincroniza os documentos instalados com o pacote
  npx br-vo status [--check]            Mostra documentos instalados e o que difere
  npx br-vo list                        Lista os módulos disponíveis

Documentos: {documents}
Complementos (adicionados a todos os documentos instalados): {addons}
all: todos os documentos + zod

Opções:
  --dir <caminho> Destino (padrão: {dir})
  --force        Sobrescreve arquivos diferentes do pacote, e um index.ts personalizado
                 (pede confirmação no terminal)
  --yes, -y      Pula a confirmação. Fora de um terminal (ex.: CI), o "update" precisa dele, ou
                 de --force, quando há arquivos diferentes
  --dry-run      Mostra o que aconteceria sem alterar o disco
  --diff         Como --dry-run, e mostra o diff de cada arquivo diferente
  --check        Com "status": sai com código 1 se houver divergência ou nada instalado
  --quiet, -q    Imprime apenas erros e perguntas
  --lang <en|pt> Idioma da saída (padrão: conforme BR_VO_LANG ou LANG)
  --help, -h     Mostra esta ajuda
  --version, -v  Mostra a versão
`,
    'list.documents': 'Documentos:',
    'list.addons': 'Complementos (adicionados a todos os documentos instalados):',
    'list.optional': 'opcional',
    'mod.cpf': 'CPF',
    'mod.cnpj': 'CNPJ, numérico e alfanumérico',
    'mod.cnh': 'CNH (nº de registro)',
    'mod.renavam': 'RENAVAM',
    'mod.pis': 'PIS/PASEP/NIT/NIS',
    'mod.titulo': 'Título de eleitor',
    'mod.cns': 'CNS / Cartão SUS',
    'mod.cep': 'CEP (apenas estrutura)',
    'mod.placa': 'Placa de veículo, antiga e Mercosul (apenas estrutura)',
    'mod.zod': 'Schema Zod por documento (schemas.ts: cpfTransformSchema, ...)',
    'mod.docs': 'Guia AGENTS.md de uso para agentes de IA, por documento',
    adding: 'Adicionando [{modules}] em {dir}',
    updating: 'Atualizando [{modules}] em {dir}',
    'tag.dry': '[dry-run] ',
    'tag.diff': '[diff] ',
    'file.unchanged': '(sem alterações)',
    'file.kept': '(difere do pacote, mantido; use --force para sobrescrever)',
    'file.overwritten': '(sobrescrito)',
    'file.toOverwrite': '(seria sobrescrito)',
    'file.appeared': '(mantido: foi criado durante esta execução)',
    'file.linked': '(mantido: é um link, ou está dentro de um)',
    'index.generated': 'index.ts (gerado)',
    'index.kept': 'index.ts (personalizado, mantido; use --force para regenerar)',
    'confirm.header': 'Estes arquivos diferem do pacote e serão sobrescritos:',
    'confirm.prompt': 'Sobrescrever? (s/N) ',
    aborted: 'Abortado. Nada foi gravado.',
    'summary.counts': '{written} gravados, {unchanged} sem alterações, {kept} mantidos',
    'summary.toWrite': '{written} a gravar, {unchanged} sem alterações, {kept} mantidos',
    'summary.done': 'Concluído: {summary}.',
    'summary.dry': 'Simulação: {summary}. Nada foi alterado no disco.',
    'summary.diff': 'Diff: {summary}. Nada foi alterado no disco.',
    'npm.hint': 'Instale os pacotes necessários: {cmd}',
    'diff.missing': '(o "diff" não existe ou falhou: não dá para mostrar as alterações)',
    'select.header': 'Selecione os módulos a adicionar:',
    'select.prompt': 'Números ou nomes, separados por vírgula (ex.: 1,2): ',
    'select.empty': 'Nenhum módulo selecionado.',
    'status.header': 'Status de {dir}',
    'status.none': 'não instalado',
    'status.installed': 'instalado',
    'status.partial': 'parcial (arquivos faltando)',
    'status.modified': 'difere',
    'status.missing': 'ausente',
    'status.linked': 'link, não verificado',
    'status.indexStale': 'não corresponde aos documentos instalados; execute "npx br-vo update"',
    'status.nothing': 'Nenhum documento do br-vo instalado aqui.',
    'status.diverged': 'Os arquivos instalados divergem do pacote.',
    'status.clean': 'Todos os arquivos instalados coincidem com o pacote.',
    'update.none': 'Nenhum documento instalado em {dir}. Use "add" primeiro.',
    'update.notInstalled': 'Não instalado: {modules}. Use "add" para instalar.',
    'err.noDocument': 'Escolha ao menos um documento (ex.: "add cpf zod"). Execute "npx br-vo list".',
    version: 'br-vo {version}',
    'err.unknownModule': 'Módulo desconhecido "{name}". Execute "npx br-vo list".',
    'err.unknownOption': 'Opção desconhecida: {name}',
    'err.confirmRequired': 'Nada foi gravado: {count} arquivo(s) diferem do pacote. Revise com "npx br-vo update --diff", ou use --yes ou --force para sobrescrever.',
    'err.dirRequired': '--dir exige um caminho',
    'err.langRequired': '--lang exige "en" ou "pt"',
    'err.unknownCommand': 'Comando desconhecido: {name}',
    'err.sourceMissing': 'Origem não encontrada: {path}',
    'err.unexpected': 'Erro inesperado: {message}',
  },
}

/** Picks "en" or "pt" from an explicit value or the environment. */
function detectLang(explicit, env) {
  if (explicit) return explicit === 'pt' ? 'pt' : 'en'
  const raw = env.BR_VO_LANG || env.LC_ALL || env.LC_MESSAGES || env.LANG || ''
  return /^pt/i.test(raw) ? 'pt' : 'en'
}

/** Replaces the characters a terminal obeys instead of showing; tabs and line breaks stay. */
const printable = (text) => text.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g, '\uFFFD')

/** Returns t(key, vars) bound to a language; unknown keys return the key. */
function createTranslator(lang) {
  const own = (object, key) => (Object.hasOwn(object, key) ? object[key] : undefined)
  const dict = own(MESSAGES, lang) ?? MESSAGES.en
  return (key, vars = {}) =>
    (own(dict, key) ?? own(MESSAGES.en, key) ?? key).replace(/\{(\w+)\}/g, (_, k) => printable(String(own(vars, k) ?? '')))
}

module.exports = { MESSAGES, detectLang, createTranslator, printable }
