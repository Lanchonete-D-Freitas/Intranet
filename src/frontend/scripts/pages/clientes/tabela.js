import { renderizarVazio } from '../../commons/ui.js';
import { escaparHtml, formatarNumero } from '../../commons/utils.js';
import { STATUS_ENTREGA } from './dados.js';

export function obterMetricasClientes(clientes) {
    const total = clientes.length;
    const ativos = clientes.filter((cliente) => cliente.statusEntrega === 'Ativo').length;
    const inativos = clientes.filter((cliente) => cliente.statusEntrega === 'Inativo').length;
    return { total, ativos, inativos };
}

export function renderizarMetricas(root, clientes) {
    const metricas = obterMetricasClientes(clientes);
    const cartoes = [
        { titulo: 'Total de clientes', valor: formatarNumero(metricas.total), icone: 'fa-users' },
        { titulo: 'Clientes ativos', valor: formatarNumero(metricas.ativos), icone: 'fa-user-check' },
        { titulo: 'Clientes inativos', valor: formatarNumero(metricas.inativos), icone: 'fa-user-xmark' }
    ];

    root.querySelector('#metricas').innerHTML = cartoes.map((cartao) => `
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

function etiquetaStatus(status) {
    const config = STATUS_ENTREGA[status] || { label: status || 'Indefinido', variante: 'neutro' };
    return `<span class="etiqueta etiqueta-${config.variante}">${escaparHtml(config.label)}</span>`;
}

export function renderizarTabelaClientes(root, clientes) {
    const corpo = root.querySelector('#linhas-clientes');
    const areaTabela = root.querySelector('#area-tabela');
    const estadoTabela = root.querySelector('#estado-tabela');
    const resumo = root.querySelector('#resumo-lista-clientes');

    resumo.textContent = `${formatarNumero(clientes.length)} ${
        clientes.length === 1 ? 'cliente encontrado' : 'clientes encontrados'
    }`;

    if (clientes.length === 0) {
        corpo.innerHTML = '';
        areaTabela.hidden = true;
        estadoTabela.innerHTML = '';
        renderizarVazio(estadoTabela, 'Nenhum cliente encontrado', 'Ajuste a pesquisa ou os filtros para ver mais resultados.');
        return;
    }

    areaTabela.hidden = false;
    estadoTabela.innerHTML = '';
    corpo.innerHTML = clientes.map((cliente) => `
        <tr>
            <td>
                <strong>${escaparHtml(cliente.nome_cliente)}</strong>
                <small>Cadastrado em ${escaparHtml(cliente.dataCadastro || '—')}</small>
            </td>
            <td>${escaparHtml(cliente.telefoneCliente)}</td>
            <td>${escaparHtml(cliente.enderecoEntrega)}</td>
            <td>${escaparHtml(cliente.cpf_cnpj)}</td>
            <td>${etiquetaStatus(cliente.statusEntrega)}</td>
            <td>
                <div class="acoes-tabela">
                    <button type="button" class="botao-icone" data-acao="visualizar" data-id="${escaparHtml(cliente.id)}" title="Visualizar cliente" aria-label="Visualizar ${escaparHtml(cliente.nome_cliente)}">
                        <i class="fa-solid fa-eye" aria-hidden="true"></i>
                    </button>
                    <button type="button" class="botao-icone" data-acao="editar" data-id="${escaparHtml(cliente.id)}" title="Editar cadastro" aria-label="Editar ${escaparHtml(cliente.nome_cliente)}">
                        <i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>
                    </button>
                </div>
            </td>
        </tr>`).join('');
}
