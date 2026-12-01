export const STATUS_ENTREGA = Object.freeze({
    Ativo: { label: 'Ativo', variante: 'sucesso' },
    Inativo: { label: 'Inativo', variante: 'erro' },
    Pendente: { label: 'Pendente', variante: 'atencao' }
});

export const STATUS_OPCOES = Object.freeze(['Ativo', 'Inativo', 'Pendente']);

let proximoId = 6;

export function gerarIdCliente() {
    const id = `CLI-${String(proximoId).padStart(3, '0')}`;
    proximoId += 1;
    return id;
}

export function criarClientesMock() {
    return [
        {
            id: 'CLI-001',
            nome_cliente: 'Maria Silva Santos',
            telefoneCliente: '(11) 99876-5432',
            enderecoEntrega: 'Rua das Flores, 123 - Centro, São Paulo - SP',
            statusEntrega: 'Ativo',
            cpf_cnpj: '123.456.789-09',
            dataCadastro: '2026-01-15'
        },
        {
            id: 'CLI-002',
            nome_cliente: 'Comércio Bom Sabor Ltda.',
            telefoneCliente: '(21) 3456-7890',
            enderecoEntrega: 'Av. Brasil, 450 - Loja 2, Rio de Janeiro - RJ',
            statusEntrega: 'Ativo',
            cpf_cnpj: '12.345.678/0001-95',
            dataCadastro: '2026-02-03'
        },
        {
            id: 'CLI-003',
            nome_cliente: 'João Carlos Oliveira',
            telefoneCliente: '(31) 98765-4321',
            enderecoEntrega: 'Rua Minas Gerais, 88 - Savassi, Belo Horizonte - MG',
            statusEntrega: 'Pendente',
            cpf_cnpj: '987.654.321-00',
            dataCadastro: '2026-03-10'
        },
        {
            id: 'CLI-004',
            nome_cliente: 'Ana Paula Ferreira',
            telefoneCliente: '(41) 99123-4567',
            enderecoEntrega: 'Rua XV de Novembro, 200 - Centro, Curitiba - PR',
            statusEntrega: 'Inativo',
            cpf_cnpj: '456.789.123-64',
            dataCadastro: '2026-03-22'
        },
        {
            id: 'CLI-005',
            nome_cliente: 'TechSul Distribuidora Ltda.',
            telefoneCliente: '(51) 3322-1100',
            enderecoEntrega: 'Av. Ipiranga, 1500 - Sala 301, Porto Alegre - RS',
            statusEntrega: 'Ativo',
            cpf_cnpj: '98.765.432/0001-98',
            dataCadastro: '2026-04-05'
        }
    ];
}
