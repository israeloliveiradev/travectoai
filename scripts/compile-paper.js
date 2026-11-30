const fs = require('fs');
const path = require('path');
const katex = require('katex');
const { execFileSync } = require('child_process');

console.log('=== Compilação do Artigo Acadêmico ABNT - Travecto ===');

// 1. Garantir que as fontes do KaTeX estejam em docs/fonts
const fontsSrc = path.resolve('node_modules/katex/dist/fonts');
const fontsDest = path.resolve('docs/fonts');
if (!fs.existsSync(fontsDest)) {
  fs.mkdirSync(fontsDest, { recursive: true });
}
if (fs.existsSync(fontsSrc)) {
  fs.readdirSync(fontsSrc).forEach(f => {
    fs.copyFileSync(path.join(fontsSrc, f), path.join(fontsDest, f));
  });
  console.log('[OK] 60 fontes KaTeX sincronizadas em docs/fonts.');
}

const katexCss = fs.readFileSync(path.resolve('node_modules/katex/dist/katex.min.css'), 'utf8');

// Helper para renderizar fórmulas matemáticas em exibição com tag ABNT
function renderDisplayEq(tex, num) {
  const rendered = katex.renderToString(`${tex} \\tag{${num}}`, {
    displayMode: true,
    output: 'htmlAndMathml',
    throwOnError: true
  });
  return `
    <div class="math-eq-container" id="equation-${num}">
      ${rendered}
    </div>
  `.trim();
}

// Helper para renderizar fórmulas inline
function renderInline(tex) {
  return katex.renderToString(tex, {
    displayMode: false,
    output: 'htmlAndMathml',
    throwOnError: false
  });
}

// Fórmulas principais numeradas (ABNT)
const eq1 = renderDisplayEq('G = (V, E, S)', 1);
const eq2 = renderDisplayEq('S_{t+1} = \\delta(S_t, \\Delta S)', 2);
const eq3 = renderDisplayEq('\\text{TF-IDF}(t, d, D) = \\text{TF}(t, d) \\times \\log\\left(\\frac{1 + |D|}{1 + |\\{d\' \\in D : t \\in d\'\\}|}\\right)', 3);
const eq4 = renderDisplayEq('\\text{Sim}(\\vec{q}, \\vec{d}) = \\frac{\\sum_{i=1}^{n} q_i d_i}{\\sqrt{\\sum_{i=1}^{n} q_i^2} \\sqrt{\\sum_{i=1}^{n} d_i^2}}', 4);
const eq5 = renderDisplayEq('d = 2 R \\arcsin \\left( \\sqrt{\\sin^2\\left(\\frac{\\Delta \\phi}{2}\\right) + \\cos(\\phi_1)\\cos(\\phi_2)\\sin^2\\left(\\frac{\\Delta \\lambda}{2}\\right)} \\right)', 5);

// 2. Carregar o HTML atual
let html = fs.readFileSync(path.resolve('docs/artigo-travecto-abnt.html'), 'utf8');

// Substituir bloco de estilo KaTeX e de equações
const mathStyles = `
    /* =========================================================================
       ESTILOS KaTeX E EQUAÇÕES MATEMÁTICAS ABNT
       ========================================================================= */
    ${katexCss}

    .math-eq-container {
      margin: 16pt 0;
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

// Substituir estilos
if (html.includes('ESTILOS KaTeX E EQUAÇÕES MATEMÁTICAS ABNT')) {
  html = html.replace(/\/\* =========================================================================\s*ESTILOS KaTeX[\s\S]*?\.article-header-affil\s*\{[\s\S]*?\}/, mathStyles);
} else {
  html = html.replace('</style>', `${mathStyles}\n  </style>`);
}

// 3. Metadados Oficiais
const instituicaoHTML = `<div class="cover-institution">
      PROGRAMA DE PÓS-GRADUAÇÃO EM INTELIGÊNCIA ARTIFICIAL<br>
      DISCIPLINA: CONSTRUÇÃO DE ASSISTENTES VIRTUAIS INTELIGENTES<br>
      PROJETO INTEGRADOR EM SISTEMAS INTELIGENTES E MULTIAGENTES
    </div>`;

const autoresHTML = `<div class="cover-authors">
      MATEUS OLIVEIRA<br>
      ISRAEL OLIVEIRA<br>
      MARCUS VINICIUS DE LIMA<br>
      ALMIR CARLOS DE ARAUJO
    </div>`;

const folhaRostoNaturezaHTML = `<div class="nature-box">
        Artigo científico apresentado ao Programa de Pós-Graduação em Inteligência Artificial, na disciplina de Construção De Assistentes Virtuais Inteligentes, sob orientação do Prof. Me./Dr. Alexandre Moraes de Souza Lima, como requisito avaliativo do Projeto Integrador de Sistemas Autônomos e Multiagentes.<br><br>
        <strong>Área de Concentração:</strong> Inteligência Artificial Aplicada e Assistentes Virtuais Inteligentes.<br>
        <strong>Docente Responsável:</strong> Prof. Me./Dr. Alexandre Moraes de Souza Lima.
      </div>`;

// Substituir na Capa
html = html.replace(/<div class="cover-institution">[\s\S]*?<\/div>/, instituicaoHTML);

// Substituir TODOS os blocos de autores da Capa e Folha de Rosto
html = html.replace(/<div class="cover-authors">[\s\S]*?<\/div>/g, autoresHTML);

// Substituir bloco da natureza do trabalho na Folha de Rosto
html = html.replace(/<div class="nature-box">[\s\S]*?<\/div>/, folhaRostoNaturezaHTML);

// 4. Cabeçalho no início da Seção 1 (após o Sumário)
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
    '<!-- 5. CORPO DO ARTIGO: 1 INTRODUÇÃO                                          -->\n  <!-- ========================================================================= -->\n  <div class="page-break">\n    <h1 class="abnt-section">1 INTRODUÇÃO</h1>',
    `<!-- 5. CORPO DO ARTIGO: 1 INTRODUÇÃO                                          -->\n  <!-- ========================================================================= -->\n  <div class="page-break">\n    ${articleHeaderHTML}\n    <h1 class="abnt-section">1 INTRODUÇÃO</h1>`
  );
}

// 5. Garantir a substituição das equações de exibição (display mode)
// Equação 1
html = html.replace(/<div class="math-eq-container" id="equation-1">[\s\S]*?<\/div>\s*<\/div>/, eq1);
// Equação 2
html = html.replace(/<div class="math-eq-container" id="equation-2">[\s\S]*?<\/div>\s*<\/div>/, eq2);
// Equação 3
html = html.replace(/<div class="math-eq-container" id="equation-3">[\s\S]*?<\/div>\s*<\/div>/, eq3);
// Equação 4 (Cosine Similarity destacada pelo usuário)
html = html.replace(/<div class="math-eq-container" id="equation-4">[\s\S]*?<\/div>\s*<\/div>/, eq4);
// Equação 5 (Haversine)
html = html.replace(/<div class="math-eq-container" id="equation-5">[\s\S]*?<\/div>\s*<\/div>/, eq5);

// 6. Substituição sistemática de expressões matemáticas inline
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

// Salvar HTML processado
fs.writeFileSync(path.resolve('docs/artigo-travecto-abnt.html'), html, 'utf8');
console.log('[OK] docs/artigo-travecto-abnt.html atualizado.');

// 7. Compilar PDF via Chrome Headless
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const pdfPath = path.resolve('docs/artigo-travecto-abnt.pdf');
const htmlFileUrl = 'file:///' + path.resolve('docs/artigo-travecto-abnt.html').replace(/\\/g, '/');

console.log('Compilando PDF headless via Chrome...');
execFileSync(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  '--print-to-pdf=' + pdfPath,
  htmlFileUrl
]);

const stats = fs.statSync(pdfPath);
console.log('[OK] PDF gerado com sucesso!');
console.log('Caminho:', pdfPath);
console.log('Tamanho:', stats.size, 'bytes');

// 8. Copiar PDF para o diretório de artefatos
const artifactTarget = 'C:\\Users\\israe\\.gemini\\antigravity\\brain\\d972abd8-f69d-4f91-a451-b413e1e32882\\artigo-travecto-abnt.pdf';
fs.copyFileSync(pdfPath, artifactTarget);
console.log('[OK] PDF copiado para o diretório de artefatos:', artifactTarget);
