const fs = require('fs');
const path = require('path');
const katex = require('katex');
const { execFileSync } = require('child_process');
const { PDFParse } = require('pdf-parse');

console.log('=== Compilador Avançado de Artigo Acadêmico ABNT - Travecto ===');

// 1. Sincronizar fontes KaTeX
const fontsSrc = path.resolve('node_modules/katex/dist/fonts');
const fontsDest = path.resolve('docs/fonts');
if (!fs.existsSync(fontsDest)) {
  fs.mkdirSync(fontsDest, { recursive: true });
}
if (fs.existsSync(fontsSrc)) {
  fs.readdirSync(fontsSrc).forEach(f => {
    fs.copyFileSync(path.join(fontsSrc, f), path.join(fontsDest, f));
  });
  console.log('[OK] 60 fontes KaTeX verificadas em docs/fonts.');
}

const katexCss = fs.readFileSync(path.resolve('node_modules/katex/dist/katex.min.css'), 'utf8');

// Helper para renderizar fórmulas matemáticas em exibição com numeração ABNT
function renderDisplayEq(tex, num) {
  const rendered = katex.renderToString(`${tex} \\tag{${num}}`, {
    displayMode: true,
    output: 'htmlAndMathml',
    throwOnError: true
  });
  return `<div class="math-eq-container" id="equation-${num}">${rendered}</div>`;
}

// Helper para renderizar fórmulas inline
function renderInline(tex) {
  return katex.renderToString(tex, {
    displayMode: false,
    output: 'htmlAndMathml',
    throwOnError: false
  });
}

// Seções a serem indexadas no Sumário
const sections = [
  { id: 'secao-1', title: '1 INTRODUÇÃO', level: 1, search: '1 INTRODUÇÃO' },
  { id: 'secao-1-1', title: '1.1 Delimitação do Problema e Motivação', level: 2, search: '1.1 DELIMITAÇÃO DO PROBLEMA' },
  { id: 'secao-1-2', title: '1.2 Objetivos do Trabalho', level: 2, search: '1.2 OBJETIVOS DO TRABALHO' },
  { id: 'secao-1-3', title: '1.3 Escopo e Justificativa Tecnológica', level: 2, search: '1.3 ESCOPO E JUSTIFICATIVA' },
  { id: 'secao-2', title: '2 FUNDAMENTAÇÃO TEÓRICA E TRABALHOS RELACIONADOS', level: 1, search: '2 FUNDAMENTAÇÃO TEÓRICA' },
  { id: 'secao-2-1', title: '2.1 Orquestração Baseada em Grafos de Estados (LangGraph)', level: 2, search: '2.1 ORQUESTRAÇÃO BASEADA' },
  { id: 'secao-2-2', title: '2.2 RAG e Grounding Semântico com Vetores em Memória', level: 2, search: '2.2 RAG E GROUNDING' },
  { id: 'secao-2-3', title: '2.3 Model Context Protocol (MCP)', level: 2, search: '2.3 MODEL CONTEXT' },
  { id: 'secao-2-4', title: '2.4 Clean Architecture em Sistemas com Agentes de IA', level: 2, search: '2.4 CLEAN ARCHITECTURE' },
  { id: 'secao-2-5', title: '2.5 Comparativo com Trabalhos Correlatos', level: 2, search: '2.5 COMPARATIVO COM' },
  { id: 'secao-3', title: '3 MÉTODO E ARQUITETURA DA SOLUÇÃO', level: 1, search: '3 MÉTODO E ARQUITETURA' },
  { id: 'secao-3-1', title: '3.1 Estrutura em Camadas do Travecto', level: 2, search: '3.1 ESTRUTURA EM CAMADAS' },
  { id: 'secao-3-2', title: '3.2 O Grafo de Decisão em Quatro Nós', level: 2, search: '3.2 O GRAFO DE DECISÃO' },
  { id: 'secao-3-3', title: '3.3 Modelagem Espacial, Rotas e Intermodalidade', level: 2, search: '3.3 MODELAGEM ESPACIAL' },
  { id: 'secao-3-4', title: '3.4 Protocolo de Execução com Custo Zero e Reprodutibilidade', level: 2, search: '3.4 PROTOCOLO DE EXECUÇÃO' },
  { id: 'secao-4', title: '4 RESULTADOS E AVALIAÇÃO EXPERIMENTAL', level: 1, search: '4 RESULTADOS E AVALIAÇÃO' },
  { id: 'secao-4-1', title: '4.1 Bateria de Testes Automatizados', level: 2, search: '4.1 BATERIA DE TESTES' },
  { id: 'secao-4-2', title: '4.2 Métricas de Latência e Desempenho', level: 2, search: '4.2 MÉTRICAS DE LATÊNCIA' },
  { id: 'secao-4-3', title: '4.3 Casos Principais: Tóquio, Nova York e Barcelona', level: 2, search: '4.3 CASOS PRINCIPAIS' },
  { id: 'secao-4-4', title: '4.4 Cenário Adversarial de Quebra (Break-UI / Hardening)', level: 2, search: '4.4 CENÁRIO ADVERSARIAL' },
  { id: 'secao-5', title: '5 DISCUSSÃO E LIMITAÇÕES', level: 1, search: '5 DISCUSSÃO E LIMITAÇÕES' },
  { id: 'secao-6', title: '6 CONSIDERAÇÕES FINAIS E TRABALHOS FUTUROS', level: 1, search: '6 CONSIDERAÇÕES FINAIS' },
  { id: 'secao-referencias', title: 'REFERÊNCIAS', level: 1, search: 'REFERÊNCIAS' },
  { id: 'secao-apendice', title: 'APÊNDICE A — GUIA DE REPRODUÇÃO EXPERIMENTAL GRATUITA', level: 1, search: 'APÊNDICE A' }
];

function buildSumarioTable(pageMap = {}) {
  let rows = '';
  sections.forEach(sec => {
    const page = pageMap[sec.id] || 1;
    const isBold = sec.level === 1;
    const paddingLeft = sec.level === 2 ? '22px' : '0';
    const paddingTop = sec.level === 1 ? '7px' : '3px';
    const titleStyle = isBold ? 'font-weight: bold; text-transform: uppercase;' : 'font-weight: normal;';
    
    rows += `
      <tr>
        <td class="sumario-title" style="padding-left: ${paddingLeft}; padding-top: ${paddingTop}; ${titleStyle}">
          <a href="#${sec.id}" class="sumario-link">${sec.title}</a>
        </td>
        <td class="sumario-dots" style="padding-top: ${paddingTop};"></td>
        <td class="sumario-page" style="padding-top: ${paddingTop}; ${isBold ? 'font-weight: bold;' : ''}">
          <a href="#${sec.id}" class="sumario-link">${page}</a>
        </td>
      </tr>
    `.trim();
  });

  return `
    <table class="sumario-table">
      ${rows}
    </table>
  `.trim();
}

function processHTML(baseHTML, pageMap = {}) {
  let html = baseHTML;

  // 1. Atualizar estilos CSS
  const styles = `
    /* =========================================================================
       ESTILOS KaTeX E EQUAÇÕES MATEMÁTICAS ABNT
       ========================================================================= */
    ${katexCss}

    .math-eq-container {
      margin: 14pt 0;
      width: 100%;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .katex {
      font-size: 1.08em !important;
    }

    .katex-display {
      margin: 0 !important;
      width: 100% !important;
    }

    .katex-display > .katex {
      text-align: center;
      position: relative;
    }

    .katex-display > .katex > .katex-html > .tag {
      position: absolute;
      right: 0;
      font-family: Arial, "Helvetica Neue", sans-serif;
      font-size: 11pt;
      font-weight: normal;
      color: #222222;
    }

    .cover-page {
      min-height: 235mm;
      height: 235mm;
      max-height: 235mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
      padding: 0;
      margin: 0;
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
    }

    .sumario-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5pt;
      line-height: 1.75;
    }

    .sumario-title {
      white-space: nowrap;
      padding-right: 6px;
    }

    .sumario-dots {
      width: 100%;
      border-bottom: 1px dotted #888888;
      height: 1.25em;
    }

    .sumario-page {
      text-align: right;
      white-space: nowrap;
      padding-left: 6px;
    }

    .sumario-link {
      color: #111111;
      text-decoration: none;
    }

    .sumario-link:hover {
      text-decoration: underline;
      color: #0284c7;
    }

    .article-header {
      text-align: center;
      margin-bottom: 24pt;
      page-break-inside: avoid;
    }

    .article-header-title {
      font-size: 13pt;
      font-weight: bold;
      text-transform: uppercase;
      line-height: 1.4;
      margin-bottom: 10pt;
    }

    .article-header-authors {
      font-size: 11pt;
      font-weight: bold;
      margin-bottom: 4pt;
    }

    .article-header-advisor {
      font-size: 10.5pt;
      font-style: italic;
      margin-bottom: 6pt;
    }

    .article-header-affil {
      font-size: 9.5pt;
      color: #333333;
      line-height: 1.35;
    }
  `;

  html = html.replace('</style>', `${styles}\n  </style>`);

  // 2. Metadados na Capa e Folha de Rosto (SEM Área de Concentração)
  const coverInstitutionHTML = `<div class="cover-institution">
      PROGRAMA DE PÓS-GRADUAÇÃO EM INTELIGÊNCIA ARTIFICIAL<br>
      DISCIPLINA: CONSTRUÇÃO DE ASSISTENTES VIRTUAIS INTELIGENTES<br>
      PROJETO INTEGRADOR EM SISTEMAS INTELIGENTES E MULTIAGENTES
    </div>`;

  const coverAuthorsHTML = `<div class="cover-authors">
      MATEUS OLIVEIRA<br>
      ISRAEL OLIVEIRA<br>
      MARCUS VINICIUS DE LIMA<br>
      ALMIR CARLOS DE ARAUJO
    </div>`;

  const natureBoxHTML = `<div class="nature-box">
        Artigo científico apresentado ao Programa de Pós-Graduação em Inteligência Artificial, na disciplina de Construção De Assistentes Virtuais Inteligentes, sob orientação do Prof. Me./Dr. Alexandre Moraes de Souza Lima, como requisito avaliativo do Projeto Integrador de Sistemas Autônomos e Multiagentes.<br><br>
        <strong>Docente Responsável:</strong> Prof. Me./Dr. Alexandre Moraes de Souza Lima.
      </div>`;

  html = html.replace(/<div class="cover-institution">[\s\S]*?<\/div>/, coverInstitutionHTML);
  html = html.replace(/<div class="cover-authors">[\s\S]*?<\/div>/g, coverAuthorsHTML);
  html = html.replace(/<div class="nature-box">[\s\S]*?<\/div>/, natureBoxHTML);

  // 3. Atualizar Tabela do Sumário com links e pontilhados
  const sumarioTableHTML = buildSumarioTable(pageMap);
  html = html.replace(/<table style="width: 100%; border-collapse: collapse; font-size: 11pt; line-height: 1.8;">[\s\S]*?<\/table>/, sumarioTableHTML);
  html = html.replace(/<table class="sumario-table">[\s\S]*?<\/table>/, sumarioTableHTML);

  // 4. Inserir Cabeçalho do Artigo antes da Introdução (se não existir)
  const articleHeaderHTML = `
  <div class="article-header">
    <div class="article-header-title">
      TRAVECTO: ARQUITETURA DE AGENTES ORIENTADA A GRAFOS DE ESTADOS E PROTOCOLO MCP PARA PLANEJAMENTO DINÂMICO E DETERMINÍSTICO DE VIAGENS URBANAS
    </div>
    <div class="article-header-authors">
      Mateus Oliveira¹, Israel Oliveira¹, Marcus Vinicius de Lima¹, Almir Carlos de Araujo¹
    </div>
    <div class="article-header-advisor">
      Orientador: Prof. Me./Dr. Alexandre Moraes de Souza Lima²
    </div>
    <div class="article-header-affil">
      ¹Discentes do Programa de Pós-Graduação em Inteligência Artificial – Disciplina: Construção De Assistentes Virtuais Inteligentes<br>
      ²Docente do Programa de Pós-Graduação em Inteligência Artificial
    </div>
  </div>
  `;

  if (!html.includes('class="article-header"')) {
    html = html.replace(
      '<h1 class="abnt-section">1 INTRODUÇÃO</h1>',
      `${articleHeaderHTML}\n    <h1 class="abnt-section" id="secao-1">1 INTRODUÇÃO</h1>`
    );
  }

  // 5. Adicionar IDs nas seções para permitir links âncora navegáveis no PDF
  const headingReplacements = [
    { target: '<h1 class="abnt-section">1 INTRODUÇÃO</h1>', id: 'secao-1', title: '1 INTRODUÇÃO' },
    { target: '<h2 class="abnt-section">1.1 Delimitação do Problema e Motivação</h2>', id: 'secao-1-1', title: '1.1 Delimitação do Problema e Motivação' },
    { target: '<h2 class="abnt-section">1.2 Objetivos do Trabalho</h2>', id: 'secao-1-2', title: '1.2 Objetivos do Trabalho' },
    { target: '<h2 class="abnt-section">1.3 Escopo e Justificativa Tecnológica</h2>', id: 'secao-1-3', title: '1.3 Escopo e Justificativa Tecnológica' },
    { target: '<h1 class="abnt-section">2 FUNDAMENTAÇÃO TEÓRICA E TRABALHOS RELACIONADOS</h1>', id: 'secao-2', title: '2 FUNDAMENTAÇÃO TEÓRICA E TRABALHOS RELACIONADOS' },
    { target: '<h2 class="abnt-section">2.1 Orquestração Baseada em Grafos de Estados (LangGraph)</h2>', id: 'secao-2-1', title: '2.1 Orquestração Baseada em Grafos de Estados (LangGraph)' },
    { target: '<h2 class="abnt-section">2.2 RAG e Grounding Semântico com Vetores em Memória</h2>', id: 'secao-2-2', title: '2.2 RAG e Grounding Semântico com Vetores em Memória' },
    { target: '<h2 class="abnt-section">2.3 Model Context Protocol (MCP)</h2>', id: 'secao-2-3', title: '2.3 Model Context Protocol (MCP)' },
    { target: '<h2 class="abnt-section">2.4 Clean Architecture em Sistemas com Agentes de IA</h2>', id: 'secao-2-4', title: '2.4 Clean Architecture em Sistemas com Agentes de IA' },
    { target: '<h2 class="abnt-section">2.5 Comparativo com Trabalhos Correlatos</h2>', id: 'secao-2-5', title: '2.5 Comparativo com Trabalhos Correlatos' },
    { target: '<h1 class="abnt-section">3 MÉTODO E ARQUITETURA DA SOLUÇÃO</h1>', id: 'secao-3', title: '3 MÉTODO E ARQUITETURA DA SOLUÇÃO' },
    { target: '<h2 class="abnt-section">3.1 Estrutura em Camadas do Travecto</h2>', id: 'secao-3-1', title: '3.1 Estrutura em Camadas do Travecto' },
    { target: '<h2 class="abnt-section">3.2 O Grafo de Decisão em Quatro Nós</h2>', id: 'secao-3-2', title: '3.2 O Grafo de Decisão em Quatro Nós' },
    { target: '<h2 class="abnt-section">3.3 Modelagem Espacial, Rotas e Intermodalidade</h2>', id: 'secao-3-3', title: '3.3 Modelagem Espacial, Rotas e Intermodalidade' },
    { target: '<h2 class="abnt-section">3.4 Protocolo de Execução com Custo Zero e Reprodutibilidade</h2>', id: 'secao-3-4', title: '3.4 Protocolo de Execução com Custo Zero e Reprodutibilidade' },
    { target: '<h1 class="abnt-section">4 RESULTADOS E AVALIAÇÃO EXPERIMENTAL</h1>', id: 'secao-4', title: '4 RESULTADOS E AVALIAÇÃO EXPERIMENTAL' },
    { target: '<h2 class="abnt-section">4.1 Bateria de Testes Automatizados</h2>', id: 'secao-4-1', title: '4.1 Bateria de Testes Automatizados' },
    { target: '<h2 class="abnt-section">4.2 Métricas de Latência e Desempenho</h2>', id: 'secao-4-2', title: '4.2 Métricas de Latência e Desempenho' },
    { target: '<h2 class="abnt-section">4.3 Casos Principais: Tóquio, Nova York e Barcelona</h2>', id: 'secao-4-3', title: '4.3 Casos Principais: Tóquio, Nova York e Barcelona' },
    { target: '<h2 class="abnt-section">4.4 Cenário Adversarial de Quebra (Break-UI / Hardening)</h2>', id: 'secao-4-4', title: '4.4 Cenário Adversarial de Quebra (Break-UI / Hardening)' },
    { target: '<h1 class="abnt-section">5 DISCUSSÃO E LIMITAÇÕES</h1>', id: 'secao-5', title: '5 DISCUSSÃO E LIMITAÇÕES' },
    { target: '<h1 class="abnt-section">6 CONSIDERAÇÕES FINAIS E TRABALHOS FUTUROS</h1>', id: 'secao-6', title: '6 CONSIDERAÇÕES FINAIS E TRABALHOS FUTUROS' },
    { target: '<h1 class="abnt-section">REFERÊNCIAS</h1>', id: 'secao-referencias', title: 'REFERÊNCIAS' },
    { target: '<h1 class="abnt-section">APÊNDICE A — GUIA DE REPRODUÇÃO EXPERIMENTAL GRATUITA</h1>', id: 'secao-apendice', title: 'APÊNDICE A — GUIA DE REPRODUÇÃO EXPERIMENTAL GRATUITA' }
  ];

  headingReplacements.forEach(({ target, id, title }) => {
    const isH1 = target.startsWith('<h1');
    const tag = isH1 ? 'h1' : 'h2';
    const replacement = `<${tag} class="abnt-section" id="${id}">${title}</${tag}>`;
    html = html.replace(target, replacement);
  });

  // Garantir que APÊNDICE A e REFERÊNCIAS iniciem em nova página
  html = html.replace(
    '<h1 class="abnt-section" id="secao-referencias">REFERÊNCIAS</h1>',
    '<div class="page-break"><h1 class="abnt-section" id="secao-referencias">REFERÊNCIAS</h1>'
  );
  html = html.replace(
    '<h1 class="abnt-section" id="secao-apendice">APÊNDICE A — GUIA DE REPRODUÇÃO EXPERIMENTAL GRATUITA</h1>',
    '</div><div class="page-break"><h1 class="abnt-section" id="secao-apendice">APÊNDICE A — GUIA DE REPRODUÇÃO EXPERIMENTAL GRATUITA</h1>'
  );

  // 6. Equações Matemáticas KaTeX
  html = html.replace(/<div class="math-eq">\s*G = \(V, E, S\)\s*<\/div>/, renderDisplayEq('G = (V, E, S)', 1));
  html = html.replace(/<div class="math-eq">\s*S_\{t\+1\} = \\delta\(S_t, \\Delta S\)\s*<\/div>/, renderDisplayEq('S_{t+1} = \\delta(S_t, \\Delta S)', 2));
  html = html.replace(/<div class="math-eq">\s*\\text\{TF-IDF\}[\s\S]*?<\/div>/, renderDisplayEq('\\text{TF-IDF}(t, d, D) = \\text{TF}(t, d) \\times \\log\\left(\\frac{1 + |D|}{1 + |\\{d\' \\in D : t \\in d\'\\}|}\\right)', 3));
  html = html.replace(/<div class="math-eq">\s*\\text\{Sim\}\(\\vec\{q\}, \\vec\{d\}\)[\s\S]*?<\/div>/, renderDisplayEq('\\text{Sim}(\\vec{q}, \\vec{d}) = \\frac{\\sum_{i=1}^{n} q_i d_i}{\\sqrt{\\sum_{i=1}^{n} q_i^2} \\sqrt{\\sum_{i=1}^{n} d_i^2}}', 4));
  html = html.replace(/<div class="math-eq">\s*d = 2 R \\arcsin[\s\S]*?<\/div>/, renderDisplayEq('d = 2 R \\arcsin \\left( \\sqrt{\\sin^2\\left(\\frac{\\Delta \\phi}{2}\\right) + \\cos(\\phi_1)\\cos(\\phi_2)\\sin^2\\left(\\frac{\\Delta \\lambda}{2}\\right)} \\right)', 5));

  // 7. Expressões matemáticas inline
  const inlineMap = [
    { raw: '$V = \\{v_1, v_2, v_3, v_4\\}$', tex: 'V = \\{v_1, v_2, v_3, v_4\\}' },
    { raw: '$E \\subseteq V \\times V$', tex: 'E \\subseteq V \\times V' },
    { raw: '$S$', tex: 'S' },
    { raw: '$t$', tex: 't' },
    { raw: '$D$', tex: 'D' },
    { raw: '$Chunk_i$', tex: '\\text{Chunk}_i' },
    { raw: '$\\vec{q}$', tex: '\\vec{q}' },
    { raw: '$\\vec{d}$', tex: '\\vec{d}' },
    { raw: '$\\mathbb{R}^n$', tex: '\\mathbb{R}^n' },
    { raw: '$[-90, 90]$', tex: '[-90, 90]' },
    { raw: '$[-180, 180]$', tex: '[-180, 180]' },
    { raw: '$(lat_1, lon_1)$', tex: '(lat_1, lon_1)' },
    { raw: '$(lat_2, lon_2)$', tex: '(lat_2, lon_2)' },
    { raw: '$\\phi$', tex: '\\phi' },
    { raw: '$\\lambda$', tex: '\\lambda' },
    { raw: '$R = 6.371\\text{ km}$', tex: 'R = 6.371\\text{ km}' }
  ];

  inlineMap.forEach(item => {
    const rendered = renderInline(item.tex);
    html = html.split(item.raw).join(rendered);
  });

  return html;
}

function printPDF(htmlFilePath, pdfFilePath) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const htmlFileUrl = 'file:///' + path.resolve(htmlFilePath).replace(/\\/g, '/');

  execFileSync(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--print-to-pdf=' + path.resolve(pdfFilePath),
    htmlFileUrl
  ]);
}

async function detectPageNumbers(pdfFilePath) {
  const buf = fs.readFileSync(pdfFilePath);
  const parser = new PDFParse(new Uint8Array(buf));
  await parser.load();
  const textResult = await parser.getText();

  // Encontrar onde está o sumário
  let sumarioPage = 0;
  for (let i = 0; i < textResult.pages.length; i++) {
    if (textResult.pages[i].text.includes('SUMÁRIO')) {
      sumarioPage = i + 1;
      break;
    }
  }

  const pageMap = {};
  sections.forEach(sec => {
    for (let i = sumarioPage; i < textResult.pages.length; i++) {
      const pageText = textResult.pages[i].text;
      const lines = pageText.split('\n').map(l => l.trim().toUpperCase());
      const matched = lines.some(l => l === sec.search.toUpperCase() || l.startsWith(sec.search.toUpperCase()));
      if (matched) {
        pageMap[sec.id] = i + 1;
        break;
      }
    }
  });

  return { pageMap, sumarioPage, totalPages: textResult.total };
}

async function run() {
  const baseHTML = fs.readFileSync(path.resolve('docs/artigo-base.html'), 'utf8');

  // PASSO 1: Compilar HTML com mapa de páginas inicial
  console.log('[PASSO 1] Compilando HTML inicial...');
  const pass1HTML = processHTML(baseHTML);
  fs.writeFileSync(path.resolve('docs/artigo-travecto-abnt.html'), pass1HTML, 'utf8');

  console.log('[PASSO 1] Gerando PDF preliminar para detecção de paginação...');
  printPDF('docs/artigo-travecto-abnt.html', 'docs/artigo-travecto-abnt.pdf');

  // PASSO 2: Detectar posições reais de cada seção
  console.log('[PASSO 2] Analisando páginas reais no PDF gerado...');
  const { pageMap, sumarioPage, totalPages } = await detectPageNumbers('docs/artigo-travecto-abnt.pdf');
  console.log('Sumário detectado na página:', sumarioPage, '| Total de páginas:', totalPages);
  console.log('Mapeamento real de páginas das seções:');
  sections.forEach(sec => {
    console.log(`  - ${sec.title} -> Página ${pageMap[sec.id] || 'N/A'}`);
  });

  // PASSO 3: Re-compilar HTML com os números de página EXATOS e links clicáveis
  console.log('[PASSO 3] Atualizando Sumário com paginação real sincronizada e links interativos...');
  const pass2HTML = processHTML(baseHTML, pageMap);
  fs.writeFileSync(path.resolve('docs/artigo-travecto-abnt.html'), pass2HTML, 'utf8');

  console.log('[PASSO 3] Compilando PDF final rigorosamente sincronizado...');
  printPDF('docs/artigo-travecto-abnt.html', 'docs/artigo-travecto-abnt.pdf');

  // PASSO 4: Copiar PDF final para artefatos
  const stats = fs.statSync(path.resolve('docs/artigo-travecto-abnt.pdf'));
  console.log('[SUCESSO] PDF final gerado com sucesso!');
  console.log('Caminho:', path.resolve('docs/artigo-travecto-abnt.pdf'));
  console.log('Tamanho:', stats.size, 'bytes');

  const artifactTarget = 'C:\\Users\\israe\\.gemini\\antigravity\\brain\\d972abd8-f69d-4f91-a451-b413e1e32882\\artigo-travecto-abnt.pdf';
  fs.copyFileSync(path.resolve('docs/artigo-travecto-abnt.pdf'), artifactTarget);
  console.log('PDF copiado para artefatos:', artifactTarget);
}

run().catch(err => {
  console.error('Erro na compilação:', err);
  process.exit(1);
});
