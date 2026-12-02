import { normalizarTexto } from '../../commons/utils.js';
import { apenasDigitos } from './validacoes.js';

export function filtrarClientes(clientes, estado) {
    const termo = normalizarTexto(estado.busca);
    const termoDigitos = apenasDigitos(estado.busca);

    return clientes.filter((cliente) => {
        if (estado.statusEntrega !== 'todos' && cliente.statusEntrega !== estado.statusEntrega) {
            return false;
        }

        if (!termo) {
            return true;
        }

        const nome = normalizarTexto(cliente.nome_cliente);
        const telefone = apenasDigitos(cliente.telefoneCliente);
        const documento = apenasDigitos(cliente.cpf_cnpj);
        const endereco = normalizarTexto(cliente.enderecoEntrega);

        const matchTexto = nome.includes(termo) || endereco.includes(termo);
        const matchDigitos = termoDigitos.length > 0
            && (telefone.includes(termoDigitos) || documento.includes(termoDigitos));

        return matchTexto || matchDigitos;
    });
}
