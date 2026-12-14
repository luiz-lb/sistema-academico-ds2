/*
 * CONTROLLER DO ALUNO
 *
 * Coordena o Model (validação inicial), o Service (API) e a View (tela).
 *
 * Na versão 1.4 o mesmo formulário serve para cadastrar e para editar:
 * - idEmEdicao = null   -> modo cadastro (POST)
 * - idEmEdicao = número -> modo edição (PUT no aluno com esse id)
 *
 * As funções são async porque o Service espera a resposta do servidor.
 */
const AlunoController = {

    // Guarda o id do aluno que está sendo editado (null = cadastro)
    idEmEdicao: null,

    // Prepara a página e já busca os alunos que estão no servidor
    async iniciar() {
        AlunoView.iniciar();

        // Liga cada evento da tela à função do Controller que trata ele
        AlunoView.configurarFormulario(AlunoController.salvar);
        AlunoView.configurarBotaoCancelar(AlunoController.cancelarEdicao);
        AlunoView.configurarAcoesTabela(AlunoController.iniciarEdicao, AlunoController.excluir);

        AlunoView.exibirMensagem("Carregando alunos...", "informacao");

        try {
            await AlunoController.atualizarVisualizacao();
            AlunoView.exibirMensagem("Dados carregados com sucesso.", "sucesso");
        } catch (erro) {
            // Ex: backend desligado
            AlunoView.exibirMensagem(erro.message, "erro");
        }
    },

    // Cadastra ou atualiza, dependendo do idEmEdicao
    async salvar(evento) {
        // Sem isso o navegador recarrega a página ao enviar o formulário
        evento.preventDefault();

        const dadosInformados = AlunoView.lerDados();

        // Primeiro valida aqui no frontend, se tiver erro nem chama a API
        const validacao = AlunoModel.validar(dadosInformados);

        if (!validacao.sucesso) {
            AlunoView.exibirMensagem(validacao.mensagem, "erro");
            return;
        }

        AlunoView.alterarEstadoFormulario(true);

        try {
            let resultado;

            if (AlunoController.idEmEdicao === null) {
                // Nenhum aluno em edição: cadastro novo (POST)
                AlunoView.exibirMensagem("Cadastrando aluno...", "informacao");
                resultado = await AlunoService.cadastrar(validacao.dados);
            } else {
                // Tem um aluno em edição: atualiza ele (PUT)
                AlunoView.exibirMensagem("Atualizando aluno...", "informacao");
                resultado = await AlunoService.atualizar(AlunoController.idEmEdicao, validacao.dados);
            }

            // Busca a lista de novo no servidor para a tabela ficar igual ao backend
            await AlunoController.atualizarVisualizacao();

            // Volta para o modo cadastro
            AlunoController.idEmEdicao = null;
            AlunoView.limparFormulario();
            AlunoView.alterarModoEdicao(false);

            // Mostra a mensagem que veio da API
            AlunoView.exibirMensagem(resultado.mensagem, "sucesso");
        } catch (erro) {
            // Erros que vieram da API (ex: RA duplicado) ou falha de conexão
            AlunoView.exibirMensagem(erro.message, "erro");
        } finally {
            // finally roda sempre, dando certo ou errado: libera os botões
            AlunoView.alterarEstadoFormulario(false);
        }
    },

    // Clicou em Editar: busca o aluno na API e coloca no formulário
    async iniciarEdicao(id) {
        AlunoView.exibirMensagem("Carregando dados do aluno...", "informacao");

        try {
            // GET /api/alunos/:id (pega os dados mais atuais do servidor)
            const aluno = await AlunoService.buscarPorId(id);

            AlunoController.idEmEdicao = id;

            AlunoView.preencherFormulario(aluno);
            AlunoView.alterarModoEdicao(true);
            AlunoView.irParaFormulario();

            AlunoView.exibirMensagem("Altere os dados e clique em Atualizar aluno.", "informacao");
        } catch (erro) {
            AlunoView.exibirMensagem(erro.message, "erro");
        }
    },

    // Clicou em Cancelar edição: volta para o modo cadastro
    cancelarEdicao(evento) {
        // O ?. deixa chamar essa função mesmo sem receber um evento
        evento?.preventDefault();

        AlunoController.idEmEdicao = null;

        AlunoView.limparFormulario();
        AlunoView.alterarModoEdicao(false);

        AlunoView.exibirMensagem("Edição cancelada.", "informacao");
    },

    // Clicou em Excluir: confirma e manda o DELETE
    async excluir(id) {
        const confirmou = AlunoView.confirmarExclusao();

        // Clicou em Cancelar na janela de confirmação
        if (!confirmou) {
            return;
        }

        AlunoView.exibirMensagem("Excluindo aluno...", "informacao");

        try {
            // DELETE /api/alunos/:id
            const resultado = await AlunoService.remover(id);

            // Se o aluno excluído estava sendo editado, sai do modo edição
            if (AlunoController.idEmEdicao === id) {
                AlunoController.idEmEdicao = null;
                AlunoView.limparFormulario();
                AlunoView.alterarModoEdicao(false);
            }

            await AlunoController.atualizarVisualizacao();

            AlunoView.exibirMensagem(resultado.mensagem, "sucesso");
        } catch (erro) {
            AlunoView.exibirMensagem(erro.message, "erro");
        }
    },

    // Busca os alunos na API e atualiza a tabela e o JSON
    async atualizarVisualizacao() {
        const alunos = await AlunoService.listar();

        AlunoView.exibirLista(alunos);
        AlunoView.exibirJson(alunos);
    }
};

// Inicia o sistema
AlunoController.iniciar();
