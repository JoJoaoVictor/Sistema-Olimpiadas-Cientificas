// src/utils/exportarQuestaoTex.js
//
// Exporta uma questão como arquivo .tex (ou .zip com .tex + imagem, quando
// a questão tem imagem). Gerado 100% no front, a partir dos dados já carregados.
//
// Convenção assumida (a mesma do LatexText): a matemática está entre
// $...$, $$...$$, \(...\) ou \[...\]. Fora disso é texto comum, onde
// escapamos apenas % & # _ (caracteres que quebram a compilação).

// Captura trechos de matemática (grupo único => índices ímpares do split)
const MATH_REGEX = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/g;

const PREAMBULO = String.raw`\documentclass[12pt,a4paper]{article}
\usepackage[utf8]{inputenc}
\usepackage[T1]{fontenc}
\usepackage[brazilian]{babel}
\usepackage{amsmath,amssymb,amsfonts}
\usepackage{graphicx}
\usepackage{enumitem}
\usepackage[margin=2.5cm]{geometry}
\setlength{\parindent}{0pt}
\setlength{\parskip}{6pt}`;

// ---------------------------------------------------------------------------
// Conversão de texto
// ---------------------------------------------------------------------------

// Escapa % & # _ que ainda não estejam escapados
const escaparTexto = (s) =>
  s.replace(/\\?([%&#_])/g, (m, c) => (m.startsWith('\\') ? m : `\\${c}`));

// Parágrafos (linha em branco) são mantidos; quebra simples vira \\
const quebrarLinhas = (s) =>
  s
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, ' \\\\\n'))
    .join('\n\n');

function paraLatex(texto = '') {
  return String(texto)
    .replace(/\r\n/g, '\n')
    .trim()
    .split(MATH_REGEX)
    .map((parte, i) => (i % 2 === 1 ? parte : quebrarLinhas(escaparTexto(parte))))
    .join('');
}

// Valor para comentário LaTeX: sem quebras de linha
const comentario = (v) => String(v ?? '-').replace(/\s+/g, ' ').trim() || '-';

function alternativasLatex(texto) {
  if (!texto) return '';

  const alt = {};
  String(texto)
    .replace(/\r\n/g, '\n')
    .split('\n')
    .forEach((linha) => {
      const m = linha.match(/^([a-e])\)\s*(.*)$/i);
      if (m) alt[m[1].toUpperCase()] = m[2].trim();
    });

  // Mesmo critério da tela: só formata como lista se houver as 5 alternativas
  if (Object.keys(alt).length === 5) {
    const itens = ['A', 'B', 'C', 'D', 'E'].map((k) => `  \\item ${paraLatex(alt[k])}`);
    return [
      '\\begin{enumerate}[label=\\textbf{\\Alph*)}, leftmargin=*]',
      ...itens,
      '\\end{enumerate}',
    ].join('\n');
  }
  return paraLatex(texto);
}

// ---------------------------------------------------------------------------
// Nome de arquivo e download
// ---------------------------------------------------------------------------

export function nomeArquivoQuestao(q) {
  const slug = String(q?.name || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 50);
  return `questao-${q?.id}${slug ? `-${slug}` : ''}`;
}

function baixar(blob, nome) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function buscarImagem(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const ext = (blob.type.split('/')[1] || url.split('.').pop() || 'png')
      .replace('jpeg', 'jpg')
      .split('+')[0];
    return { blob, ext };
  } catch (err) {
    console.warn('Imagem não incluída no .tex:', err);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Montagem do documento
// ---------------------------------------------------------------------------

function montarTex(q, nomeImagem, incluirResolucao) {
  const linhas = [];

  linhas.push('% ============================================================');
  linhas.push(`% Questão #${q.id} — ${comentario(q.name)}`);
  linhas.push(`% Série/Ano: ${comentario(q.grauName)} | Nível: ${comentario(q.phaseLevel)} | Dificuldade: ${comentario(q.difficultyLevel)}`);
  linhas.push(`% Tema BNCC: ${comentario(q.bnccTheme)} | Habilidade: ${comentario(q.abilityCode)}`);
  linhas.push(`% Exportado em ${new Date().toLocaleDateString('pt-BR')}`);
  linhas.push('% ============================================================');
  linhas.push(PREAMBULO);
  linhas.push('');
  linhas.push('\\begin{document}');
  linhas.push('');
  linhas.push('% ===== INÍCIO DA QUESTÃO (copie daqui para a sua prova) =====');
  linhas.push('\\noindent');
  linhas.push(paraLatex(q.questionStatement || '(sem enunciado)'));
  linhas.push('');

  if (nomeImagem) {
    linhas.push('\\begin{center}');
    linhas.push(`  \\includegraphics[width=0.6\\linewidth,keepaspectratio]{${nomeImagem}}`);
    linhas.push('\\end{center}');
    linhas.push('');
  } else if (q.imageURL) {
    linhas.push('% ATENÇÃO: não foi possível incluir a imagem automaticamente.');
    linhas.push(`% Baixe em: ${q.imageURL}`);
    linhas.push('% \\begin{center}\\includegraphics[width=0.6\\linewidth]{ARQUIVO}\\end{center}');
    linhas.push('');
  }

  const alternativas = alternativasLatex(q.alternatives);
  if (alternativas) {
    linhas.push(alternativas);
    linhas.push('');
  }
  linhas.push('% ===== FIM DA QUESTÃO =====');

  if (incluirResolucao) {
    linhas.push('');
    linhas.push('% ===== GABARITO E RESOLUÇÃO (apague se não precisar) =====');
    linhas.push('\\bigskip');
    linhas.push(`\\noindent\\textbf{Gabarito:} ${paraLatex(q.correctAlternative || '-')}`);
    if (q.detailedResolution) {
      linhas.push('');
      linhas.push('\\noindent\\textbf{Resolução:}');
      linhas.push('');
      linhas.push(paraLatex(q.detailedResolution));
    }
    linhas.push('% ===== FIM DO GABARITO =====');
  }

  linhas.push('');
  linhas.push('\\end{document}');
  linhas.push('');

  return linhas.join('\n');
}

// ---------------------------------------------------------------------------
// API pública
// ---------------------------------------------------------------------------

export async function exportarQuestaoTex(q, { incluirResolucao = true } = {}) {
  const base = nomeArquivoQuestao(q);
  const imagem = q.imageURL ? await buscarImagem(q.imageURL) : null;
  const nomeImagem = imagem ? `imagem-questao-${q.id}.${imagem.ext}` : null;

  const tex = montarTex(q, nomeImagem, incluirResolucao);

  // Sem imagem: baixa só o .tex
  if (!imagem) {
    baixar(new Blob([tex], { type: 'application/x-tex;charset=utf-8' }), `${base}.tex`);
    return;
  }

  // Com imagem: .zip com .tex + imagem lado a lado (compila direto)
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  zip.file(`${base}.tex`, tex);
  zip.file(nomeImagem, imagem.blob);
  baixar(await zip.generateAsync({ type: 'blob' }), `${base}.zip`);
}
