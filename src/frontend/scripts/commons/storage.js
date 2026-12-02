export function lerArmazenamento(chave, valorPadrao) {
    try {
        const valor = window.localStorage.getItem(chave);
        return valor === null ? valorPadrao : valor === 'true';
    } catch {
        return valorPadrao;
    }
}

export function lerArmazenamentoJson(chave, valorPadrao) {
    try {
        const valor = window.localStorage.getItem(chave);
        return valor === null ? valorPadrao : JSON.parse(valor);
    } catch {
        return valorPadrao;
    }
}

export function salvarArmazenamento(chave, valor) {
    try {
        window.localStorage.setItem(chave, String(valor));
    } catch {
        return;
    }
}

export function removerArmazenamento(chave) {
    try {
        window.localStorage.removeItem(chave);
    } catch {
        return;
    }
}
