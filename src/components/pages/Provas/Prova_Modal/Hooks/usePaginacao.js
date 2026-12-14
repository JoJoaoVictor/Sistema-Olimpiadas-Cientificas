// src/hooks/usePaginacao.js
//
// Lógica de paginação reaproveitada pelo Banco de Questões e pelo Banco de Provas.
//
//   itens      : lista JÁ filtrada/ordenada
//   porPagina  : itens por página (padrão 20)
//   resetDeps  : valores que, ao mudar, devolvem para a página 1 (busca, filtros, aba...)
//
// Retorna a página atual (já corrigida se deixou de existir), o total de páginas,
// os itens da página, a função mudarPagina e a ref da área a rolar ao trocar de página.

import { useState, useEffect, useRef } from 'react';

export default function usePaginacao(itens, porPagina = 20, resetDeps = []) {
  const [pagina, setPagina] = useState(1);
  const areaRef = useRef(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setPagina(1); }, resetDeps);

  const totalPaginas = Math.max(1, Math.ceil(itens.length / porPagina));
  // Se a página atual deixou de existir (ex.: excluiu o último item dela), recua
  const paginaAtual = Math.min(pagina, totalPaginas);
  const itensDaPagina = itens.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina);

  const mudarPagina = (nova) => {
    setPagina(Math.min(Math.max(1, nova), totalPaginas));
    areaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return { paginaAtual, totalPaginas, itensDaPagina, mudarPagina, areaRef };
}