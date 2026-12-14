// Paginação estilo "Goooogle", com tema Olimpíadas de Matemática:
//
//   Olimp í í í í í í í í í adas     <- cada "í" é uma página (cores dos anéis olímpicos)
//         1 2 3 4 5 6 7 8 9 10
//
// Uso (ao lado do Projects.jsx):
//   <Paginacao
//     paginaAtual={paginaAtual}
//     totalPaginas={totalPaginas}
//     totalItens={filteredProjects.length}
//     porPagina={POR_PAGINA}
//     onChange={mudarPagina}
//   />

import styles from './Paginacao.module.css';

// Cores dos anéis olímpicos (azul, amarelo, preto, verde, vermelho)
const CORES = [
  { cor: '#0085C7', texto: '#ffffff' },
  { cor: '#F4C300', texto: '#2b2b2b' },
  { cor: '#2B2B2B', texto: '#ffffff' },
  { cor: '#009F3D', texto: '#ffffff' },
  { cor: '#DF0024', texto: '#ffffff' },
];

const TAMANHO_JANELA = 10; // máximo de páginas visíveis ao mesmo tempo (como no Google)

function janelaDePaginas(atual, total, tamanho = TAMANHO_JANELA) {
  let inicio = Math.max(1, atual - Math.floor(tamanho / 2));
  const fim = Math.min(total, inicio + tamanho - 1);
  inicio = Math.max(1, fim - tamanho + 1);
  return Array.from({ length: fim - inicio + 1 }, (_, i) => inicio + i);
}

export default function Paginacao({ paginaAtual, totalPaginas, totalItens, porPagina, onChange }) {
  if (totalPaginas <= 1) return null;

  const paginas = janelaDePaginas(paginaAtual, totalPaginas);
  const inicioItem = (paginaAtual - 1) * porPagina + 1;
  const fimItem = Math.min(paginaAtual * porPagina, totalItens);

  // Sequência de colunas: "Olimp" + páginas (í) + "adas"
  const colunas = [
    ...'Olimp'.split('').map((l) => ({ tipo: 'letra', l })),
    ...paginas.map((p) => ({ tipo: 'pagina', p })),
    ...'adas'.split('').map((l) => ({ tipo: 'letra', l })),
  ];

  return (
    <nav className={styles.paginacao} aria-label="Paginação das questões">
      <div className={styles.linha}>
        <button
          type="button"
          className={styles.nav}
          onClick={() => onChange(paginaAtual - 1)}
          disabled={paginaAtual === 1}
        >
          <span className={styles.simbolo} aria-hidden="true">‹</span> Anterior
        </button>

        <div className={styles.trilha}>
          {colunas.map((c, idx) => {
            const { cor, texto } = CORES[idx % CORES.length];
            const estilo = { '--cor': cor, '--cor-texto': texto };

            if (c.tipo === 'letra') {
              return (
                <span key={`L-${idx}`} className={styles.col} style={estilo} aria-hidden="true">
                  <span className={styles.letra}>{c.l}</span>
                </span>
              );
            }

            const ativa = c.p === paginaAtual;
            return (
              <button
                key={`P-${c.p}`}
                type="button"
                className={`${styles.col} ${styles.pagina} ${ativa ? styles.ativa : ''}`}
                style={estilo}
                onClick={() => onChange(c.p)}
                aria-label={`Página ${c.p}`}
                aria-current={ativa ? 'page' : undefined}
              >
                <span className={styles.letra}>í</span>
                <span className={styles.num}>{c.p}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={styles.nav}
          onClick={() => onChange(paginaAtual + 1)}
          disabled={paginaAtual === totalPaginas}
        >
          Próxima <span className={styles.simbolo} aria-hidden="true">›</span>
        </button>
      </div>

      <div className={styles.resumo}>
        <span className={styles.deco} aria-hidden="true">π</span>
        <span>
          Questões <strong>{inicioItem}–{fimItem}</strong> de <strong>{totalItens}</strong>
          {' '}· página <strong>{paginaAtual}</strong> de <strong>{totalPaginas}</strong>
        </span>
        <span className={styles.deco} aria-hidden="true">∑</span>
      </div>
    </nav>
  );
}
