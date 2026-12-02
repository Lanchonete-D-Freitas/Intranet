import { montarLayout } from '../../commons/layout.js';
import { criarStore } from '../../commons/store.js';
import { escaparHtml, formatarMoeda, formatarNumero } from '../../commons/utils.js';
import {
    FORMAS_PAGAMENTO,
    agregar,
    filtrarPeriodo,
    formatarDataCurtaRelatorio,
    formatarDataRelatorio,
    nomeDiaSemana,
    periodoPorId
} from './dados.js';

const root = document.getElementById('app');
const porId = (id) => root.querySelector(`#${id}`);

const store = criarStore({
    periodo: 'mes',
    busca: '',
    dia: null,
    conectado: navigator.onLine
});

function termoBusca(estado) {
    return estado.busca.trim().toLocaleLowerCase('pt-BR');
}

function diaConfereBusca(dia, termo) {
    if (!termo) {
        return true;
    }

    const rotulos = [
        formatarDataRelatorio(dia.data),
        formatarDataCurtaRelatorio(dia.data),
        nomeDiaSemana(dia.data),
        dia.data
    ];

    return rotulos.some((rotulo) => rotulo.toLocaleLowerCase('pt-BR').includes(termo));
}

function buscaRestringeCatalogo(termo) {
    if (!termo || /\d/.test(termo)) {
        return false;
    }

    return !['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
        .some((dia) => dia.includes(termo) || termo.includes(dia));
}

function produtosFiltrados(resumo, termo) {
    if (!buscaRestringeCatalogo(termo)) {
        return resumo.produtos;
    }

    return resumo.produtos.filter((produto) => produto.nome.toLocaleLowerCase('pt-BR').includes(termo));
}

function insumosFiltrados(resumo, termo) {
    if (!buscaRestringeCatalogo(termo)) {
        return resumo.insumos;
    }

    return resumo.insumos.filter((insumo) => insumo.nome.toLocaleLowerCase('pt-BR').includes(termo));
}

function extremos(lista, chave, limite) {
    const ordenada = [...lista].sort((a, b) => b[chave] - a[chave]);
    const maiores = ordenada.slice(0, limite);
    const menores = [...ordenada].reverse().slice(0, limite);
    return { maiores, menores };
}

function formatarQuantidade(valor, unidade) {
    const numero = Number(valor);
    const texto = new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: unidade === 'un' ? 0 : 2,
        maximumFractionDigits: unidade === 'un' ? 0 : 2
    }).format(numero);

    return unidade ? `${texto} ${unidade}` : texto;
}

function classeLucro(valor) {
    return valor < 0 ? 'valor-negativo' : '';
}

function renderizarNota(periodo, resumo) {
    const nota = porId('nota-consolidado');
    const inicio = formatarDataRelatorio(periodo.inicio);
    const fim = formatarDataRelatorio(periodo.fim);

    if (periodo.id === 'hoje') {
        nota.textContent = `Relatório do dia ${inicio}, com lucro, ganhos e gastos do movimento.`;
        return;
    }

    if (periodo.id === 'mes') {
        nota.textContent = `Relatório mensal consolidado a partir dos ${resumo.dias} relatórios diários de novembro de 2026. Lucro, ganhos e gastos são a soma de cada dia.`;
        return;
    }

    nota.textContent = `Totais do período ${inicio} a ${fim}, somados a partir de ${resumo.dias} relatórios diários.`;
}

function renderizarMetricas(resumo) {
    const indicadores = [
        { rotulo: 'Ganhos', valor: formatarMoeda(resumo.ganhos), icone: 'fa-arrow-trend-up' },
        { rotulo: 'Gastos', valor: formatarMoeda(resumo.gastos), icone: 'fa-arrow-trend-down' },
        { rotulo: 'Lucro', valor: formatarMoeda(resumo.lucro), icone: 'fa-scale-balanced', classe: classeLucro(resumo.lucro) },
        { rotulo: 'Pedidos', valor: formatarNumero(resumo.pedidos), icone: 'fa-receipt' }
    ];

    porId('metricas').innerHTML = indicadores.map((indicador) => `
        <article class="cartao metrica">
            <div class="metica-topo">
                <span class="icone-metrica" aria-hidden="true">
                    <i class="fa-solid ${indicador.icone}"></i>
                </span>
                <span class="metica-rotulo">${escaparHtml(indicador.rotulo)}</span>
            </div>
            <strong class="metica-valor ${indicador.classe ?? ''}">${escaparHtml(indicador.valor)}</strong>
        </article>`).join('');
}

function coordenadas(valores, largura, altura, margem, maximo) {
    const intervalo = valores.length > 1 ? valores.length - 1 : 1;

    return valores.map((valor, indice) => ({
        x: margem + (indice * (largura - 2 * margem)) / intervalo,
        y: altura - margem - (valor / maximo) * (altura - 2 * margem),
        valor
    }));
}

function caminho(pontos) {
    return pontos
        .map((ponto, indice) => `${indice === 0 ? 'M' : 'L'} ${ponto.x.toFixed(1)} ${ponto.y.toFixed(1)}`)
        .join(' ');
}

function renderizarGrafico(dias) {
    const container = porId('grafico-financeiro');

    if (dias.length === 0) {
        container.innerHTML = '<p class="estado-texto">Nenhum dia no período.</p>';
        return;
    }

    const largura = 720;
    const altura = 250;
    const margem = 36;
    const maximo = Math.max(...dias.flatMap((dia) => [dia.ganhos, dia.gastos]), 1);
    const ganhos = coordenadas(dias.map((dia) => dia.ganhos), largura, altura, margem, maximo);
    const gastos = coordenadas(dias.map((dia) => dia.gastos), largura, altura, margem, maximo);
    const marcos = [0, Math.floor((dias.length - 1) / 2), dias.length - 1]
        .filter((indice, posicao, lista) => lista.indexOf(indice) === posicao);

    container.innerHTML = `
        <div class="grafico-container">
            <svg viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Evolução de ganhos e gastos no período" preserveAspectRatio="xMidYMid meet">
                <line x1="${margem}" y1="${altura - margem}" x2="${largura - margem}" y2="${altura - margem}" class="grafico-eixo" />
                <path d="${caminho(ganhos)}" class="grafico-linha" />
                <path d="${caminho(gastos)}" class="grafico-linha grafico-linha-gastos" />
                ${ganhos.map((ponto, indice) => `
                    <circle cx="${ponto.x.toFixed(1)}" cy="${ponto.y.toFixed(1)}" r="3.5" class="grafico-ponto">
                        <title>${escaparHtml(formatarDataCurtaRelatorio(dias[indice].data))}: ganhos ${escaparHtml(formatarMoeda(dias[indice].ganhos))}, gastos ${escaparHtml(formatarMoeda(dias[indice].gastos))}</title>
                    </circle>`).join('')}
                ${gastos.map((ponto, indice) => `
                    <circle cx="${ponto.x.toFixed(1)}" cy="${ponto.y.toFixed(1)}" r="3.5" class="grafico-ponto grafico-ponto-gasto">
                        <title>${escaparHtml(formatarDataCurtaRelatorio(dias[indice].data))}: gastos ${escaparHtml(formatarMoeda(dias[indice].gastos))}</title>
                    </circle>`).join('')}
                ${marcos.map((indice) => `
                    <text x="${ganhos[indice].x.toFixed(1)}" y="${altura - 10}" text-anchor="middle" class="grafico-etiqueta">
                        ${escaparHtml(formatarDataCurtaRelatorio(dias[indice].data))}
                    </text>`).join('')}
            </svg>
        </div>
        <ul class="legenda-grafico">
            <li><span class="amostra amostra-ganhos"></span> Ganhos</li>
            <li><span class="amostra amostra-gastos"></span> Gastos</li>
        </ul>`;
}

function renderizarBarras(container, itens, rotuloValor) {
    if (itens.length === 0) {
        container.innerHTML = '<p class="estado-texto">Nenhum item encontrado.</p>';
        return;
    }

    const maximo = Math.max(...itens.map((item) => item.quantidade), 1);

    container.innerHTML = `
        <ul class="lista-canais">
            ${itens.map((item) => {
                const largura = Math.max(2, Math.round((item.quantidade / maximo) * 100));
                const quase = item.quantidade <= 2
                    ? '<span class="etiqueta etiqueta-atencao">Quase não vende</span>'
                    : '';

                return `
                    <li class="item-canal">
                        <div class="item-canal-info">
                            <span>${escaparHtml(item.nome)} ${quase}</span>
                            <strong>${escaparHtml(rotuloValor(item))}</strong>
                        </div>
                        <div class="barra-progresso" role="presentation">
                            <span style="width: ${largura}%"></span>
                        </div>
                    </li>`;
            }).join('')}
        </ul>`;
}

function renderizarRankings(resumo, termo) {
    const produtos = produtosFiltrados(resumo, termo);
    const { maiores, menores } = extremos(produtos, 'quantidade', 5);
    const rotulo = (item) => `${formatarNumero(item.quantidade)} un · ${formatarMoeda(item.valor)}`;
    const menoresDistintos = menores.filter((item) => !maiores.includes(item));

    renderizarBarras(porId('ranking-mais'), maiores, rotulo);

    if (produtos.length === 0) {
        porId('ranking-menos').innerHTML = '<p class="estado-texto">Nenhum produto encontrado.</p>';
    } else if (menoresDistintos.length === 0) {
        porId('ranking-menos').innerHTML = '<p class="estado-texto">Os produtos encontrados já aparecem entre os mais vendidos.</p>';
    } else {
        renderizarBarras(porId('ranking-menos'), menoresDistintos, rotulo);
    }

    const insumos = insumosFiltrados(resumo, termo).slice(0, 6);
    const maximo = Math.max(...insumos.map((item) => item.custo), 1);

    porId('ranking-insumos').innerHTML = insumos.length === 0
        ? '<p class="estado-texto">Nenhum insumo no período.</p>'
        : `
            <ul class="lista-canais">
                ${insumos.map((insumo) => {
                    const largura = Math.max(2, Math.round((insumo.custo / maximo) * 100));
                    return `
                        <li class="item-canal">
                            <div class="item-canal-info">
                                <span>${escaparHtml(insumo.nome)}</span>
                                <strong>${escaparHtml(formatarMoeda(insumo.custo))}</strong>
                            </div>
                            <div class="barra-progresso" role="presentation">
                                <span style="width: ${largura}%"></span>
                            </div>
                            <small>${escaparHtml(formatarQuantidade(insumo.quantidade, insumo.unidade))} consumidos</small>
                        </li>`;
                }).join('')}
            </ul>`;
}

function renderizarPagamentos(resumo) {
    const total = Math.max(resumo.ganhos, 1);

    porId('lista-pagamentos').innerHTML = `
        <ul class="lista-canais">
            ${FORMAS_PAGAMENTO.map((forma) => {
                const valor = resumo.pagamentos[forma.id];
                const percentual = Math.round((valor / total) * 1000) / 10;
                return `
                    <li class="item-canal">
                        <div class="item-canal-info">
                            <span>${escaparHtml(forma.rotulo)}</span>
                            <strong>${escaparHtml(formatarMoeda(valor))}</strong>
                        </div>
                        <div class="barra-progresso" role="presentation">
                            <span class="barra-${forma.id}" style="width: ${percentual}%"></span>
                        </div>
                        <small>${escaparHtml(String(percentual).replace('.', ','))}% dos ganhos</small>
                    </li>`;
            }).join('')}
        </ul>`;
}

function renderizarDetalhe(dias, diaSelecionado) {
    const secao = porId('detalhe-dia');
    const dia = dias.find((item) => item.data === diaSelecionado);

    if (!dia) {
        secao.hidden = true;
        secao.innerHTML = '';
        return;
    }

    const produtos = [...dia.produtos].sort((a, b) => b.quantidade - a.quantidade);

    secao.hidden = false;
    secao.innerHTML = `
        <div class="cartao-cabecalho">
            <div>
                <h2>Relatório de ${escaparHtml(formatarDataRelatorio(dia.data))}</h2>
                <p>${escaparHtml(nomeDiaSemana(dia.data))} · ${escaparHtml(formatarNumero(dia.pedidos))} pedidos</p>
            </div>
        </div>
        <div class="cartao-corpo">
            <div class="indicadores-logistica">
                <div><span>Ganhos</span><strong>${escaparHtml(formatarMoeda(dia.ganhos))}</strong></div>
                <div><span>Gastos</span><strong>${escaparHtml(formatarMoeda(dia.gastos))}</strong></div>
                <div><span>Lucro</span><strong class="${classeLucro(dia.lucro)}">${escaparHtml(formatarMoeda(dia.lucro))}</strong></div>
            </div>
            <div class="tabela-responsiva">
                <table class="tabela">
                    <thead>
                        <tr>
                            <th>Produto</th>
                            <th>Quantidade</th>
                            <th>Valor</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${produtos.map((produto) => `
                            <tr>
                                <td>${escaparHtml(produto.nome)}</td>
                                <td>${escaparHtml(formatarNumero(produto.quantidade))}</td>
                                <td>${escaparHtml(formatarMoeda(produto.valor))}</td>
                            </tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>`;
}

function renderizarTabela(dias, diaSelecionado) {
    const corpo = porId('tabela-diarios');
    const termo = termoBusca(store.obter());
    const visiveis = dias.filter((dia) => diaConfereBusca(dia, termo));

    if (visiveis.length === 0) {
        corpo.innerHTML = '<p class="estado-texto">Nenhum relatório diário encontrado para a busca.</p>';
        return;
    }

    const totais = agregar(visiveis);

    corpo.innerHTML = `
        <div class="tabela-responsiva">
            <table class="tabela">
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Dia</th>
                        <th>Pedidos</th>
                        <th>Ganhos</th>
                        <th>Gastos</th>
                        <th>Lucro</th>
                        <th>Ação</th>
                    </tr>
                </thead>
                <tbody>
                    ${[...visiveis].reverse().map((dia) => `
                        <tr class="${dia.data === diaSelecionado ? 'linha-selecionada' : ''}">
                            <td>${escaparHtml(formatarDataRelatorio(dia.data))}</td>
                            <td>${escaparHtml(nomeDiaSemana(dia.data))}</td>
                            <td>${escaparHtml(formatarNumero(dia.pedidos))}</td>
                            <td>${escaparHtml(formatarMoeda(dia.ganhos))}</td>
                            <td>${escaparHtml(formatarMoeda(dia.gastos))}</td>
                            <td class="${classeLucro(dia.lucro)}">${escaparHtml(formatarMoeda(dia.lucro))}</td>
                            <td>
                                <button type="button" class="botao botao-secundario botao-pequeno" data-dia="${escaparHtml(dia.data)}">
                                    ${dia.data === diaSelecionado ? 'Fechar' : 'Ver dia'}
                                </button>
                            </td>
                        </tr>`).join('')}
                </tbody>
                <tfoot>
                    <tr>
                        <th colspan="2">Consolidado</th>
                        <th>${escaparHtml(formatarNumero(totais.pedidos))}</th>
                        <th>${escaparHtml(formatarMoeda(totais.ganhos))}</th>
                        <th>${escaparHtml(formatarMoeda(totais.gastos))}</th>
                        <th>${escaparHtml(formatarMoeda(totais.lucro))}</th>
                        <th></th>
                    </tr>
                </tfoot>
            </table>
        </div>`;
}

function renderizar() {
    const estado = store.obter();
    const periodo = periodoPorId(estado.periodo);
    const dias = filtrarPeriodo(estado.periodo);
    const resumo = agregar(dias);
    const diaAindaVisivel = dias.some((dia) => dia.data === estado.dia) ? estado.dia : null;

    renderizarNota(periodo, resumo);
    renderizarMetricas(resumo);
    renderizarGrafico(dias);
    renderizarPagamentos(resumo);
    renderizarRankings(resumo, termoBusca(estado));
    renderizarDetalhe(dias, diaAindaVisivel);
    renderizarTabela(dias, diaAindaVisivel);
}

const acoes = {
    definirPeriodo(periodo) {
        store.definir({ periodo, dia: null });
    },
    definirBusca(busca) {
        store.definir({ busca });
    },
    abrirNovoPedido() {
        window.location.href = 'novo_pedido.html';
    }
};

function init() {
    montarLayout(root, store, acoes);

    porId('botao-imprimir').addEventListener('click', () => window.print());
    porId('tabela-diarios').addEventListener('click', (evento) => {
        const botao = evento.target.closest('[data-dia]');
        if (!botao) {
            return;
        }

        const dia = botao.dataset.dia;
        store.definir({ dia: store.obter().dia === dia ? null : dia });
    });

    store.assinar((estado, patch) => {
        if ('periodo' in patch || 'busca' in patch || 'dia' in patch) {
            renderizar();
        }
    });

    window.addEventListener('online', () => store.definir({ conectado: true }));
    window.addEventListener('offline', () => store.definir({ conectado: false }));

    renderizar();
}

init();
