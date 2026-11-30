const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const htmlPath = path.resolve('docs/artigo-travecto-abnt.html');
const pdfPath = path.resolve('docs/artigo-travecto-abnt.pdf');

if (!fs.existsSync(htmlPath)) {
  console.error('Erro: Arquivo HTML não encontrado:', htmlPath);
  process.exit(1);
}

// Procurar executável do Chrome ou Edge
const possibleBrowsers = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];

const browserExe = possibleBrowsers.find(p => fs.existsSync(p));

if (!browserExe) {
  console.error('Nenhum navegador compatível (Chrome ou Edge) encontrado para impressão PDF.');
  process.exit(1);
}

console.log('Utilizando navegador:', browserExe);
console.log('Gerando PDF a partir de:', htmlPath);

const args = [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  '--print-to-pdf=' + pdfPath,
  'file:///' + htmlPath.replace(/\\/g, '/')
];

execFile(browserExe, args, (err, stdout, stderr) => {
  if (err) {
    console.error('Erro ao gerar PDF:', err);
    process.exit(1);
  }
  
  if (fs.existsSync(pdfPath)) {
    const stats = fs.statSync(pdfPath);
    console.log('PDF gerado com sucesso!');
    console.log('Caminho:', pdfPath);
    console.log('Tamanho:', stats.size, 'bytes');
  } else {
    console.error('Erro: O arquivo PDF não foi criado.');
    process.exit(1);
  }
});
