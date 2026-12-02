import { montarLayout } from '../../commons/layout.js';
import { criarStore } from '../../commons/store.js';
import { debounce, normalizarTexto } from '../../commons/utils.js';
import { criarClientesMock } from './dados.js';
import { abrirCadastro, fecharCadastro, iniciarCadastro } from './cadastro.js';
import { filtrarClientes } from './filtros.js';
import { renderizarMetricas, renderizarTabelaClientes } from './tabela.js';

const root = document.getElementById('app');
const porId = (id) => root.querySelector(`#${id}`);

const store = criarStore({
    clientes: criarClientesMock(),
    busca: '',
    statusEntrega: 'todos',
    modoCadastro: 'lista',
    clienteEditandoId: null
});

const campoBusca = porId('busca-clientes');
const filtroStatus = porId('filtro-status-entrega');

function obterCliente(id) {
    return store.obter().clientes.find((cliente) => cliente.id === id) || null;
}

function renderizar() {
    const estado = store.obter();
    const filtrados = filtrarClientes(estado.clientes, estado);

    if (document.activeElement !== campoBusca) {
        campoBusca.value = estado.busca;
    }
    if (filtroStatus.value !== estado.statusEntrega) {
        filtroStatus.value = estado.statusEntrega;
    }

    renderizarMetricas(root, estado.clientes);
    renderizarTabelaClientes(root, filtrados);
}

const acoes = {
    definirPeriodo() {},
    definirBusca(busca) {
        store.definir({ busca });
    },
    abrirNovoPedido() {
        store.definir({ modoCadastro: 'novo', clienteEditandoId: null });
        abrirCadastro(root, 'novo');
    }
};

montarLayout(root, store, acoes);
iniciarCadastro(root, store);

const aoBuscar = debounce((valor) => store.definir({ busca: valor }), 200);
campoBusca.addEventListener('input', (evento) => aoBuscar(evento.target.value));

filtroStatus.addEventListener('change', (evento) => {
    store.definir({ statusEntrega: evento.target.value });
});

porId('btn-limpar-filtros').addEventListener('click', () => {
    store.definir({ busca: '', statusEntrega: 'todos' });
});

porId('linhas-clientes').addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-acao]');
    if (!botao) {
        return;
    }

    const cliente = obterCliente(botao.dataset.id);
    if (!cliente) {
        return;
    }

    if (botao.dataset.acao === 'visualizar') {
        store.definir({ modoCadastro: 'visualizar', clienteEditandoId: cliente.id });
        abrirCadastro(root, 'visualizar', cliente);
        return;
    }

    if (botao.dataset.acao === 'editar') {
        store.definir({ modoCadastro: 'editar', clienteEditandoId: cliente.id });
        abrirCadastro(root, 'editar', cliente);
    }
});

store.assinar((estado, patch) => {
    if ('busca' in patch && document.activeElement !== campoBusca) {
        campoBusca.value = estado.busca;
    }
    renderizar();
});

renderizar();
