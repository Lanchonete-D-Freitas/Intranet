import { mostrarToast } from '../../commons/ui.js';

export function iniciarOperacao() {
    /* Regras operacionais: numeração e alçada de desconto. */
    const prefixoPedido = document.getElementById('prefixo-pedido');
    const sequenciaPedido = document.getElementById('sequencia-pedido');
    const previaCodigo = document.getElementById('previa-codigo');

    function atualizarPreviaCodigo() {
        if (!prefixoPedido || !sequenciaPedido || !previaCodigo) {
            return;
        }

        const prefixo = prefixoPedido.value.trim();
        const sequencia = Number(sequenciaPedido.value) || 0;
        previaCodigo.textContent = `${prefixo}${String(sequencia).padStart(6, '0')}`;
    }

    if (prefixoPedido) {
        prefixoPedido.addEventListener('input', atualizarPreviaCodigo);
    }
    if (sequenciaPedido) {
        sequenciaPedido.addEventListener('input', atualizarPreviaCodigo);
    }
    atualizarPreviaCodigo();

    const descontoLimite = document.getElementById('desconto-limite');
    const descontoValor = document.getElementById('desconto-valor');

    function atualizarDesconto() {
        if (!descontoLimite || !descontoValor) {
            return;
        }
        descontoValor.textContent = `${descontoLimite.value}%`;
    }

    if (descontoLimite) {
        descontoLimite.addEventListener('input', atualizarDesconto);
    }
    atualizarDesconto();

    /* Empresa e documentos: logotipo e formato de impressão. */
    const logoInput = document.getElementById('logo-input');
    const logoPreview = document.getElementById('logo-preview');
    const logoPlaceholder = document.getElementById('logo-placeholder');

    if (logoInput && logoPreview && logoPlaceholder) {
        logoInput.addEventListener('change', (evento) => {
            const arquivo = evento.target.files[0];
            if (!arquivo) {
                return;
            }

            if (!arquivo.type.startsWith('image/') || arquivo.size > 2 * 1024 * 1024) {
                mostrarToast('Escolha uma imagem de até 2 MB.', 'erro');
                evento.target.value = '';
                return;
            }

            const leitor = new FileReader();
            leitor.onload = () => {
                logoPreview.src = String(leitor.result);
                logoPreview.hidden = false;
                logoPlaceholder.hidden = true;
                mostrarToast('Logotipo atualizado na prévia.', 'sucesso');
            };
            leitor.onerror = () => mostrarToast('Não foi possível ler a imagem.', 'erro');
            leitor.readAsDataURL(arquivo);
        });
    }

    document.querySelectorAll('input[name="impressao"]').forEach((radio) => {
        radio.addEventListener('change', () => {
            if (radio.checked) {
                mostrarToast(radio.value === 'a4' ? 'Formato A4 selecionado.' : 'Bobina térmica selecionada.');
            }
        });
    });

    return { atualizarPreviaCodigo, atualizarDesconto };
}
