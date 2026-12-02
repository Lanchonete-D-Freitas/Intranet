import { montarLayout } from '../../commons/layout.js';
import { criarStore } from '../../commons/store.js';
import { iniciarPerfil } from './perfil.js';
import { iniciarSeguranca } from './seguranca.js';
import { iniciarPreferencias } from './preferencias.js';
import { iniciarOperacao } from './operacao.js';
import { iniciarSistema } from './sistema.js';
import { iniciarEdicao } from './edicao.js';

const store = criarStore({
    periodo: '7-dias',
    busca: '',
    conectado: navigator.onLine
});

const acoes = {
    definirPeriodo() {},
    definirBusca() {},
    abrirNovoPedido() {
        window.location.href = '../novo_pedido.html';
    }
};

montarLayout(document.getElementById('app'), store, acoes);
window.addEventListener('online', () => store.definir({ conectado: true }));
window.addEventListener('offline', () => store.definir({ conectado: false }));

/* Cada módulo só atua nos elementos presentes na micropágina atual. */
const perfil = iniciarPerfil();
iniciarSeguranca();
const preferencias = iniciarPreferencias();
const operacao = iniciarOperacao();
iniciarSistema();

/* As ações globais do cabeçalho aparecem apenas durante edições não salvas. */
iniciarEdicao({ perfil, preferencias, operacao });
