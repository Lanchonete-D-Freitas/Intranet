import { montarLayout } from '../../commons/layout.js';
import { criarStore } from '../../commons/store.js';
import { abrirModal, fecharModal, mostrarToast, renderizarVazio } from '../../commons/ui.js';
import {
    calcularTotalPaginas,
    debounce,
    escaparHtml,
    formatarDataHora,
    formatarMoeda,
    formatarNumero,
    normalizarTexto,
    obterRotulo,
    obterVariante
} from '../../commons/utils.js';
import {
    CATEGORIAS,
    DEPOSITOS,
    STATUS_ESTOQUE,
    calcularStatus,
    criarMovimentacoesMock,
    criarProdutosMock
} from './dados.js';

const root = document.getElementById('app');
const porId = (id) => root.querySelector(`#${id}`);

const estadoInicial = {
    produtos: criarProdutosMock(),
    movimentacoes: criarMovimentacoesMock(),
    busca: '',
    categoria: 'todos',
    deposito: 'todos',
    status: 'todos',
    tamanhoPagina: 10,
    pagina: 1,
    selecionados: []
};

const store = criarStore(estadoInicial);

const campoBusca = porId('busca-estoque');
const filtroCategoria = porId('filtro-categoria');
const filtroDeposito = porId('filtro-deposito');
const filtroStatus = porId('filtro-status');
const campoTamanhoPagina = porId('registros-por-pagina');
const corpoTabela = porId('linhas-estoque');
const areaTabela = porId('area-tabela');
const estadoTabela = porId('estado-tabela');
const paginacao = porId('paginacao-estoque');
const barraLote = porId('barra-lote');
const selecionarTodos = porId('selecionar-todos');
const corpoHistorico = porId('linhas-historico');
const areaHistorico = porId('area-historico');
const estadoHistorico = porId('estado-historico');

function preencherFiltros() {
    filtroCategoria.innerHTML = '<option value="todos">Todas as categorias</option>'
        + Object.entries(CATEGORIAS).map(([valor, { label }]) => (
            `<option value="${valor}">${escaparHtml(label)}</option>`
        )).join('');

    filtroDeposito.innerHTML = '<option value="todos">Todos os depósitos</option>'
        + Object.entries(DEPOSITOS).map(([valor, { label }]) => (
            `<option value="${valor}">${escaparHtml(label)}</option>`
        )).join('');
}

function aplicarFiltros(produtos, estado) {
    const termo = normalizarTexto(estado.busca);

    return produtos.filter((produto) => {
        if (estado.categoria !== 'todos' && produto.categoria !== estado.categoria) {
            return false;
        }
        if (estado.deposito !== 'todos' && produto.deposito !== estado.deposito) {
            return false;
        }
        if (estado.status !== 'todos' && produto.status !== estado.status) {
            return false;
        }
        if (!termo) {
            return true;
        }

        const conteudo = normalizarTexto([
            produto.nome,
            produto.codigo,
            obterRotulo(produto.categoria, CATEGORIAS),
            obterRotulo(produto.deposito, DEPOSITOS),
            obterRotulo(produto.status, STATUS_ESTOQUE)
        ].join(' '));

        return conteudo.includes(termo);
    });
}

function obterMetricas(produtos) {
    const totalItens = produtos.reduce((soma, produto) => soma + produto.quantidade, 0);
    const valorTotal = produtos.reduce((soma, produto) => soma + (produto.quantidade * produto.custoUnitario), 0);
    const baixo = produtos.filter((produto) => produto.status === 'baixo').length;
    const zerado = produtos.filter((produto) => produto.status === 'zerado').length;

    return { totalItens, valorTotal, baixo, zerado };
}

function renderizarMetricas(produtos) {
    const metricas = obterMetricas(produtos);
    const cartoes = [
        { titulo: 'Total de itens', valor: formatarNumero(metricas.totalItens), icone: 'fa-boxes-stacked' },
        { titulo: 'Valor em estoque', valor: formatarMoeda(metricas.valorTotal), icone: 'fa-sack-dollar' },
        { titulo: 'Estoque baixo', valor: formatarNumero(metricas.baixo), icone: 'fa-triangle-exclamation' },
        { titulo: 'Itens zerados', valor: formatarNumero(metricas.zerado), icone: 'fa-circle-xmark' }
    ];

    porId('metricas').innerHTML = cartoes.map((cartao) => `
        <article class="cartao metrica">
            <div class="metica-topo">
                <span class="icone-metrica">
                    <i class="fa-solid ${cartao.icone}" aria-hidden="true"></i>
                </span>
                <span>${escaparHtml(cartao.titulo)}</span>
            </div>
            <strong class="metica-valor">${escaparHtml(cartao.valor)}</strong>
        </article>`).join('');
}

function classeQuantidade(status) {
    if (status === 'zerado') return 'qtd-zerada';
    if (status === 'baixo') return 'qtd-baixa';
    return '';
}

function renderizarLinha(produto, selecionados) {
    const selecionado = selecionados.includes(produto.id);
    const status = produto.status;

    return `
        <tr class="${selecionado ? 'selecionada' : ''}">
            <td>
                <input
                    type="checkbox"
                    data-selecionar="${escaparHtml(produto.id)}"
                    ${selecionado ? 'checked' : ''}
                    aria-label="Selecionar produto ${escaparHtml(produto.nome)}"
                >
            </td>
            <td>
                <strong>${escaparHtml(produto.nome)}</strong>
                <small>${escaparHtml(produto.codigo)}</small>
            </td>
            <td>${escaparHtml(obterRotulo(produto.categoria, CATEGORIAS))}</td>
            <td>${escaparHtml(obterRotulo(produto.deposito, DEPOSITOS))}</td>
            <td><span class="qtd-estoque ${classeQuantidade(status)}">${formatarNumero(produto.quantidade)}</span></td>
            <td>${formatarNumero(produto.minimo)}</td>
            <td class="valor-tabela">${escaparHtml(formatarMoeda(produto.custoUnitario))}</td>
            <td>
                <span class="etiqueta etiqueta-${obterVariante(status, STATUS_ESTOQUE)}">
                    ${escaparHtml(obterRotulo(status, STATUS_ESTOQUE))}
                </span>
            </td>
        </tr>`;
}

function renderizarPaginacao(totalRegistros, estado) {
    const totalPaginas = calcularTotalPaginas(totalRegistros, estado.tamanhoPagina);
    const pagina = Math.min(Math.max(estado.pagina, 1), totalPaginas);
    const inicio = totalRegistros === 0 ? 0 : (pagina - 1) * estado.tamanhoPagina + 1;
    const fim = Math.min(pagina * estado.tamanhoPagina, totalRegistros);
    const paginas = Array.from({ length: totalPaginas }, (_, indice) => indice + 1);

    paginacao.innerHTML = `
        <div class="paginacao">
            <span>
                Mostrando <strong>${formatarNumero(inicio)}-${formatarNumero(fim)}</strong>
                de <strong>${formatarNumero(totalRegistros)}</strong> produtos
            </span>
            <div class="paginacao-botoes" role="group" aria-label="Páginas de produtos">
                <button type="button" class="botao botao-secundario botao-pequeno" data-pagina="${pagina - 1}" ${pagina <= 1 ? 'disabled' : ''}>
                    <i class="fa-solid fa-chevron-left" aria-hidden="true"></i> Anterior
                </button>
                ${paginas.map((numero) => `
                    <button
                        type="button"
                        class="botao botao-secundario botao-pequeno ${numero === pagina ? 'botao-pagina-ativa' : ''}"
                        data-pagina="${numero}"
                        ${numero === pagina ? 'aria-current="page"' : ''}
                    >${numero}</button>`).join('')}
                <button type="button" class="botao botao-secundario botao-pequeno" data-pagina="${pagina + 1}" ${pagina >= totalPaginas ? 'disabled' : ''}>
                    Próxima <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
                </button>
            </div>
        </div>`;
}

function renderizarBarraLote(estado) {
    const quantidade = estado.selecionados.length;
    barraLote.hidden = quantidade === 0;

    if (quantidade === 0) {
        return;
    }

    porId('contador-selecionados').textContent = `${formatarNumero(quantidade)} ${
        quantidade === 1 ? 'produto selecionado' : 'produtos selecionados'
    }`;
}

function renderizarTabela(filtrados, estado) {
    const totalPaginas = calcularTotalPaginas(filtrados.length, estado.tamanhoPagina);
    const pagina = Math.min(Math.max(estado.pagina, 1), totalPaginas);
    const inicio = (pagina - 1) * estado.tamanhoPagina;
    const itens = filtrados.slice(inicio, inicio + estado.tamanhoPagina);

    porId('resumo-lista-estoque').textContent = `${formatarNumero(filtrados.length)} ${
        filtrados.length === 1 ? 'produto encontrado' : 'produtos encontrados'
    }`;

    if (itens.length === 0) {
        corpoTabela.innerHTML = '';
        areaTabela.hidden = true;
        estadoTabela.innerHTML = '';
        renderizarVazio(
            estadoTabela,
            'Nenhum produto encontrado',
            'Ajuste os filtros ou limpe a busca para ver mais resultados.'
        );
        selecionarTodos.checked = false;
        selecionarTodos.indeterminate = false;
        selecionarTodos.disabled = true;
        return;
    }

    areaTabela.hidden = false;
    estadoTabela.innerHTML = '';
    corpoTabela.innerHTML = itens.map((produto) => renderizarLinha(produto, estado.selecionados)).join('');

    const idsVisiveis = filtrados.map((produto) => produto.id);
    const selecionadosVisiveis = idsVisiveis.filter((id) => estado.selecionados.includes(id));
    selecionarTodos.disabled = false;
    selecionarTodos.checked = selecionadosVisiveis.length === idsVisiveis.length;
    selecionarTodos.indeterminate = selecionadosVisiveis.length > 0 && !selecionarTodos.checked;
}

function renderizarHistorico(movimentacoes) {
    if (movimentacoes.length === 0) {
        corpoHistorico.innerHTML = '';
        areaHistorico.hidden = true;
        estadoHistorico.innerHTML = '';
        renderizarVazio(estadoHistorico, 'Nenhuma movimentação registrada', 'As entradas adicionadas aparecerão aqui.');
        return;
    }

    areaHistorico.hidden = false;
    estadoHistorico.innerHTML = '';
    corpoHistorico.innerHTML = movimentacoes.map((mov) => {
        const tipoClasse = mov.tipo === 'entrada' ? 'tipo-entrada' : 'tipo-saida';
        const tipoIcone = mov.tipo === 'entrada' ? 'fa-arrow-up' : 'fa-arrow-down';
        const tipoLabel = mov.tipo === 'entrada' ? 'Entrada' : 'Saída';
        const sinal = mov.tipo === 'entrada' ? '+' : '-';

        return `
            <tr>
                <td>${escaparHtml(formatarDataHora(mov.data))}</td>
                <td><strong>${escaparHtml(mov.produto)}</strong></td>
                <td>
                    <span class="tipo-movimentacao ${tipoClasse}">
                        <i class="fa-solid ${tipoIcone}" aria-hidden="true"></i> ${tipoLabel}
                    </span>
                </td>
                <td>${sinal}${formatarNumero(mov.quantidade)}</td>
                <td>${escaparHtml(mov.deposito)}</td>
                <td>${escaparHtml(mov.observacao || '—')}</td>
            </tr>`;
    }).join('');
}

function atualizarControles(estado) {
    if (document.activeElement !== campoBusca) {
        campoBusca.value = estado.busca;
    }
    if (filtroCategoria.value !== estado.categoria) filtroCategoria.value = estado.categoria;
    if (filtroDeposito.value !== estado.deposito) filtroDeposito.value = estado.deposito;
    if (filtroStatus.value !== estado.status) filtroStatus.value = estado.status;
    if (campoTamanhoPagina.value !== String(estado.tamanhoPagina)) {
        campoTamanhoPagina.value = String(estado.tamanhoPagina);
    }
}

function renderizar() {
    const estado = store.obter();
    const filtrados = aplicarFiltros(estado.produtos, estado);

    atualizarControles(estado);
    renderizarMetricas(estado.produtos);
    renderizarTabela(filtrados, estado);
    renderizarPaginacao(filtrados.length, estado);
    renderizarBarraLote(estado);
    renderizarHistorico(estado.movimentacoes);
}

function alternarSelecao(id, selecionado) {
    const selecionados = store.obter().selecionados;
    const proximos = selecionado
        ? [...new Set([...selecionados, id])]
        : selecionados.filter((item) => item !== id);
    store.definir({ selecionados: proximos });
}

function dataHojeInput() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
}

function abrirModalAdicionarItens() {
    const produtos = store.obter().produtos;
    const opcoesProduto = produtos.map((produto) => (
        `<option value="${escaparHtml(produto.id)}">${escaparHtml(produto.nome)} (${escaparHtml(produto.codigo)})</option>`
    )).join('');
    const opcoesDeposito = Object.entries(DEPOSITOS).map(([valor, { label }]) => (
        `<option value="${valor}">${escaparHtml(label)}</option>`
    )).join('');

    const conteudo = `
        <form id="form-adicionar-itens" class="form-adicionar-itens" novalidate>
            <div class="grade-formulario">
                <div class="campo-grupo campo-largo">
                    <label for="entrada-produto">Produto</label>
                    <select id="entrada-produto" class="campo" required>
                        <option value="">Selecione um produto</option>
                        ${opcoesProduto}
                    </select>
                </div>
                <div class="campo-grupo">
                    <label for="entrada-quantidade">Quantidade a adicionar</label>
                    <input id="entrada-quantidade" class="campo" type="number" min="1" step="1" value="1" required>
                </div>
                <div class="campo-grupo">
                    <label for="entrada-deposito">Depósito/local</label>
                    <select id="entrada-deposito" class="campo" required>
                        ${opcoesDeposito}
                    </select>
                </div>
                <div class="campo-grupo">
                    <label for="entrada-custo">Custo unitário (R$)</label>
                    <input id="entrada-custo" class="campo" type="number" min="0" step="0.01" required>
                </div>
                <div class="campo-grupo">
                    <label for="entrada-data">Data de entrada</label>
                    <input id="entrada-data" class="campo" type="date" value="${dataHojeInput()}" required>
                </div>
                <div class="campo-grupo campo-largo">
                    <label for="entrada-observacoes">Observações (opcional)</label>
                    <textarea id="entrada-observacoes" class="campo campo-observacoes" rows="3" placeholder="Informações adicionais sobre a entrada"></textarea>
                </div>
            </div>
            <div id="erros-adicionar-itens" class="erros-formulario" aria-live="polite"></div>
            <div class="acoes-modal">
                <button type="button" class="botao botao-secundario" data-acao="cancelar">Cancelar</button>
                <button type="submit" class="botao botao-destaque">
                    <i class="fa-solid fa-check" aria-hidden="true"></i> Confirmar entrada
                </button>
            </div>
        </form>`;

    abrirModal({ titulo: 'Adicionar itens ao estoque', conteudo });

    const overlay = document.getElementById('modal-overlay');
    const form = overlay.querySelector('#form-adicionar-itens');
    const produtoSelect = overlay.querySelector('#entrada-produto');
    const depositoSelect = overlay.querySelector('#entrada-deposito');
    const custoInput = overlay.querySelector('#entrada-custo');
    const erros = overlay.querySelector('#erros-adicionar-itens');

    const produtoInicial = produtos[0];
    if (produtoInicial) {
        produtoSelect.value = produtoInicial.id;
        depositoSelect.value = produtoInicial.deposito;
        custoInput.value = produtoInicial.custoUnitario.toFixed(2);
    }

    produtoSelect.addEventListener('change', () => {
        const produto = store.obter().produtos.find((item) => item.id === produtoSelect.value);
        if (!produto) return;
        depositoSelect.value = produto.deposito;
        custoInput.value = produto.custoUnitario.toFixed(2);
    });

    overlay.querySelector('[data-acao="cancelar"]').addEventListener('click', fecharModal);

    form.addEventListener('submit', (evento) => {
        evento.preventDefault();
        erros.innerHTML = '';

        const produtoId = produtoSelect.value;
        const quantidade = Number(overlay.querySelector('#entrada-quantidade').value);
        const deposito = depositoSelect.value;
        const custoUnitario = Number(custoInput.value);
        const dataEntrada = overlay.querySelector('#entrada-data').value;
        const observacao = overlay.querySelector('#entrada-observacoes').value.trim();
        const mensagens = [];

        if (!produtoId) mensagens.push('Selecione um produto.');
        if (!Number.isFinite(quantidade) || quantidade <= 0) mensagens.push('Informe uma quantidade válida maior que zero.');
        if (!deposito) mensagens.push('Selecione um depósito.');
        if (!Number.isFinite(custoUnitario) || custoUnitario < 0) mensagens.push('Informe um custo unitário válido.');
        if (!dataEntrada) mensagens.push('Informe a data de entrada.');

        if (mensagens.length > 0) {
            erros.innerHTML = `<div class="alerta alerta-erro"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i><ul>${mensagens.map((msg) => `<li>${escaparHtml(msg)}</li>`).join('')}</ul></div>`;
            return;
        }

        const estado = store.obter();
        const produto = estado.produtos.find((item) => item.id === produtoId);
        if (!produto) {
            erros.innerHTML = '<div class="alerta alerta-erro">Produto não encontrado.</div>';
            return;
        }

        const novaQuantidade = produto.quantidade + Math.floor(quantidade);
        const produtosAtualizados = estado.produtos.map((item) => {
            if (item.id !== produtoId) return item;
            return {
                ...item,
                quantidade: novaQuantidade,
                custoUnitario,
                deposito,
                status: calcularStatus(novaQuantidade, item.minimo)
            };
        });

        const dataMovimentacao = new Date(`${dataEntrada}T12:00:00`);
        const movimento = {
            id: `MOV-${String(Date.now()).slice(-6)}`,
            data: dataMovimentacao.toISOString(),
            produto: produto.nome,
            tipo: 'entrada',
            quantidade: Math.floor(quantidade),
            deposito: obterRotulo(deposito, DEPOSITOS),
            observacao: observacao || 'Entrada manual de itens'
        };

        store.definir({
            produtos: produtosAtualizados,
            movimentacoes: [movimento, ...estado.movimentacoes]
        });

        fecharModal();
        mostrarToast(`${Math.floor(quantidade)} ${Math.floor(quantidade) === 1 ? 'item adicionado' : 'itens adicionados'} ao estoque.`);
    });
}

const acoes = {
    definirPeriodo() {},
    definirBusca(busca) {
        store.definir({ busca, pagina: 1 });
    },
    abrirNovoPedido() {
        abrirModalAdicionarItens();
    }
};

montarLayout(root, store, acoes);

preencherFiltros();

const aoBuscar = debounce((valor) => store.definir({ busca: valor, pagina: 1 }), 200);
campoBusca.addEventListener('input', (evento) => aoBuscar(evento.target.value));

filtroCategoria.addEventListener('change', (evento) => store.definir({ categoria: evento.target.value, pagina: 1 }));
filtroDeposito.addEventListener('change', (evento) => store.definir({ deposito: evento.target.value, pagina: 1 }));
filtroStatus.addEventListener('change', (evento) => store.definir({ status: evento.target.value, pagina: 1 }));

campoTamanhoPagina.addEventListener('change', (evento) => {
    store.definir({ tamanhoPagina: Number(evento.target.value), pagina: 1 });
});

porId('btn-limpar-filtros').addEventListener('click', () => {
    store.definir({ busca: '', categoria: 'todos', deposito: 'todos', status: 'todos', pagina: 1 });
    mostrarToast('Filtros limpos.');
});

selecionarTodos.addEventListener('change', (evento) => {
    const estado = store.obter();
    const ids = aplicarFiltros(estado.produtos, estado).map((produto) => produto.id);
    const selecionados = evento.target.checked
        ? [...new Set([...estado.selecionados, ...ids])]
        : estado.selecionados.filter((id) => !ids.includes(id));

    store.definir({ selecionados });
});

corpoTabela.addEventListener('change', (evento) => {
    const checkbox = evento.target.closest('[data-selecionar]');
    if (checkbox) {
        alternarSelecao(checkbox.dataset.selecionar, checkbox.checked);
    }
});

barraLote.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-lote]');
    if (botao?.dataset.lote === 'limpar') {
        store.definir({ selecionados: [] });
    }
});

paginacao.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-pagina]');
    if (!botao || botao.disabled) {
        return;
    }

    store.definir({ pagina: Number(botao.dataset.pagina) });
    porId('lista-estoque').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

store.assinar((estado, patch) => {
    if ('busca' in patch && document.activeElement !== campoBusca) {
        campoBusca.value = estado.busca;
    }
    renderizar();
});

renderizar();
