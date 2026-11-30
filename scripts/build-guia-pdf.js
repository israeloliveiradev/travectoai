const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const katex = require('katex');
const { execFileSync } = require('child_process');

console.log('=== Compilador do Guia de Defesa da Banca em PDF ===');

const mdPath = path.resolve('docs/evidencias/GUIA_DEFESA_BANCA.md');
const htmlPath = path.resolve('docs/evidencias/GUIA_DEFESA_BANCA.html');
const pdfPath = path.resolve('docs/evidencias/GUIA_DEFESA_BANCA.pdf');

if (!fs.existsSync(mdPath)) {
  console.error('Arquivo Markdown não encontrado:', mdPath);
  process.exit(1);
}

let md = fs.readFileSync(mdPath, 'utf8');

// 1. Renderizar fórmulas LaTeX KaTeX antes do Markdown
md = md.replace(/\$\$([\s\S]+?)\$\$/g, (match, tex) => {
  try {
    return katex.renderToString(tex.trim(), { displayMode: true, output: 'htmlAndMathml' });
  } catch (e) {
    return match;
  }
});

md = md.replace(/\$([^\$\n]+?)\$/g, (match, tex) => {
  try {
    return katex.renderToString(tex.trim(), { displayMode: false, output: 'htmlAndMathml' });
  } catch (e) {
    return match;
  }
});

// 2. Tratar blocos de carrossel para impressão (transformar em grid de imagens elegantes)
md = md.replace(/````carousel([\s\S]*?)````/g, (match, inner) => {
  const slides = inner.split(/<!--\s*slide\s*-->/);
  let htmlGrid = '<div class="image-gallery">\n';
  slides.forEach(slide => {
    const trimmed = slide.trim();
    if (trimmed) {
      const imgMatch = trimmed.match(/!\[([^\]]*)\]\(([^)]+)\)/);
      if (imgMatch) {
        const alt = imgMatch[1];
        const src = imgMatch[2];
        htmlGrid += `
          <div class="gallery-item">
            <img src="${src}" alt="${alt}">
            <div class="gallery-caption">${alt}</div>
          </div>
        `.trim();
      }
    }
  });
  htmlGrid += '\n</div>';
  return htmlGrid;
});

// Tratar imagens soltas
md = md.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, src) => {
  return `
    <div class="single-image">
      <img src="${src}" alt="${alt}">
      <div class="gallery-caption">${alt}</div>
    </div>
  `.trim();
});

// 3. Converter Markdown para HTML
const bodyContent = marked.parse(md);

// 4. CSS do KaTeX
const katexCss = fs.readFileSync(path.resolve('node_modules/katex/dist/katex.min.css'), 'utf8');

// 5. Montar HTML Completo com Estilo Profissional de Impressão
const fullHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Travecto — Guia Completo de Defesa e Apresentação para a Banca</title>
  <style>
    /* =========================================================================
       ESTILOS EXECUTIVOS PARA O DOSSIÊ DA BANCA
       ========================================================================= */
    @page {
      size: A4 portrait;
      margin: 18mm 15mm 18mm 15mm;
      @top-right {
        content: "Travecto — Dossiê de Defesa | Pág. " counter(page);
        font-family: Arial, "Helvetica Neue", sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }
      @bottom-center {
        content: "Programa de Pós-Graduação em Inteligência Artificial — Construção De Assistentes Virtuais Inteligentes";
        font-family: Arial, "Helvetica Neue", sans-serif;
        font-size: 8pt;
        color: #94a3b8;
      }
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    body {
      font-family: Arial, "Helvetica Neue", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 10.5pt;
      line-height: 1.5;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 0;
    }

    ${katexCss}

    h1 {
      font-size: 16pt;
      font-weight: bold;
      color: #0f172a;
      border-bottom: 2pt solid #0284c7;
      padding-bottom: 6pt;
      margin-top: 18pt;
      margin-bottom: 12pt;
      page-break-after: avoid;
    }

    h2 {
      font-size: 13pt;
      font-weight: bold;
      color: #0369a1;
      border-bottom: 1pt solid #e2e8f0;
      padding-bottom: 4pt;
      margin-top: 16pt;
      margin-bottom: 8pt;
      page-break-after: avoid;
    }

    h3 {
      font-size: 11.5pt;
      font-weight: bold;
      color: #0f172a;
      margin-top: 14pt;
      margin-bottom: 6pt;
      page-break-after: avoid;
    }

    h4 {
      font-size: 10.5pt;
      font-weight: bold;
      color: #334155;
      margin-top: 10pt;
      margin-bottom: 4pt;
      page-break-after: avoid;
    }

    p {
      margin: 0 0 8pt 0;
      text-align: justify;
    }

    blockquote {
      background-color: #f8fafc;
      border-left: 4pt solid #0284c7;
      margin: 10pt 0;
      padding: 8pt 12pt;
      font-size: 9.5pt;
      color: #334155;
      border-radius: 0 6px 6px 0;
    }

    blockquote p {
      margin: 0 0 4pt 0;
      text-align: left;
    }

    blockquote p:last-child {
      margin-bottom: 0;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9pt;
      margin: 12pt 0;
      page-break-inside: avoid;
    }

    table th {
      background-color: #0f172a;
      color: #ffffff;
      padding: 6pt 8pt;
      text-align: left;
      font-weight: bold;
      border: 1px solid #0f172a;
    }

    table td {
      padding: 5pt 8pt;
      border: 1px solid #cbd5e1;
      vertical-align: top;
    }

    table tr:nth-child(even) td {
      background-color: #f8fafc;
    }

    code {
      font-family: "Courier New", Courier, monospace;
      font-size: 8.5pt;
      background-color: #f1f5f9;
      padding: 1pt 3pt;
      border-radius: 3pt;
      color: #0f172a;
    }

    pre {
      background-color: #0f172a;
      color: #f8fafc;
      padding: 8pt 10pt;
      border-radius: 6px;
      font-family: "Courier New", Courier, monospace;
      font-size: 8pt;
      line-height: 1.35;
      overflow-x: hidden;
      white-space: pre-wrap;
      word-wrap: break-word;
      margin: 10pt 0;
      page-break-inside: avoid;
    }

    pre code {
      background-color: transparent;
      color: inherit;
      padding: 0;
    }

    ul, ol {
      margin: 0 0 8pt 0;
      padding-left: 18pt;
    }

    li {
      margin-bottom: 3pt;
    }

    hr {
      border: 0;
      border-top: 1pt solid #e2e8f0;
      margin: 16pt 0;
    }

    /* Imagens e Galeria */
    .image-gallery {
      display: flex;
      flex-direction: column;
      gap: 12pt;
      margin: 12pt 0;
      page-break-inside: avoid;
    }

    .gallery-item, .single-image {
      text-align: center;
      margin: 10pt 0;
      page-break-inside: avoid;
    }

    .gallery-item img, .single-image img {
      max-width: 95%;
      height: auto;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.06);
    }

    .gallery-caption {
      font-size: 8.5pt;
      font-weight: bold;
      color: #475569;
      margin-top: 4pt;
      text-align: center;
    }

    .page-break {
      page-break-after: always;
      break-after: page;
    }
  </style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;

fs.writeFileSync(htmlPath, fullHtml, 'utf8');
console.log('HTML do Guia gerado em:', htmlPath);

// 6. Executar Chrome Headless para Gerar o PDF
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const htmlFileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');

console.log('Compilando PDF via Chrome headless...');
execFileSync(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  '--print-to-pdf=' + pdfPath,
  htmlFileUrl
]);

const stats = fs.statSync(pdfPath);
console.log('[SUCESSO] Guia de Defesa em PDF gerado!');
console.log('Caminho:', pdfPath);
console.log('Tamanho:', stats.size, 'bytes');

// 7. Copiar para o diretório de artefatos
const artifactTarget = 'C:\\Users\\israe\\.gemini\\antigravity\\brain\\d972abd8-f69d-4f91-a451-b413e1e32882\\GUIA_DEFESA_BANCA.pdf';
fs.copyFileSync(pdfPath, artifactTarget);
console.log('Copiado para pasta de artefatos:', artifactTarget);
