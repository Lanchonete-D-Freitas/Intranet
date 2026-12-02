import { mostrarToast } from '../../commons/ui.js';
import { escaparHtml } from '../../commons/utils.js';
import { STATUS_OPCOES, gerarIdCliente } from './dados.js';
import {
    aplicarMascaraDocumento,
    aplicarMascaraTelefone,
    apenasDigitos,
    normalizarDocumento,
    validarDocumento,
    validarTelefone
} from './validacoes.js';

function obterCampos(root) {
    return {
        nome_cliente: root.querySelector('#nome_cliente'),
        telefoneCliente: root.querySelector('#telefoneCliente'),
        enderecoEntrega: root.querySelector('#enderecoEntrega'),
        statusEntrega: root.querySelector('#statusEntrega'),
        cpf_cnpj: root.querySelector('#cpf_cnpj')
    };
}

function limparErros(root) {
    const container = root.querySelector('#erros-form-cliente');
    container.innerHTML = '';
    root.querySelectorAll('.campo-invalido').forEach((campo) => campo.classList.remove('campo-invalido'));
    root.querySelectorAll('.mensagem-campo-erro').forEach((el) => el.remove());
}

function mostrarErros(root, erros) {
    const container = root.querySelector('#erros-form-cliente');
    const campos = obterCampos(root);

    Object.entries(erros.porCampo).forEach(([chave, mensagem]) => {
        const campo = campos[chave];
        if (!campo) return;
        campo.classList.add('campo-invalido');
        const msg = document.createElement('span');
        msg.className = 'mensagem-campo-erro';
        msg.textContent = mensagem;
        campo.closest('.campo-grupo')?.appendChild(msg);
    });

    if (erros.gerais.length > 0) {
        container.innerHTML = `
            <div class="alerta alerta-erro" role="alert">
                <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
                <div>
                    <strong>Verifique os campos informados:</strong>
                    <ul>${erros.gerais.map((erro) => `<li>${escaparHtml(erro)}</li>`).join('')}</ul>
                </div>
            </div>`;
    }
}

function lerFormulario(root) {
    const campos = obterCampos(root);
    return {
        nome_cliente: campos.nome_cliente.value.trim(),
        telefoneCliente: campos.telefoneCliente.value.trim(),
        enderecoEntrega: campos.enderecoEntrega.value.trim(),
        statusEntrega: campos.statusEntrega.value,
        cpf_cnpj: campos.cpf_cnpj.value.trim()
    };
}

function validarFormulario(dados, clientes, clienteIdAtual = null) {
    const erros = { porCampo: {}, gerais: [] };
    const adicionar = (campo, mensagem) => {
        erros.porCampo[campo] = mensagem;
        erros.gerais.push(mensagem);
    };

    if (!dados.nome_cliente) {
        adicionar('nome_cliente', 'Informe o nome do cliente.');
    }

    if (!dados.telefoneCliente) {
        adicionar('telefoneCliente', 'Informe o telefone.');
    } else if (!validarTelefone(dados.telefoneCliente)) {
        adicionar('telefoneCliente', 'Informe um telefone válido com DDD.');
    }

    if (!dados.enderecoEntrega) {
        adicionar('enderecoEntrega', 'Informe o endereço de entrega.');
    }

    if (!dados.statusEntrega || !STATUS_OPCOES.includes(dados.statusEntrega)) {
        adicionar('statusEntrega', 'Selecione um status de entrega válido.');
    }

    if (!dados.cpf_cnpj) {
        adicionar('cpf_cnpj', 'Informe o CPF ou CNPJ.');
    } else if (!validarDocumento(dados.cpf_cnpj)) {
        adicionar('cpf_cnpj', 'Informe um CPF ou CNPJ válido.');
    } else {
        const doc = normalizarDocumento(dados.cpf_cnpj);
        const duplicado = clientes.some((cliente) => (
            normalizarDocumento(cliente.cpf_cnpj) === doc && cliente.id !== clienteIdAtual
        ));
        if (duplicado) {
            adicionar('cpf_cnpj', 'Já existe um cliente cadastrado com este CPF/CNPJ.');
        }
    }

    return erros;
}

function preencherFormulario(root, cliente) {
    const campos = obterCampos(root);
    campos.nome_cliente.value = cliente?.nome_cliente ?? '';
    campos.telefoneCliente.value = cliente?.telefoneCliente ?? '';
    campos.enderecoEntrega.value = cliente?.enderecoEntrega ?? '';
    campos.statusEntrega.value = cliente?.statusEntrega ?? 'Ativo';
    campos.cpf_cnpj.value = cliente?.cpf_cnpj ?? '';
}

function definirModoFormulario(root, modo) {
    const campos = obterCampos(root);
    const somenteLeitura = modo === 'visualizar';
    const titulo = root.querySelector('#titulo-cadastro');
    const descricao = root.querySelector('#descricao-cadastro');
    const breadcrumb = root.querySelector('#breadcrumb-atual');
    const botaoSalvar = root.querySelector('#btn-salvar-cliente');

    Object.values(campos).forEach((campo) => {
        campo.disabled = somenteLeitura;
    });

    botaoSalvar.hidden = somenteLeitura;
    root.querySelector('#btn-cancelar-cliente').textContent = somenteLeitura ? 'Voltar' : 'Cancelar';

    if (modo === 'novo') {
        titulo.textContent = 'Cadastrar Novo Cliente';
        descricao.textContent = 'Preencha as informações para adicionar um novo cliente ao sistema.';
        breadcrumb.textContent = 'Novo Cliente';
    } else if (modo === 'editar') {
        titulo.textContent = 'Editar Cliente';
        descricao.textContent = 'Atualize as informações do cliente selecionado.';
        breadcrumb.textContent = 'Editar Cliente';
    } else {
        titulo.textContent = 'Visualizar Cliente';
        descricao.textContent = 'Consulte as informações cadastradas do cliente.';
        breadcrumb.textContent = 'Visualizar Cliente';
    }
}

function abrirViewCadastro(root) {
    root.querySelector('#view-lista').hidden = true;
    root.querySelector('#view-cadastro').hidden = false;
    root.querySelector('#view-cadastro').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function fecharCadastro(root) {
    limparErros(root);
    root.querySelector('#view-cadastro').hidden = true;
    root.querySelector('#view-lista').hidden = false;
    root.querySelector('#dashboard-header')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function abrirCadastro(root, modo = 'novo', cliente = null) {
    limparErros(root);
    preencherFormulario(root, cliente);
    definirModoFormulario(root, modo);
    abrirViewCadastro(root);
    if (modo !== 'visualizar') {
        root.querySelector('#nome_cliente')?.focus();
    }
}

export function iniciarCadastro(root, store) {
    const campos = obterCampos(root);
    const form = root.querySelector('#form-cliente');

    campos.telefoneCliente.addEventListener('input', (evento) => {
        evento.target.value = aplicarMascaraTelefone(evento.target.value);
    });

    campos.cpf_cnpj.addEventListener('input', (evento) => {
        evento.target.value = aplicarMascaraDocumento(evento.target.value);
    });

    root.querySelector('#btn-voltar-lista').addEventListener('click', () => fecharCadastro(root));
    root.querySelector('#btn-cancelar-cliente').addEventListener('click', () => fecharCadastro(root));

    form.addEventListener('submit', (evento) => {
        evento.preventDefault();
        limparErros(root);

        const estado = store.obter();
        if (estado.modoCadastro === 'visualizar') {
            return;
        }

        const dados = lerFormulario(root);
        const erros = validarFormulario(dados, estado.clientes, estado.clienteEditandoId);

        if (erros.gerais.length > 0) {
            mostrarErros(root, erros);
            return;
        }

        if (estado.modoCadastro === 'editar' && estado.clienteEditandoId) {
            const clientes = estado.clientes.map((cliente) => (
                cliente.id === estado.clienteEditandoId
                    ? { ...cliente, ...dados }
                    : cliente
            ));
            store.definir({ clientes, clienteEditandoId: null, modoCadastro: 'lista' });
            mostrarToast('Cliente atualizado com sucesso.', 'sucesso');
            fecharCadastro(root);
            return;
        }

        const novoCliente = {
            id: gerarIdCliente(),
            ...dados,
            dataCadastro: new Date().toISOString().slice(0, 10)
        };

        store.definir({
            clientes: [novoCliente, ...store.obter().clientes],
            clienteEditandoId: null,
            modoCadastro: 'lista'
        });
        mostrarToast('Cliente cadastrado com sucesso.', 'sucesso');
        fecharCadastro(root);
    });
}
