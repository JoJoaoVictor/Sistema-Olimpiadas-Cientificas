// src/components/pages/Project_Page/Components_project/Project_Modals/FichaQuestao.jsx
//
// Ficha de Elaboração de Questão (modelo oficial do Programa Olimpíada de
// Matemática da UNEMAT), preenchida com os dados da questão.
//
// - Fica oculta na tela (display:none).
// - Só aparece ao exportar o PDF (body.imprimindo-questao), via ImpressaoQuestao.css.
// - É renderizada em portal direto no <body> (ver Projetos.jsx).

import LatexText from '../LatexText.jsx';
import brasaoMT from '../../../../../img/brasao-mt.jpg';
import logoUnemat from '../../../../../img/logo-unemat.jpg';

const VAZIO = '—';

// Mapeamento campo do sistema → campo da ficha (ajuste aqui se necessário)
const valorFase  = (p) => p.phaseLevel;  // 2.1 Fase
const valorNivel = (p) => p.grauName;    // 2.2 Nível

function Texto({ valor }) {
  return valor ? <>{valor}</> : <>{VAZIO}</>;
}

function Latex({ valor }) {
  return valor ? <LatexText content={valor} /> : <>{VAZIO}</>;
}

function Alternativas({ texto }) {
  if (!texto) return <>{VAZIO}</>;

  // Mesmo critério da tela: lista formatada apenas se houver as 5 alternativas
  const alt = {};
  String(texto)
    .split(/\r?\n/)
    .forEach((linha) => {
      const m = linha.match(/^([a-e])\)\s*(.*)$/i);
      if (m) alt[m[1].toUpperCase()] = m[2].trim();
    });

  if (Object.keys(alt).length === 5) {
    return (
      <div className="ficha-alternativas">
        {['A', 'B', 'C', 'D', 'E'].map((k) => (
          <div key={k} className="ficha-alt">
            <strong>{k})</strong>
            <div><LatexText content={alt[k]} /></div>
          </div>
        ))}
      </div>
    );
  }
  return <LatexText content={texto} />;
}

function Secao({ numero, titulo }) {
  return (
    <div className="ficha-secao">
      <span className="ficha-secao-num">{numero}</span>
      {titulo}
    </div>
  );
}

function Rotulo({ n, children, ...rest }) {
  return (
    <td className="ficha-rotulo" {...rest}>
      <span className="ficha-num">{n}</span>
      {children}
    </td>
  );
}

export default function FichaQuestao({ projeto: p }) {
  return (
    <div className="ficha-print" aria-hidden="true">
      {/* Tabela externa: thead/tfoot repetem em cada página e criam as margens */}
      <table className="ficha-pagina">
        <thead>
          <tr><td><div className="ficha-espaco" /></td></tr>
        </thead>

        <tbody>
          <tr>
            <td className="ficha-conteudo">

              {/* ===== Cabeçalho institucional ===== */}
              <div className="ficha-cabecalho">
                <img src={brasaoMT} alt="" />
                <div className="ficha-orgao">
                  <div>Governo do Estado de Mato Grosso</div>
                  <div>Secretaria de Estado de Ciência e Tecnologia</div>
                  <div>Universidade do Estado de Mato Grosso</div>
                  <div>Campus Universitário de Sinop</div>
                  <div>Programa Olimpíada de Matemática da UNEMAT</div>
                </div>
                <img src={logoUnemat} alt="" />
              </div>

              <div className="ficha-titulo">FICHA DE ELABORAÇÃO DE QUESTÃO</div>

              {/* ===== 1. Professor ===== */}
              <Secao numero="1" titulo="IDENTIFICAÇÃO DO PROFESSOR" />
              <table className="ficha-tabela">
                <colgroup><col style={{ width: '26%' }} /><col /></colgroup>
                <tbody>
                  <tr>
                    <Rotulo n="1.1">Nome:</Rotulo>
                    <td><Texto valor={p.professorName} /></td>
                  </tr>
                </tbody>
              </table>

              {/* ===== 2. Identificação das questões ===== */}
              <Secao numero="2" titulo="IDENTIFICAÇÃO DAS QUESTÕES: etapa de elaboração" />
              <table className="ficha-tabela">
                <colgroup>
                  <col style={{ width: '26%' }} />
                  <col style={{ width: '24%' }} />
                  <col style={{ width: '16%' }} />
                  <col />
                </colgroup>
                <tbody>
                  <tr>
                    <Rotulo n="2.1">Fase:</Rotulo>
                    <td><Texto valor={valorFase(p)} /></td>
                    <Rotulo n="2.2">Nível:</Rotulo>
                    <td><Texto valor={valorNivel(p)} /></td>
                  </tr>
                  <tr>
                    <Rotulo n="2.3">Nível de dificuldade (valor de 1 a 5):</Rotulo>
                    <td colSpan={3}><Texto valor={p.difficultyLevel} /></td>
                  </tr>
                  <tr>
                    <Rotulo n="2.4">Objetos do conhecimento envolvidos na questão:</Rotulo>
                    <td colSpan={3}><Texto valor={p.knowledgeObjects} /></td>
                  </tr>
                </tbody>
              </table>

              {/* ===== 3. BNCC ===== */}
              <Secao numero="3" titulo="BNCC: principal habilidade que deve ser mobilizada pelo discente" />
              <table className="ficha-tabela">
                <colgroup><col style={{ width: '26%' }} /><col /></colgroup>
                <tbody>
                  <tr>
                    <Rotulo n="3.1">Tema da BNCC:</Rotulo>
                    <td><Texto valor={p.bnccTheme} /></td>
                  </tr>
                  <tr>
                    <Rotulo n="3.2">Código da habilidade:</Rotulo>
                    <td><Texto valor={p.abilityCode} /></td>
                  </tr>
                  <tr>
                    <Rotulo n="3.3">Descrição da habilidade:</Rotulo>
                    <td><Texto valor={p.abilityDescription} /></td>
                  </tr>
                </tbody>
              </table>

              {/* ===== 4. Proposição da questão ===== */}
              <Secao numero="4" titulo="PROPOSIÇÃO DA QUESTÃO" />
              <table className="ficha-tabela">
                <tbody>
                  <tr>
                    <Rotulo n="4.1">Enunciado da questão (máximo de 50 palavras):</Rotulo>
                  </tr>
                  <tr className="ficha-quebra">
                    <td><Latex valor={p.questionStatement} /></td>
                  </tr>
                  <tr>
                    <Rotulo n="4.2">Área da imagem usada na questão (caso necessário):</Rotulo>
                  </tr>
                  <tr>
                    <td className={p.imageURL ? 'ficha-imagem' : 'ficha-imagem ficha-imagem-vazia'}>
                      {p.imageURL && <img src={p.imageURL} alt="" />}
                    </td>
                  </tr>
                  <tr>
                    <Rotulo n="4.3">Apresentar 5 (cinco) alternativas (em ordem crescente, nos casos aplicáveis):</Rotulo>
                  </tr>
                  <tr className="ficha-quebra">
                    <td><Alternativas texto={p.alternatives} /></td>
                  </tr>
                </tbody>
              </table>

              {/* ===== 5. Resolução ===== */}
              <Secao numero="5" titulo="RESOLUÇÃO DA QUESTÃO" />
              <table className="ficha-tabela">
                <colgroup><col style={{ width: '40%' }} /><col /></colgroup>
                <tbody>
                  <tr>
                    <Rotulo n="5.1">Indicar a alternativa correta:</Rotulo>
                    <td><Texto valor={p.correctAlternative} /></td>
                  </tr>
                  <tr>
                    <Rotulo n="5.2" colSpan={2}>Resolução detalhada da questão (sem limite de linhas):</Rotulo>
                  </tr>
                  <tr className="ficha-quebra">
                    <td colSpan={2}><Latex valor={p.detailedResolution} /></td>
                  </tr>
                </tbody>
              </table>

            </td>
          </tr>
        </tbody>

        <tfoot>
          <tr><td><div className="ficha-espaco" /></td></tr>
        </tfoot>
      </table>
    </div>
  );
}
