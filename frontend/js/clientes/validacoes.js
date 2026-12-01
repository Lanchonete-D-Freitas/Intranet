export function apenasDigitos(valor) {
    return String(valor ?? '').replace(/\D/g, '');
}

export function aplicarMascaraTelefone(valor) {
    const digitos = apenasDigitos(valor).slice(0, 11);

    if (digitos.length <= 2) {
        return digitos ? `(${digitos}` : '';
    }
    if (digitos.length <= 6) {
        return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    }
    if (digitos.length <= 10) {
        return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    }
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7, 11)}`;
}

export function aplicarMascaraDocumento(valor) {
    const digitos = apenasDigitos(valor).slice(0, 14);

    if (digitos.length <= 11) {
        return digitos
            .replace(/^(\d{3})(\d)/, '$1.$2')
            .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
            .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
    }

    return digitos
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

function todosDigitosIguais(digitos) {
    return /^(\d)\1+$/.test(digitos);
}

function validarCpf(digitos) {
    if (digitos.length !== 11 || todosDigitosIguais(digitos)) {
        return false;
    }

    const calc = (base) => {
        let soma = 0;
        for (let i = 0; i < base.length; i += 1) {
            soma += Number(base[i]) * (base.length + 1 - i);
        }
        const resto = (soma * 10) % 11;
        return resto === 10 ? 0 : resto;
    };

    const d1 = calc(digitos.slice(0, 9));
    const d2 = calc(digitos.slice(0, 10));
    return d1 === Number(digitos[9]) && d2 === Number(digitos[10]);
}

function validarCnpj(digitos) {
    if (digitos.length !== 14 || todosDigitosIguais(digitos)) {
        return false;
    }

    const calc = (base, pesos) => {
        const soma = base.split('').reduce((acc, dig, idx) => acc + Number(dig) * pesos[idx], 0);
        const resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    };

    const pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const d1 = calc(digitos.slice(0, 12), pesos1);
    const d2 = calc(digitos.slice(0, 13), pesos2);
    return d1 === Number(digitos[12]) && d2 === Number(digitos[13]);
}

export function validarDocumento(valor) {
    const digitos = apenasDigitos(valor);
    if (digitos.length === 11) {
        return validarCpf(digitos);
    }
    if (digitos.length === 14) {
        return validarCnpj(digitos);
    }
    return false;
}

export function normalizarDocumento(valor) {
    return apenasDigitos(valor);
}

export function validarTelefone(valor) {
    const digitos = apenasDigitos(valor);
    return digitos.length === 10 || digitos.length === 11;
}

export function formatarDocumento(valor) {
    return aplicarMascaraDocumento(valor);
}
