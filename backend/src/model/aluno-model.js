/*
 * MODEL DO ALUNO (BACKEND)
 *
 * Aqui ficam os dados e as regras dos alunos.
 * Na versão 1.3 o Model ganhou o CRUD completo:
 * - cadastrar (Create);
 * - listar e buscarPorId (Read);
 * - atualizar (Update);
 * - remover (Delete).
 *
 * O Model também devolve o status HTTP de cada situação,
 * para o Controller usar na resposta.
 */

/*
 * Lista dos alunos em memória (dentro do servidor).
 * Quando o servidor for desligado os alunos somem.
 * Mais para frente isso vai virar uma tabela no MySQL.
 */
const alunos = [];

const AlunoModel = {

    // Tira os espaços do começo e do fim e trata null/undefined
    normalizarTexto(valor) {
        if (valor === null || valor === undefined) {
            return "";
        }

        return String(valor).trim();
    },

    // Validação simples: o e-mail precisa ter "@" e "."
    validarEmail(email) {
        return email.includes("@") && email.includes(".");
    },

    /*
     * Converte o ID para número.
     * O id da URL chega como texto ("5"), por isso o Number().
     * Devolve null se não for um número inteiro positivo (ex.: "abc", "0", "-3").
     */
    converterId(id) {
        const idNumerico = Number(id);

        if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
            return null;
        }

        return idNumerico;
    },

    /*
     * Procura a posição (índice) do aluno no array pelo ID.
     * O findIndex() devolve -1 quando não encontra.
     */
    localizarIndicePorId(id) {
        const idNumerico = AlunoModel.converterId(id);

        if (idNumerico === null) {
            return -1;
        }

        return alunos.findIndex(aluno => aluno.id === idNumerico);
    },

    /*
     * Procura um aluno pelo RA.
     * O idIgnorado é usado na atualização: assim o RA do próprio
     * aluno que está sendo editado não conta como duplicado.
     */
    localizarPorRa(ra, idIgnorado = null) {
        return alunos.find(aluno => aluno.ra === ra && aluno.id !== idIgnorado);
    },

    // Maior id da lista + 1 (o banco de dados vai fazer isso sozinho no futuro)
    gerarProximoId() {
        if (alunos.length === 0) {
            return 1;
        }

        const ids = alunos.map(aluno => aluno.id);
        const maiorId = Math.max(...ids);

        return maiorId + 1;
    },

    /*
     * Normaliza e valida os dados recebidos.
     * Antes essas validações ficavam dentro do cadastrar().
     * Agora ficam num lugar só, porque o atualizar() usa as mesmas regras.
     * - 400 Bad Request: campo vazio ou e-mail inválido
     * - 409 Conflict: RA já cadastrado
     */
    validarDados(dados, idIgnorado = null) {
        // O ?. evita erro se "dados" vier undefined
        const alunoValidado = {
            ra: AlunoModel.normalizarTexto(dados?.ra),
            nome: AlunoModel.normalizarTexto(dados?.nome),
            email: AlunoModel.normalizarTexto(dados?.email).toLowerCase(),
            curso: AlunoModel.normalizarTexto(dados?.curso),
            turma: AlunoModel.normalizarTexto(dados?.turma)
        };

        if (
            alunoValidado.ra === "" ||
            alunoValidado.nome === "" ||
            alunoValidado.email === "" ||
            alunoValidado.curso === "" ||
            alunoValidado.turma === ""
        ) {
            return {
                sucesso: false,
                status: 400,
                mensagem: "Todos os campos são obrigatórios."
            };
        }

        if (!AlunoModel.validarEmail(alunoValidado.email)) {
            return {
                sucesso: false,
                status: 400,
                mensagem: "Informe um e-mail válido."
            };
        }

        if (AlunoModel.localizarPorRa(alunoValidado.ra, idIgnorado)) {
            return {
                sucesso: false,
                status: 409,
                mensagem: "Já existe um aluno com esse RA."
            };
        }

        // Deu tudo certo: devolve os dados já limpos
        return {
            sucesso: true,
            dados: alunoValidado
        };
    },

    // POST: cadastra um aluno novo (201 Created)
    cadastrar(dados) {
        const validacao = AlunoModel.validarDados(dados);

        // Se a validação falhou, devolve o erro do jeito que veio
        if (!validacao.sucesso) {
            return validacao;
        }

        const aluno = {
            id: AlunoModel.gerarProximoId(),
            // O "..." espalha ra, nome, email, curso e turma aqui dentro
            ...validacao.dados,
            ativo: true
        };

        alunos.push(aluno);

        return {
            sucesso: true,
            status: 201,
            // Devolve uma cópia, para ninguém mexer no objeto do array
            aluno: { ...aluno }
        };
    },

    // GET: lista todos os alunos (cópia de cada um)
    listar() {
        return alunos.map(aluno => ({ ...aluno }));
    },

    // GET /:id: busca um aluno pelo ID (200 ou 404)
    buscarPorId(id) {
        const indice = AlunoModel.localizarIndicePorId(id);

        // -1 = não achou
        if (indice === -1) {
            return {
                sucesso: false,
                status: 404,
                mensagem: "Aluno não encontrado."
            };
        }

        return {
            sucesso: true,
            status: 200,
            aluno: { ...alunos[indice] }
        };
    },

    // PUT /:id: atualiza os dados de um aluno (200, 400, 404 ou 409)
    atualizar(id, dados) {
        const indice = AlunoModel.localizarIndicePorId(id);

        if (indice === -1) {
            return {
                sucesso: false,
                status: 404,
                mensagem: "Aluno não encontrado."
            };
        }

        const alunoAtual = alunos[indice];

        // Passa o id do próprio aluno para ele ser ignorado na checagem do RA
        const validacao = AlunoModel.validarDados(dados, alunoAtual.id);

        if (!validacao.sucesso) {
            return validacao;
        }

        // Junta o aluno antigo com os dados novos.
        // O id e o "ativo" vêm do aluno antigo, então são preservados.
        alunos[indice] = {
            ...alunoAtual,
            ...validacao.dados
        };

        return {
            sucesso: true,
            status: 200,
            aluno: { ...alunos[indice] }
        };
    },

    // DELETE /:id: exclui um aluno (200 ou 404)
    remover(id) {
        const indice = AlunoModel.localizarIndicePorId(id);

        if (indice === -1) {
            return {
                sucesso: false,
                status: 404,
                mensagem: "Aluno não encontrado."
            };
        }

        /*
         * splice(posição, quantidade) tira elementos do array
         * e devolve um array com o que foi removido.
         */
        const removidos = alunos.splice(indice, 1);
        const alunoRemovido = removidos[0];

        return {
            sucesso: true,
            status: 200,
            aluno: { ...alunoRemovido }
        };
    }
};

// export default: permite importar no Controller com "import AlunoModel from ..."
export default AlunoModel;
