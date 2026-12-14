/*
 * VIEW DO ALUNO
 *
 * Cuida da página HTML (DOM): lê e preenche o formulário, mostra mensagens,
 * monta a tabela e mostra o JSON. Não valida nada.
 *
 * Na versão 1.4:
 * - a tabela ganhou a coluna Ações com os botões Editar e Excluir;
 * - o formulário tem dois modos: cadastro e edição;
 * - apareceu o botão "Cancelar edição";
 * - antes de excluir a View pede confirmação.
 */
const AlunoView = {

    // Guarda os elementos do HTML para não ficar buscando toda hora
    elementos: {},

    // Indica se o formulário está no modo de edição
    modoEdicao: false,

    // Busca os elementos da página pelo id
    iniciar() {
        AlunoView.elementos.formulario = document.querySelector("#form-aluno");
        AlunoView.elementos.ra = document.querySelector("#ra");
        AlunoView.elementos.nome = document.querySelector("#nome");
        AlunoView.elementos.email = document.querySelector("#email");
        AlunoView.elementos.curso = document.querySelector("#curso");
        AlunoView.elementos.turma = document.querySelector("#turma");
        AlunoView.elementos.mensagem = document.querySelector("#mensagem");
        AlunoView.elementos.corpoTabela = document.querySelector("#corpo-tabela-alunos");
        AlunoView.elementos.totalAlunos = document.querySelector("#total-alunos");
        AlunoView.elementos.saidaJson = document.querySelector("#saida-json");
        AlunoView.elementos.botaoSalvar = document.querySelector("#botao-salvar");

        // Botão novo da versão 1.4
        AlunoView.elementos.botaoCancelar = document.querySelector("#botao-cancelar");
    },

    // Registra o evento submit do formulário (quem trata é o Controller)
    configurarFormulario(aoEnviar) {
        AlunoView.elementos.formulario.addEventListener("submit", aoEnviar);
    },

    // Registra o clique do botão "Cancelar edição"
    configurarBotaoCancelar(aoCancelar) {
        AlunoView.elementos.botaoCancelar.addEventListener("click", aoCancelar);
    },

    /*
     * Configura os botões Editar e Excluir da tabela.
     * Em vez de colocar um evento em cada botão, colocamos um só
     * no corpo da tabela e descobrimos qual botão foi clicado.
     * Assim funciona mesmo depois que a tabela é montada de novo.
     */
    configurarAcoesTabela(aoEditar, aoExcluir) {
        AlunoView.elementos.corpoTabela.addEventListener("click", evento => {
            // closest() procura o botão de ação que foi clicado
            const botao = evento.target.closest("button[data-acao]");

            // Clicou fora de um botão de ação: não faz nada
            if (!botao) {
                return;
            }

            // Lê os valores guardados nos atributos data-* do botão
            const acao = botao.dataset.acao;
            const id = Number(botao.dataset.id);

            if (acao === "editar") {
                aoEditar(id);
                return;
            }

            if (acao === "excluir") {
                aoExcluir(id);
            }
        });
    },

    lerDados() {
        return {
            ra: AlunoView.elementos.ra.value,
            nome: AlunoView.elementos.nome.value,
            email: AlunoView.elementos.email.value,
            curso: AlunoView.elementos.curso.value,
            turma: AlunoView.elementos.turma.value
        };
    },

    // Coloca no formulário os dados de um aluno que veio da API
    preencherFormulario(aluno) {
        AlunoView.elementos.ra.value = aluno.ra;
        AlunoView.elementos.nome.value = aluno.nome;
        AlunoView.elementos.email.value = aluno.email;
        AlunoView.elementos.curso.value = aluno.curso;
        AlunoView.elementos.turma.value = aluno.turma;
    },

    // tipo pode ser "sucesso", "erro" ou "informacao" (cada um tem uma cor no CSS)
    exibirMensagem(mensagem, tipo) {
        AlunoView.elementos.mensagem.textContent = mensagem;
        AlunoView.elementos.mensagem.className = `mensagem ${tipo}`;
    },

    // Cria uma célula (td) com um valor
    criarCelula(valor) {
        const celula = document.createElement("td");

        // textContent coloca só texto (não interpreta HTML digitado pelo usuário)
        celula.textContent = valor;

        return celula;
    },

    // Cria um botão de ação (Editar ou Excluir)
    criarBotao(texto, classe, acao, id) {
        const botao = document.createElement("button");

        // type="button" para o botão não tentar enviar formulário
        botao.type = "button";
        botao.textContent = texto;
        botao.className = classe;

        // Os atributos data-* guardam informações no próprio elemento HTML
        // (vira data-acao="editar" data-id="1" no HTML)
        botao.dataset.acao = acao;
        botao.dataset.id = id;

        return botao;
    },

    // Monta a tabela de novo com a lista recebida da API
    exibirLista(alunos) {
        const corpoTabela = AlunoView.elementos.corpoTabela;

        // Apaga as linhas antigas antes de montar de novo
        corpoTabela.textContent = "";

        AlunoView.elementos.totalAlunos.textContent = `Total: ${alunos.length}`;

        if (alunos.length === 0) {
            const linha = document.createElement("tr");
            const celula = document.createElement("td");

            // Agora a tabela tem 8 colunas (entrou a coluna Ações)
            celula.colSpan = 8;
            celula.textContent = "Nenhum aluno foi cadastrado.";

            linha.appendChild(celula);
            corpoTabela.appendChild(linha);
            return;
        }

        alunos.forEach(aluno => {
            const linha = document.createElement("tr");

            linha.appendChild(AlunoView.criarCelula(aluno.id));
            linha.appendChild(AlunoView.criarCelula(aluno.ra));
            linha.appendChild(AlunoView.criarCelula(aluno.nome));
            linha.appendChild(AlunoView.criarCelula(aluno.email));
            linha.appendChild(AlunoView.criarCelula(aluno.curso));
            linha.appendChild(AlunoView.criarCelula(aluno.turma));
            linha.appendChild(AlunoView.criarCelula(aluno.ativo ? "Ativo" : "Inativo"));

            // Última célula: os botões de ação
            const celulaAcoes = document.createElement("td");
            celulaAcoes.className = "acoes-tabela";

            const botaoEditar = AlunoView.criarBotao("Editar", "botao-editar", "editar", aluno.id);
            const botaoExcluir = AlunoView.criarBotao("Excluir", "botao-excluir", "excluir", aluno.id);

            celulaAcoes.appendChild(botaoEditar);
            celulaAcoes.appendChild(botaoExcluir);

            linha.appendChild(celulaAcoes);
            corpoTabela.appendChild(linha);
        });
    },

    // Mostra a lista em JSON dentro do <pre>
    exibirJson(alunos) {
        AlunoView.elementos.saidaJson.textContent = JSON.stringify(alunos, null, 2);
    },

    // Troca o formulário entre o modo de cadastro e o modo de edição
    alterarModoEdicao(editando) {
        AlunoView.modoEdicao = editando;

        // O botão Cancelar só aparece durante a edição
        AlunoView.elementos.botaoCancelar.hidden = !editando;

        AlunoView.elementos.botaoSalvar.textContent = editando ? "Atualizar aluno" : "Cadastrar aluno";
    },

    // Enquanto a requisição não volta, desabilita os botões
    // para o usuário não clicar várias vezes
    alterarEstadoFormulario(processando) {
        AlunoView.elementos.botaoSalvar.disabled = processando;
        AlunoView.elementos.botaoCancelar.disabled = processando;

        if (processando) {
            AlunoView.elementos.botaoSalvar.textContent = AlunoView.modoEdicao ? "Atualizando..." : "Salvando...";
            return;
        }

        AlunoView.elementos.botaoSalvar.textContent = AlunoView.modoEdicao ? "Atualizar aluno" : "Cadastrar aluno";
    },

    limparFormulario() {
        AlunoView.elementos.formulario.reset();
        AlunoView.elementos.ra.focus();
    },

    // Pergunta ao usuário antes de excluir (OK = true, Cancelar = false)
    confirmarExclusao() {
        return confirm("Deseja realmente excluir este aluno?");
    },

    // Rola a página até o formulário (útil quando a tabela é grande)
    irParaFormulario() {
        AlunoView.elementos.formulario.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        AlunoView.elementos.ra.focus();
    }
};
