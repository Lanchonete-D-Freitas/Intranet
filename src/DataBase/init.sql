--preciso alterar as informações das tables: 
--Clientes 

CREATE DATABASE lanchonete_dfreitas;
USE lanchonete_dfreitas;
.m,ø
CREATE TABLE Categoria(
    id_categoria INT PRIMARY KEY IDENTITY(1,1),
    ctg_nome VARCHAR (50),
    ctg_descricao VARCHAR (100)
);


CREATE TABLE Marca(
    id_marca INT PRIMARY KEY IDENTITY(1,1),
    nome VARCHAR(50),
    descricao VARCHAR(100)
);

CREATE TABLE Produto(
    id_produto INT PRIMARY KEY IDENTITY(1,1),
    nome VARCHAR (50),
    descricao VARCHAR (100),
    tipo_produto VARCHAR (10),
    unidade INT,
    preco_venda FLOAT,
    categoria INT,
    id_marca INT,

    CONSTRAINT CK_tipo_produto CHECK (tipo_produto IN ('Produto', 'Insumo')),

    CONSTRAINT fk_produto_categoria
    FOREIGN KEY (categoria) 
    REFERENCES Categoria(id_categoria),
    
    CONSTRAINT fk_produto_marca
    FOREIGN KEY (id_marca) 
    REFERENCES Marca(id_marca)
);

CREATE TABLE Estoque(
    id_estoque INT PRIMARY KEY IDENTITY(1,1),
    id_produto INT,
    quantidade_atual INT,
    estoque_minimo INT,
    data_ultima_atualizacao DATETIME,
    
    CONSTRAINT fk_estoque_produto
    FOREIGN KEY (id_produto)
    REFERENCES Produto(id_produto)
)


CREATE TABLE Pedido(
    id_Pedido INT PRIMARY KEY IDENTITY(1,1),
    dataHora DATETIME,
    status VARCHAR(15),
    valorTotal DECIMAL(10,2),
    taxaEntrega DECIMAL(10,2),
    observacao VARCHAR(200),
    tipo_venda 
);



CREATE TABLE Item_Pedido(
    id_item_pedido INT PRIMARY KEY IDENTITY(1,1),
    quantidade_produto INT,
    observacao VARCHAR(200),
    id_produto INT,
    id_pedido INT,

    CONSTRAINT fk_item_produto
    FOREIGN KEY (id_produto)
    REFERENCES Produto(id_produto),

    CONSTRAINT fk_item_to_pedido 
    FOREIGN KEY (id_pedido)
    REFERENCES Pedido(id_pedido)
);


CREATE TABLE Cargo (
    id_cargo INT PRIMARY KEY IDENTITY(1,1),
    nome_cargo VARCHAR(50),
    descricao_cargo VARCHAR(200)
);


CREATE TABLE Funcionario(
    id_funcionario INT PRIMARY KEY IDENTITY(1,1),
    nome VARCHAR (50),
    id_cargo INT,
    telefone INT,
    email VARCHAR (70),
    hash_senha VARCHAR (64),
    ativo BIT DEFAULT 1,

    CONSTRAINT fk_id_cargo
    FOREIGN KEY (id_cargo)
    REFERENCES Cargo(id_cargo)
);




CREATE TABLE Plataforma_Delivery(
    id_plataforma INT PRIMARY KEY IDENTITY(1,1),
    nome VARCHAR(50),
    api_url VARCHAR(200),
    token VARCHAR(100)
);

CREATE TABLE Cliente(
    id_cliente INT PRIMARY KEY IDENTITY(1,1),
    nome_cliente VARCHAR(50),
    telefoneCliente VARCHAR (13),
    enderecoEntrega VARCHAR (200),
    statusEntrega VARCHAR(10)
    --check status
);

CREATE TABLE Delivery(
    id_delivery INT PRIMARY KEY IDENTITY(1,1),
    nm_delivery VARCHAR (70),
    vl_TaxaEntrega FLOAT,
    id_pedido INT,
    id_plataforma_delivery INT,
    id_cliente INT,

    CONSTRAINT fk_id_pedido
    FOREIGN KEY (id_pedido)
    REFERENCES Pedido(id_pedido),

    CONSTRAINT fk_id_cliente
    FOREIGN KEY (id_cliente)
    REFERENCES Cliente(id_cliente)
);

CREATE TABLE Metodo_Pagamento(
    id_met_pag INT PRIMARY KEY IDENTITY(1,1),
    taxa_porcentagem DECIMAL(10,2),
    nm_met_pag VARCHAR (20)
);

CREATE TABLE Pagamento(
    id_pagamento INT PRIMARY KEY IDENTITY(1,1),
    dt_pagamento DATE,
    st_pagamento VARCHAR(10),
    id_pedido INT,
    id_met_pag INT,

    CONSTRAINT fk_id_pedido
    FOREIGN KEY (id_pedido)
    REFERENCES Pedido(id_pedido),

    CONSTRAINT fk_id_metodo
    FOREIGN KEY (id_met_pag)
    REFERENCES Metodo_Pagamento(id_met_pag),

    CONSTRAINT CK_st_pagamento CHECK (st_pagamento IN ('Pago', 'Vencido', 'Em Aberto')),
);

CREATE TABLE Boleto(
    id_boleto INT PRIMARY KEY IDENTITY(1,1),
    id_pagamento INT,

    CONSTRAINT fk_boleto_pagamento
    FOREIGN KEY (id_pagamento)
    REFERENCES Pagamento(id_pagamento)
);

