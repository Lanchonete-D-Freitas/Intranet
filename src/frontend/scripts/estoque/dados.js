export const CATEGORIAS = Object.freeze({
    ingredientes: { label: 'Ingredientes' },
    bebidas: { label: 'Bebidas' },
    embalagens: { label: 'Embalagens' },
    limpeza: { label: 'Limpeza' },
    sobremesas: { label: 'Sobremesas' }
});

export const DEPOSITOS = Object.freeze({
    cozinha: { label: 'Cozinha' },
    estoque_principal: { label: 'Estoque Principal' },
    geladeira: { label: 'Geladeira' },
    bancada: { label: 'Bancada' }
});

export const STATUS_ESTOQUE = Object.freeze({
    normal: { label: 'Normal', variante: 'sucesso' },
    baixo: { label: 'Estoque baixo', variante: 'atencao' },
    zerado: { label: 'Zerado', variante: 'erro' }
});

export function calcularStatus(quantidade, minimo) {
    if (quantidade <= 0) {
        return 'zerado';
    }
    if (quantidade <= minimo) {
        return 'baixo';
    }
    return 'normal';
}

export function criarProdutosMock() {
    const produtos = [
        { id: 'PRD-001', nome: 'Pão de hambúrguer', codigo: 'PRD-001', categoria: 'ingredientes', deposito: 'cozinha', quantidade: 120, minimo: 30, custoUnitario: 0.85 },
        { id: 'PRD-002', nome: 'Carne bovina 120g', codigo: 'PRD-002', categoria: 'ingredientes', deposito: 'geladeira', quantidade: 48, minimo: 20, custoUnitario: 4.50 },
        { id: 'PRD-003', nome: 'Queijo mussarela fatiado', codigo: 'PRD-003', categoria: 'ingredientes', deposito: 'geladeira', quantidade: 18, minimo: 25, custoUnitario: 2.10 },
        { id: 'PRD-004', nome: 'Alface americana', codigo: 'PRD-004', categoria: 'ingredientes', deposito: 'geladeira', quantidade: 8, minimo: 10, custoUnitario: 1.30 },
        { id: 'PRD-005', nome: 'Tomate', codigo: 'PRD-005', categoria: 'ingredientes', deposito: 'cozinha', quantidade: 0, minimo: 15, custoUnitario: 0.90 },
        { id: 'PRD-006', nome: 'Refrigerante lata 350ml', codigo: 'PRD-006', categoria: 'bebidas', deposito: 'estoque_principal', quantidade: 200, minimo: 50, custoUnitario: 2.80 },
        { id: 'PRD-007', nome: 'Água mineral 500ml', codigo: 'PRD-007', categoria: 'bebidas', deposito: 'estoque_principal', quantidade: 35, minimo: 40, custoUnitario: 1.20 },
        { id: 'PRD-008', nome: 'Suco natural 300ml', codigo: 'PRD-008', categoria: 'bebidas', deposito: 'geladeira', quantidade: 12, minimo: 15, custoUnitario: 3.50 },
        { id: 'PRD-009', nome: 'Embalagem para lanche', codigo: 'PRD-009', categoria: 'embalagens', deposito: 'estoque_principal', quantidade: 300, minimo: 80, custoUnitario: 0.45 },
        { id: 'PRD-010', nome: 'Copo descartável 500ml', codigo: 'PRD-010', categoria: 'embalagens', deposito: 'estoque_principal', quantidade: 0, minimo: 100, custoUnitario: 0.25 },
        { id: 'PRD-011', nome: 'Guardanapo', codigo: 'PRD-011', categoria: 'embalagens', deposito: 'bancada', quantidade: 500, minimo: 100, custoUnitario: 0.05 },
        { id: 'PRD-012', nome: 'Detergente neutro', codigo: 'PRD-012', categoria: 'limpeza', deposito: 'estoque_principal', quantidade: 6, minimo: 5, custoUnitario: 3.90 },
        { id: 'PRD-013', nome: 'Desinfetante', codigo: 'PRD-013', categoria: 'limpeza', deposito: 'estoque_principal', quantidade: 3, minimo: 4, custoUnitario: 7.50 },
        { id: 'PRD-014', nome: 'Batata frita congelada', codigo: 'PRD-014', categoria: 'ingredientes', deposito: 'geladeira', quantidade: 22, minimo: 10, custoUnitario: 12.00 },
        { id: 'PRD-015', nome: 'Molho especial', codigo: 'PRD-015', categoria: 'ingredientes', deposito: 'cozinha', quantidade: 9, minimo: 8, custoUnitario: 6.40 },
        { id: 'PRD-016', nome: 'Sorvete de chocolate', codigo: 'PRD-016', categoria: 'sobremesas', deposito: 'geladeira', quantidade: 14, minimo: 6, custoUnitario: 18.00 },
        { id: 'PRD-017', nome: 'Brownie', codigo: 'PRD-017', categoria: 'sobremesas', deposito: 'bancada', quantidade: 0, minimo: 5, custoUnitario: 4.80 },
        { id: 'PRD-018', nome: 'Bacon fatiado', codigo: 'PRD-018', categoria: 'ingredientes', deposito: 'geladeira', quantidade: 16, minimo: 12, custoUnitario: 5.60 }
    ];

    return produtos.map((produto) => ({
        ...produto,
        status: calcularStatus(produto.quantidade, produto.minimo)
    }));
}

export function criarMovimentacoesMock() {
    const agora = new Date();
    const base = (dias, hora, minuto) => {
        const data = new Date(agora);
        data.setDate(data.getDate() - dias);
        data.setHours(hora, minuto, 0, 0);
        return data.toISOString();
    };

    return [
        { id: 'MOV-001', data: base(0, 9, 15), produto: 'Pão de hambúrguer', tipo: 'entrada', quantidade: 40, deposito: 'Cozinha', observacao: 'Reposição semanal' },
        { id: 'MOV-002', data: base(0, 8, 30), produto: 'Refrigerante lata 350ml', tipo: 'entrada', quantidade: 60, deposito: 'Estoque Principal', observacao: 'Pedido fornecedor' },
        { id: 'MOV-003', data: base(1, 16, 45), produto: 'Queijo mussarela fatiado', tipo: 'saida', quantidade: 10, deposito: 'Geladeira', observacao: 'Consumo do dia' },
        { id: 'MOV-004', data: base(1, 10, 20), produto: 'Tomate', tipo: 'saida', quantidade: 15, deposito: 'Cozinha', observacao: 'Uso na produção' },
        { id: 'MOV-005', data: base(2, 14, 0), produto: 'Detergente neutro', tipo: 'entrada', quantidade: 4, deposito: 'Estoque Principal', observacao: 'Compra de reposição' },
        { id: 'MOV-006', data: base(3, 11, 10), produto: 'Copo descartável 500ml', tipo: 'saida', quantidade: 100, deposito: 'Estoque Principal', observacao: 'Consumo alto no fim de semana' }
    ];
}
