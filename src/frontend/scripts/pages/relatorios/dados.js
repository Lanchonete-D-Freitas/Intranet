const HOJE = '2026-12-01';

const DIAS_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

const CUSTO_INSUMO = Object.freeze({
    'Frango desfiado': 18.9,
    'Massa para salgado': 7.5,
    'Óleo': 8.2,
    'Carne moída': 22,
    'Queijo mussarela': 32,
    'Salsicha': 14,
    'Massa para pastel': 8,
    'Refrigerante (lata)': 2.8,
    'Laranja': 6,
    'Café em pó': 42,
    'Trigo para quibe': 5,
    'Massa de churros': 9,
    'Açúcar e canela': 12
});

const UNIDADE_INSUMO = Object.freeze({
    'Refrigerante (lata)': 'un'
});

export const CATALOGO = Object.freeze([
    { nome: 'Coxinha', preco: 8, base: 52, insumos: { 'Frango desfiado': 0.04, 'Massa para salgado': 0.035, 'Óleo': 0.012 } },
    { nome: 'Risole de carne', preco: 8, base: 36, insumos: { 'Carne moída': 0.04, 'Massa para salgado': 0.035, 'Óleo': 0.012 } },
    { nome: 'Bolinha de queijo', preco: 7.5, base: 30, insumos: { 'Queijo mussarela': 0.03, 'Massa para salgado': 0.03, 'Óleo': 0.01 } },
    { nome: 'Esfiha de carne', preco: 8, base: 24, insumos: { 'Carne moída': 0.045, 'Massa para salgado': 0.04 } },
    { nome: 'Enroladinho de salsicha', preco: 7, base: 20, insumos: { 'Salsicha': 0.04, 'Massa para salgado': 0.03, 'Óleo': 0.01 } },
    { nome: 'Pastel de queijo', preco: 9, base: 14, insumos: { 'Queijo mussarela': 0.04, 'Massa para pastel': 0.05, 'Óleo': 0.015 } },
    { nome: 'Empada de frango', preco: 8.5, base: 12, insumos: { 'Frango desfiado': 0.035, 'Massa para salgado': 0.03 } },
    { nome: 'Refrigerante lata', preco: 6, base: 18, insumos: { 'Refrigerante (lata)': 1 } },
    { nome: 'Suco de laranja', preco: 7, base: 10, insumos: { 'Laranja': 0.25 } },
    { nome: 'Café', preco: 4, base: 15, insumos: { 'Café em pó': 0.012 } },
    { nome: 'Quibe', preco: 8, base: 3, insumos: { 'Carne moída': 0.05, 'Trigo para quibe': 0.03, 'Óleo': 0.01 } },
    { nome: 'Mini churros', preco: 10, base: 1, insumos: { 'Massa de churros': 0.06, 'Açúcar e canela': 0.01, 'Óleo': 0.015 } }
]);

export const FORMAS_PAGAMENTO = Object.freeze([
    { id: 'dinheiro', rotulo: 'Dinheiro' },
    { id: 'pix', rotulo: 'PIX' },
    { id: 'credito', rotulo: 'Crédito' },
    { id: 'debito', rotulo: 'Débito' },
    { id: 'delivery', rotulo: 'Delivery' }
]);

export const PERIODOS_RELATORIO = Object.freeze([
    { id: 'hoje', rotulo: 'Hoje', inicio: HOJE, fim: HOJE },
    { id: '7-dias', rotulo: 'Últimos 7 dias', inicio: '2026-11-25', fim: HOJE },
    { id: '30-dias', rotulo: 'Últimos 30 dias', inicio: '2026-11-02', fim: HOJE },
    { id: 'mes', rotulo: 'Novembro/2026', inicio: '2026-11-01', fim: '2026-11-30' }
]);

function dinheiro(valor) {
    return Math.round(Number(valor) * 100) / 100;
}

function criarAleatorio(semente) {
    let estado = semente >>> 0;

    return () => {
        estado = (Math.imul(1664525, estado) + 1013904223) >>> 0;
        return estado / 4294967296;
    };
}

export function indiceSemana(iso) {
    const [ano, mes, dia] = iso.split('-').map(Number);
    return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
}

export function formatarDataRelatorio(iso) {
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
}

export function formatarDataCurtaRelatorio(iso) {
    const [, mes, dia] = iso.split('-');
    return `${dia}/${mes}`;
}

export function nomeDiaSemana(iso) {
    return DIAS_SEMANA[indiceSemana(iso)];
}

function fatorSemana(iso) {
    return [0.62, 1, 0.96, 1, 1.05, 1.22, 0.9][indiceSemana(iso)];
}

function quantidadeDoProduto(produto, fator, aleatorio) {
    if (produto.nome === 'Mini churros') {
        if (aleatorio() < 0.74) {
            return 0;
        }

        return aleatorio() < 0.35 ? 2 : 1;
    }

    const oscilacao = 0.82 + aleatorio() * 0.36;
    let quantidade = Math.round(produto.base * fator * oscilacao);

    if (produto.nome === 'Quibe' && aleatorio() < 0.22) {
        quantidade = 0;
    }

    return Math.max(0, quantidade);
}

function distribuirPagamentos(ganhos, aleatorio) {
    const bruto = {
        dinheiro: 0.17 + (aleatorio() - 0.5) * 0.04,
        pix: 0.29 + (aleatorio() - 0.5) * 0.04,
        credito: 0.22 + (aleatorio() - 0.5) * 0.03,
        debito: 0.15 + (aleatorio() - 0.5) * 0.03,
        delivery: 0.17 + (aleatorio() - 0.5) * 0.04
    };
    const soma = Object.values(bruto).reduce((total, peso) => total + peso, 0);
    const pagamentos = {};
    let acumulado = 0;

    FORMAS_PAGAMENTO.slice(0, -1).forEach((forma) => {
        pagamentos[forma.id] = dinheiro(ganhos * (bruto[forma.id] / soma));
        acumulado += pagamentos[forma.id];
    });

    pagamentos.delivery = dinheiro(ganhos - acumulado);
    return pagamentos;
}

function montarDia(iso, indice) {
    const aleatorio = criarAleatorio(20261100 + indice * 17);
    const fator = fatorSemana(iso);
    const insumos = new Map();

    const produtos = CATALOGO.map((produto) => {
        const quantidade = quantidadeDoProduto(produto, fator, aleatorio);

        Object.entries(produto.insumos).forEach(([nome, porUnidade]) => {
            const atual = insumos.get(nome) ?? { nome, quantidade: 0, custo: 0, unidade: UNIDADE_INSUMO[nome] ?? 'kg' };
            const consumo = quantidade * porUnidade;
            atual.quantidade += consumo;
            atual.custo += consumo * CUSTO_INSUMO[nome];
            insumos.set(nome, atual);
        });

        return {
            nome: produto.nome,
            quantidade,
            valor: dinheiro(quantidade * produto.preco)
        };
    });

    const ganhos = dinheiro(produtos.reduce((total, produto) => total + produto.valor, 0));
    const pagamentos = distribuirPagamentos(ganhos, aleatorio);
    const custoInsumos = [...insumos.values()].reduce((total, insumo) => total + insumo.custo, 0);
    const gastos = dinheiro(custoInsumos + 36 + aleatorio() * 14 + pagamentos.delivery * 0.12);
    const itens = produtos.reduce((total, produto) => total + produto.quantidade, 0);

    return {
        data: iso,
        pedidos: Math.max(1, Math.round(itens / (2.35 + aleatorio() * 0.45))),
        ganhos,
        gastos,
        lucro: dinheiro(ganhos - gastos),
        pagamentos,
        produtos,
        insumos: [...insumos.values()].map((insumo) => ({
            ...insumo,
            quantidade: Math.round(insumo.quantidade * 1000) / 1000,
            custo: dinheiro(insumo.custo)
        }))
    };
}

function listarDatas() {
    const datas = [];
    const cursor = new Date(Date.UTC(2026, 10, 1));
    const limite = new Date(Date.UTC(2026, 11, 1));

    while (cursor <= limite) {
        const ano = cursor.getUTCFullYear();
        const mes = String(cursor.getUTCMonth() + 1).padStart(2, '0');
        const dia = String(cursor.getUTCDate()).padStart(2, '0');
        datas.push(`${ano}-${mes}-${dia}`);
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return datas;
}

export const DIAS = Object.freeze(listarDatas().map((iso, indice) => Object.freeze(montarDia(iso, indice))));

export function periodoPorId(id) {
    return PERIODOS_RELATORIO.find((periodo) => periodo.id === id) ?? PERIODOS_RELATORIO[3];
}

export function filtrarPeriodo(id) {
    const periodo = periodoPorId(id);
    return DIAS.filter((dia) => dia.data >= periodo.inicio && dia.data <= periodo.fim);
}

export function agregar(dias) {
    const produtos = new Map(CATALOGO.map((produto) => [produto.nome, { nome: produto.nome, quantidade: 0, valor: 0 }]));
    const insumos = new Map();
    const pagamentos = { dinheiro: 0, pix: 0, credito: 0, debito: 0, delivery: 0 };
    let ganhos = 0;
    let gastos = 0;
    let pedidos = 0;

    dias.forEach((dia) => {
        ganhos += dia.ganhos;
        gastos += dia.gastos;
        pedidos += dia.pedidos;

        FORMAS_PAGAMENTO.forEach((forma) => {
            pagamentos[forma.id] += dia.pagamentos[forma.id];
        });

        dia.produtos.forEach((produto) => {
            const atual = produtos.get(produto.nome);
            atual.quantidade += produto.quantidade;
            atual.valor = dinheiro(atual.valor + produto.valor);
        });

        dia.insumos.forEach((insumo) => {
            const atual = insumos.get(insumo.nome) ?? {
                nome: insumo.nome,
                unidade: insumo.unidade,
                quantidade: 0,
                custo: 0
            };
            atual.quantidade += insumo.quantidade;
            atual.custo = dinheiro(atual.custo + insumo.custo);
            insumos.set(insumo.nome, atual);
        });
    });

    FORMAS_PAGAMENTO.forEach((forma) => {
        pagamentos[forma.id] = dinheiro(pagamentos[forma.id]);
    });

    return {
        dias: dias.length,
        ganhos: dinheiro(ganhos),
        gastos: dinheiro(gastos),
        lucro: dinheiro(ganhos - gastos),
        pedidos,
        pagamentos,
        produtos: [...produtos.values()],
        insumos: [...insumos.values()]
            .map((insumo) => ({
                ...insumo,
                quantidade: Math.round(insumo.quantidade * 1000) / 1000
            }))
            .sort((a, b) => b.custo - a.custo)
    };
}
