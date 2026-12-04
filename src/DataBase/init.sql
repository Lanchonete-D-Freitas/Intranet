CREATE DATABASE lanchonete_dfreitas;
USE lanchonete_dfreitas;


CREATE TABLE Categoria (
    id_categoria INT PRIMARY KEY IDENTITY(1,1),
    ctg_nome VARCHAR(50),
    ctg_descricao VARCHAR(100)
);

CREATE TABLE Marca (
    id_marca INT PRIMARY KEY IDENTITY(1,1),
    nome VARCHAR(50),
    descricao VARCHAR(100)
);

CREATE TABLE Produto (
    id_produto INT PRIMARY KEY IDENTITY(1,1),
    nome VARCHAR(50),
    descricao VARCHAR(100),
    tipo_produto VARCHAR(10),
    unidade INT,
    preco_venda DECIMAL(10,2),
    categoria INT,
    id_marca INT,

    CONSTRAINT CK_tipo_produto
    CHECK (tipo_produto IN ('Produto', 'Insumo')),

    CONSTRAINT fk_produto_categoria
    FOREIGN KEY (categoria)
    REFERENCES Categoria(id_categoria),

    CONSTRAINT fk_produto_marca
    FOREIGN KEY (id_marca)
    REFERENCES Marca(id_marca)
);

CREATE TABLE Estoque (
    id_estoque INT PRIMARY KEY IDENTITY(1,1),
    id_produto INT NOT NULL UNIQUE,
    quantidade_atual INT DEFAULT 0,
    estoque_minimo INT DEFAULT 0,
    data_ultima_atualizacao DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_estoque_produto
    FOREIGN KEY (id_produto)
    REFERENCES Produto(id_produto)
);

CREATE TABLE Pedido (
    id_pedido INT PRIMARY KEY IDENTITY(1,1),
    dataHora DATETIME DEFAULT GETDATE(),
    valorTotal DECIMAL(10,2),
    observacao VARCHAR(200),
    tipo_venda VARCHAR(30),
    status_pedido VARCHAR(20),

    CONSTRAINT CK_status_pedido
    CHECK (status_pedido IN (
        'Aguardando Preparo',
        'Preparando',
        'Entregando',
        'Cancelado',
        'Entregue'
    )),

    CONSTRAINT CK_tipo_venda
    CHECK (tipo_venda IN (
        'Balcão',
        'Aplicativo De Vendas',
        'Rede Social'
    ))
);

CREATE TABLE Item_Pedido (
    id_item_pedido INT PRIMARY KEY IDENTITY(1,1),
    quantidade_produto INT NOT NULL,
    observacao VARCHAR(200),
    id_produto INT NOT NULL,
    id_pedido INT NOT NULL,

    CONSTRAINT fk_item_produto
    FOREIGN KEY (id_produto)
    REFERENCES Produto(id_produto),

    CONSTRAINT fk_item_pedido
    FOREIGN KEY (id_pedido)
    REFERENCES Pedido(id_pedido)
);

CREATE TABLE Cargo (
    id_cargo INT PRIMARY KEY IDENTITY(1,1),
    nome_cargo VARCHAR(50),
    descricao_cargo VARCHAR(200)
);

CREATE TABLE Funcionario (
    id_funcionario INT PRIMARY KEY IDENTITY(1,1),
    nome VARCHAR(50),
    id_cargo INT,
    telefone VARCHAR(20),
    email VARCHAR(70),
    hash_senha VARCHAR(64),
    ativo BIT DEFAULT 1,

    CONSTRAINT fk_funcionario_cargo
    FOREIGN KEY (id_cargo)
    REFERENCES Cargo(id_cargo)
);

CREATE TABLE Plataforma_Delivery (
    id_plataforma INT PRIMARY KEY IDENTITY(1,1),
    nome VARCHAR(50)
);

CREATE TABLE Cliente (
    id_cliente INT PRIMARY KEY IDENTITY(1,1),
    nome_cliente VARCHAR(50),
    telefoneCliente VARCHAR(20),
    logradouro VARCHAR(100),
    numero VARCHAR(10),
    complemento VARCHAR(50),
    bairro VARCHAR(50),
    cep VARCHAR(9),
    cidade VARCHAR(50)
);

CREATE TABLE Delivery (
    id_delivery INT PRIMARY KEY IDENTITY(1,1),
    vl_TaxaEntrega DECIMAL(10,2),
    id_pedido INT NOT NULL,
    id_plataforma_delivery INT,
    id_cliente INT NOT NULL,

    CONSTRAINT fk_delivery_pedido
    FOREIGN KEY (id_pedido)
    REFERENCES Pedido(id_pedido),

    CONSTRAINT fk_delivery_cliente
    FOREIGN KEY (id_cliente)
    REFERENCES Cliente(id_cliente),

    CONSTRAINT fk_delivery_plataforma
    FOREIGN KEY (id_plataforma_delivery)
    REFERENCES Plataforma_Delivery(id_plataforma)
);

CREATE TABLE Metodo_Pagamento (
    id_met_pag INT PRIMARY KEY IDENTITY(1,1),
    nm_met_pag VARCHAR(30)
);

CREATE TABLE Pagamento (
    id_pagamento INT PRIMARY KEY IDENTITY(1,1),
    dt_pagamento DATE,
    st_pagamento VARCHAR(10),
    id_pedido INT NOT NULL,
    id_met_pag INT NOT NULL,

    CONSTRAINT fk_pagamento_pedido
    FOREIGN KEY (id_pedido)
    REFERENCES Pedido(id_pedido),

    CONSTRAINT fk_pagamento_metodo
    FOREIGN KEY (id_met_pag)
    REFERENCES Metodo_Pagamento(id_met_pag),

    CONSTRAINT CK_st_pagamento
    CHECK (st_pagamento IN (
        'Pago',
        'Vencido',
        'Em Aberto'
    ))
);

CREATE TABLE Boleto (
    id_boleto INT PRIMARY KEY IDENTITY(1,1),
    id_pagamento INT NOT NULL,

    CONSTRAINT fk_boleto_pagamento
    FOREIGN KEY (id_pagamento)
    REFERENCES Pagamento(id_pagamento)
);

CREATE TABLE Movimentacao_Estoque (
    id_movimentacao INT PRIMARY KEY IDENTITY(1,1),
    id_produto INT NOT NULL,
    tipo_movimentacao VARCHAR(10) NOT NULL,
    quantidade INT NOT NULL,
    custo_unitario DECIMAL(10,2) NOT NULL,

    custo_total AS
        (CONVERT(DECIMAL(12,2), quantidade * custo_unitario)) PERSISTED,

    data_movimentacao DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_movimentacao_produto
    FOREIGN KEY (id_produto)
    REFERENCES Produto(id_produto),

    CONSTRAINT CK_tipo_movimentacao
    CHECK (tipo_movimentacao IN (
        'Entrada',
        'Saida',
        'Ajuste'
    )),

    CONSTRAINT CK_quantidade_movimentacao
    CHECK (quantidade > 0),

    CONSTRAINT CK_custo_unitario
    CHECK (custo_unitario >= 0)
);
