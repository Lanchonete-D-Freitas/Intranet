import { mostrarToast } from '../../commons/ui.js';

export function iniciarEdicao({ perfil = null, preferencias = null, operacao = null } = {}) {
    /* Estado da micropágina: visibilidade das ações, salvamento e restauração. */
    const pagina = document.getElementById('config-page');
    const botaoSalvar = document.getElementById('btn-salvar-config');
    const botaoRestaurar = document.getElementById('btn-restaurar-config');

    if (!pagina || !botaoSalvar || !botaoRestaurar) {
        return;
    }

    const botaoEditarPerfil = document.getElementById('btn-editar-perfil');
    const botaoCancelarPerfil = document.getElementById('btn-cancelar-perfil');
    const formPerfil = document.getElementById('form-perfil');
    const formSenha = document.getElementById('form-senha');
    const senhaNova = document.getElementById('senha-nova');
    const logoPreview = document.getElementById('logo-preview');
    const logoPlaceholder = document.getElementById('logo-placeholder');
    const botoesDensidade = Array.from(pagina.querySelectorAll('[data-densidade]'));
    const botaoAtivarNotificacoes = document.getElementById('btn-ativar-notificacoes');
    const temDensidade = botoesDensidade.length > 0;
    const temLogo = Boolean(logoPreview && logoPlaceholder);

    /* O formulário do perfil tem salvamento próprio e é controlado por perfil.js. */
    const controles = Array.from(pagina.querySelectorAll('input, select, textarea')).filter((controle) => {
        if (controle.type === 'file' || controle.disabled || controle.readOnly) {
            return false;
        }
        if (formPerfil && formPerfil.contains(controle)) {
            return false;
        }
        return true;
    });

    let snapshot = null;
    let logoPendente = false;
    let ignorarEventos = false;

    function obterDensidade() {
        const ativo = pagina.querySelector('[data-densidade].opcao-ativa');
        return ativo ? ativo.dataset.densidade : 'confortavel';
    }

    function capturarControle(controle) {
        return {
            controle,
            valor: controle.value,
            marcado: controle.checked
        };
    }

    function capturarLogo() {
        if (!temLogo) {
            return null;
        }

        return {
            src: logoPreview.getAttribute('src') || '',
            oculto: logoPreview.hidden,
            placeholderOculto: logoPlaceholder.hidden
        };
    }

    function capturarSnapshot() {
        return {
            controles: controles.map(capturarControle),
            densidade: temDensidade ? obterDensidade() : null,
            logo: capturarLogo(),
            perfil: perfil ? perfil.obterEstado() : null
        };
    }

    function controleMudou(registro) {
        if (registro.controle.type === 'checkbox' || registro.controle.type === 'radio') {
            return registro.controle.checked !== registro.marcado;
        }
        return registro.controle.value !== registro.valor;
    }

    function logoMudou() {
        if (!snapshot || !snapshot.logo || !temLogo) {
            return false;
        }

        const logoAtual = capturarLogo();
        return logoPendente
            || logoAtual.src !== snapshot.logo.src
            || logoAtual.oculto !== snapshot.logo.oculto
            || logoAtual.placeholderOculto !== snapshot.logo.placeholderOculto;
    }

    function temAlteracoesPendentes() {
        if (!snapshot) {
            return false;
        }
        if (perfil && perfil.estaEditando()) {
            return true;
        }
        if (temDensidade && obterDensidade() !== snapshot.densidade) {
            return true;
        }
        if (logoMudou()) {
            return true;
        }
        return snapshot.controles.some(controleMudou);
    }

    function atualizarVisibilidade() {
        const visivel = temAlteracoesPendentes();
        botaoSalvar.hidden = !visivel;
        botaoRestaurar.hidden = !visivel;
    }

    function limparCamposTransitorios() {
        if (formSenha) {
            formSenha.reset();
            if (senhaNova) {
                senhaNova.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }
        pagina.querySelectorAll('input[type="file"]').forEach((entrada) => {
            entrada.value = '';
        });
        logoPendente = false;
    }

    function aplicarSnapshot() {
        ignorarEventos = true;

        snapshot.controles.forEach((registro) => {
            if (registro.controle.type === 'checkbox' || registro.controle.type === 'radio') {
                registro.controle.checked = registro.marcado;
            } else {
                registro.controle.value = registro.valor;
            }
        });

        if (temDensidade && preferencias) {
            preferencias.definirDensidade(snapshot.densidade);
        }

        if (snapshot.logo && temLogo) {
            if (snapshot.logo.src) {
                logoPreview.src = snapshot.logo.src;
            } else {
                logoPreview.removeAttribute('src');
            }
            logoPreview.hidden = snapshot.logo.oculto;
            logoPlaceholder.hidden = snapshot.logo.placeholderOculto;
        }

        if (perfil) {
            perfil.aplicarEstado(snapshot.perfil);
        }
        if (preferencias) {
            preferencias.atualizarVolume();
        }
        if (operacao) {
            operacao.atualizarPreviaCodigo();
            operacao.atualizarDesconto();
        }

        if (formSenha) {
            formSenha.reset();
            if (senhaNova) {
                senhaNova.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }

        pagina.querySelectorAll('input[type="file"]').forEach((entrada) => {
            entrada.value = '';
        });
        logoPendente = false;
        ignorarEventos = false;
    }

    function salvarAlteracoes() {
        if (perfil && !perfil.salvar({ notificarSucesso: false })) {
            atualizarVisibilidade();
            return;
        }

        ignorarEventos = true;
        limparCamposTransitorios();
        snapshot = capturarSnapshot();
        ignorarEventos = false;

        atualizarVisibilidade();
        mostrarToast('Alterações salvas localmente (simulação).', 'sucesso');
    }

    function restaurarAlteracoes() {
        if (!temAlteracoesPendentes()) {
            atualizarVisibilidade();
            return;
        }

        aplicarSnapshot();
        atualizarVisibilidade();
        mostrarToast('Alterações não salvas foram descartadas.', 'info');
    }

    function tratarEventoDeEdicao(evento) {
        if (ignorarEventos) {
            return;
        }

        const alvo = evento.target;
        if (!(alvo instanceof HTMLElement) || !alvo.matches('input, select, textarea')) {
            return;
        }

        if (alvo.type === 'file') {
            const temArquivo = Boolean(alvo.files && alvo.files.length);
            if (alvo.id === 'logo-input' && temArquivo) {
                logoPendente = true;
            }
            if (!temArquivo) {
                return;
            }
        }

        atualizarVisibilidade();
    }

    pagina.addEventListener('input', tratarEventoDeEdicao);
    pagina.addEventListener('change', tratarEventoDeEdicao);

    /* Ações que alteram controles sem disparar input/change. */
    if (botaoEditarPerfil) {
        botaoEditarPerfil.addEventListener('click', () => queueMicrotask(atualizarVisibilidade));
    }
    botoesDensidade.forEach((botao) => {
        botao.addEventListener('click', () => queueMicrotask(atualizarVisibilidade));
    });
    if (botaoAtivarNotificacoes) {
        botaoAtivarNotificacoes.addEventListener('click', () => queueMicrotask(atualizarVisibilidade));
    }

    /* O salvamento e o cancelamento próprios do perfil também atualizam o estado global. */
    if (formPerfil && perfil) {
        formPerfil.addEventListener('submit', () => {
            queueMicrotask(() => {
                if (snapshot && !perfil.estaEditando()) {
                    snapshot.perfil = perfil.obterEstado();
                }
                atualizarVisibilidade();
            });
        });
    }
    if (botaoCancelarPerfil) {
        botaoCancelarPerfil.addEventListener('click', () => queueMicrotask(atualizarVisibilidade));
    }

    botaoSalvar.addEventListener('click', salvarAlteracoes);
    botaoRestaurar.addEventListener('click', restaurarAlteracoes);

    snapshot = capturarSnapshot();
    atualizarVisibilidade();
}
