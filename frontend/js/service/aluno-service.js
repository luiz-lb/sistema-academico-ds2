/*
 * SERVICE DO ALUNO
 *
 * Concentra a comunicação do frontend com a API de alunos usando fetch().
 * Na versão 1.4 ganhou as chamadas que faltavam do CRUD:
 * buscarPorId (GET /:id), atualizar (PUT /:id) e remover (DELETE /:id).
 *
 * fetch() é assíncrono: a resposta demora um pouco para chegar,
 * por isso as funções são async e usam await para esperar.
 */
const AlunoService = {

    // Endereço base da API de alunos (backend rodando com npm run dev)
    URL_API: "http://localhost:3000/api/alunos",

    // Converte a resposta da API em objeto e verifica se deu erro
    async processarResposta(resposta) {
        let resultado;

        try {
            resultado = await resposta.json();
        } catch (erro) {
            throw new Error("O servidor retornou uma resposta inválida.");
        }

        // resposta.ok é false para status como 400, 404, 409 e 500.
        // Nesses casos usa a mensagem que a API mandou.
        if (!resposta.ok) {
            throw new Error(resultado.mensagem || "Não foi possível concluir a operação.");
        }

        return resultado;
    },

    /*
     * Faz a requisição para a API.
     * caminho é o que vai depois da URL base:
     * ""   -> /api/alunos
     * "/1" -> /api/alunos/1
     */
    async requisitar(caminho = "", opcoes = {}) {
        let resposta;

        try {
            resposta = await fetch(`${AlunoService.URL_API}${caminho}`, opcoes);
        } catch (erro) {
            // fetch só cai aqui quando nem conseguiu falar com o servidor
            // (backend desligado, endereço errado, bloqueio de CORS...)
            throw new Error("Não foi possível conectar ao servidor.");
        }

        return AlunoService.processarResposta(resposta);
    },

    // GET /api/alunos
    async listar() {
        const resultado = await AlunoService.requisitar("", {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        // A API devolve { total, dados }, aqui só interessa o array
        return resultado.dados;
    },

    // GET /api/alunos/:id
    async buscarPorId(id) {
        // encodeURIComponent() prepara o valor para ir na URL com segurança
        const idSeguro = encodeURIComponent(id);

        const resultado = await AlunoService.requisitar(`/${idSeguro}`, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        return resultado.dados;
    },

    // POST /api/alunos
    async cadastrar(aluno) {
        return AlunoService.requisitar("", {
            method: "POST",
            headers: {
                "Accept": "application/json",
                // avisa o servidor que o corpo está em JSON
                "Content-Type": "application/json"
            },
            // o corpo da requisição precisa ir como texto JSON
            body: JSON.stringify(aluno)
        });
    },

    // PUT /api/alunos/:id
    async atualizar(id, aluno) {
        const idSeguro = encodeURIComponent(id);

        return AlunoService.requisitar(`/${idSeguro}`, {
            method: "PUT",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            // Os dados novos vão no corpo, o id vai na URL
            body: JSON.stringify(aluno)
        });
    },

    // DELETE /api/alunos/:id
    async remover(id) {
        const idSeguro = encodeURIComponent(id);

        return AlunoService.requisitar(`/${idSeguro}`, {
            method: "DELETE",
            headers: {
                "Accept": "application/json"
            }
        });
    }
};
