/**
 * Pesquisa ANAER — Planos de Saúde para Aeronautas
 * Recebe as respostas do site e grava na aba "Respostas" desta planilha.
 *
 * Como usar: veja o arquivo LEIA-ME.md (passo a passo).
 * Rode a função "setup" uma vez antes de implantar.
 */

const SHEET_NAME = 'Respostas';
const TIMEZONE = 'America/Sao_Paulo';

// Ordem das colunas. A "key" precisa ser igual à do site (index.html).
const FIELDS = [
  { key: 'genero',             title: '1. Como você se identifica?' },
  { key: 'faixa_etaria',       title: '2. Faixa etária' },
  { key: 'cidade',             title: '3. Cidade onde mora' },
  { key: 'base',               title: '4. Base de operação' },
  { key: 'funcao',             title: '5. Função' },
  { key: 'companhia',          title: '6. Companhia aérea' },
  { key: 'possui_plano',       title: '7. Possui plano de saúde?' },
  { key: 'plano_atual',        title: '8. Plano atual' },
  { key: 'dependentes',        title: '9. Dependentes no plano' },
  { key: 'tipo_atual',         title: '10. Tipo do plano atual' },
  { key: 'cobertura_atual',    title: '11. Cobertura do plano atual' },
  { key: 'valor_atual',        title: '12. Valor mensal pago hoje' },
  { key: 'valor_disposto',     title: '13. Valor disposto a pagar' },
  { key: 'tipo_desejado',      title: '14. Tipo de plano desejado' },
  { key: 'cobertura_desejada', title: '15. Cobertura desejada' },
  { key: 'telemedicina',       title: '16. Quer telemedicina?' },
  { key: 'pets',               title: '17. Tem pet?' },
  { key: 'telemedicina_pet',   title: '18. Quer telemedicina veterinária?' },
  { key: 'observacoes',        title: '19. Observações ou sugestões' },
];

const HEADERS = ['Data/hora', ...FIELDS.map(f => f.title), 'Origem do link', 'ID da resposta'];

/** Rode UMA vez: cria a aba, o cabeçalho e o fuso horário. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(TIMEZONE);
  const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setFontColor('#ffffff').setBackground('#10214a')
    .setWrap(true).setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 48);
  sh.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm:ss');
  sh.setColumnWidth(1, 150);
  sh.setColumnWidths(2, FIELDS.length, 170);
  sh.setColumnWidth(1 + FIELDS.length, 280); // observações
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const data = JSON.parse(e.postData.contents || '{}');

    // anti-robô: o campo escondido "website" só é preenchido por bots
    if (data.website) return json_({ ok: true });

    const r = data.respostas || {};
    // validação mínima: perguntas obrigatórias que sempre aparecem
    const required = ['faixa_etaria', 'cidade', 'base', 'funcao', 'possui_plano',
                      'valor_disposto', 'tipo_desejado', 'cobertura_desejada', 'telemedicina', 'pets'];
    const missing = required.filter(k => !String(r[k] || '').trim());
    if (missing.length) return json_({ ok: false, error: 'Campos obrigatórios faltando: ' + missing.join(', ') });

    const sh = getSheet_();
    const id = clean_(data.id, 64);

    // evita duplicar se a pessoa tocar em "Enviar" duas vezes
    if (id && sh.getLastRow() > 1) {
      const found = sh.getRange(2, HEADERS.length, sh.getLastRow() - 1, 1)
        .createTextFinder(id).matchEntireCell(true).findNext();
      if (found) return json_({ ok: true, duplicate: true });
    }

    const row = [new Date(), ...FIELDS.map(f => clean_(r[f.key], f.key === 'observacoes' ? 2000 : 150)),
                 clean_(data.origem, 60), id];
    sh.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/** Abrir a URL /exec no navegador mostra se está no ar. */
function doGet() {
  return json_({ ok: true, status: 'Pesquisa ANAER no ar' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { setup(); sh = ss.getSheetByName(SHEET_NAME); }
  return sh;
}

// Limpa o texto e impede que algo como "=FORMULA()" vire fórmula na planilha
function clean_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u0009\u000B-\u001F]/g, '').trim().slice(0, max || 150);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
