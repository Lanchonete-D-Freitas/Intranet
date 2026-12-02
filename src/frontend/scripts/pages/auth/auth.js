// Script compartilhado pelas telas de autenticação (login e cadastro).
// Permanece como script clássico porque os formulários usam handlers inline.
function fazer_login() {
    const form = document.querySelector('form');
    const usuario = document.getElementById('user');
    const senha = document.getElementById('pass');

    if (!form || !usuario || !senha || form.dataset.loginConfigurado === 'true') {
        return;
    }

    form.dataset.loginConfigurado = 'true';
    form.addEventListener('submit', (evento) => {
        evento.preventDefault();

        if (usuario.value.trim() !== '' && senha.value.trim() !== '') {
            window.location.href = 'home.html';
        } else {
            alert('Usuário ou Senha inválidos');
        }
    });
}

function mostrar_senha() {
    const campoSenha = document.getElementById('pass');
    const botaoSenha = document.getElementById('showpass');

    if (!campoSenha || !botaoSenha) {
        return;
    }

    if (campoSenha.type === 'password') {
        campoSenha.type = 'text';
        botaoSenha.textContent = '🙈';
        botaoSenha.setAttribute('aria-label', 'Ocultar Senha');
    } else {
        campoSenha.type = 'password';
        botaoSenha.textContent = '🙉';
        botaoSenha.setAttribute('aria-label', 'Mostrar Senha');
    }
}

function cadastrar() {
    const form = document.querySelector('form');
    const senha = document.querySelector('#pass_cad');
    const confirmacao = document.querySelector('#pass_confir');

    if (!form || !senha || !confirmacao || form.dataset.cadastroConfigurado === 'true') {
        return;
    }

    form.dataset.cadastroConfigurado = 'true';
    form.addEventListener('submit', (evento) => {
        if (senha.value !== confirmacao.value) {
            alert('As senhas devem ser iguais');
            evento.preventDefault();
        } else {
            alert('Cadastro realizado com sucesso! ');
            window.location.href = 'login.html';
        }
    });
}
