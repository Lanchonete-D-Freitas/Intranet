import { montarLayout } from '../../commons/layout.js';
import { criarStore } from '../../commons/store.js';
import { normalizarTexto } from '../../commons/utils.js';

const store = criarStore({
    periodo: '7-dias',
    busca: '',
    conectado: navigator.onLine
});

const secoes = Array.from(document.querySelectorAll('#config-opcoes .aba-config'));
const semResultados = document.getElementById('config-sem-resultados');

/* A página inicial apenas lista as seções; a edição acontece nas micropáginas. */
function filtrarSecoes(termo) {
    const busca = normalizarTexto(termo);
    let visiveis = 0;

    secoes.forEach((secao) => {
        const visivel = !busca || normalizarTexto(secao.textContent).includes(busca);
        secao.hidden = !visivel;
        if (visivel) {
            visiveis += 1;
        }
    });

    if (semResultados) {
        semResultados.hidden = visiveis > 0;
    }
}

const acoes = {
    definirPeriodo() {},
    definirBusca: filtrarSecoes,
    abrirNovoPedido() {
        window.location.href = 'novo_pedido.html';
    }
};

montarLayout(document.getElementById('app'), store, acoes);
window.addEventListener('online', () => store.definir({ conectado: true }));
window.addEventListener('offline', () => store.definir({ conectado: false }));
