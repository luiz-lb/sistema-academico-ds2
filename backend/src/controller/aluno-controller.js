/*
 * CONTROLLER DO ALUNO (BACKEND)
 *
 * Recebe a requisição que o Router encaminhou, chama o Model
 * e devolve a resposta em JSON.
 *
 * De onde vêm os dados:
 * - req.params.id: o id que vem na URL (ex.: /api/alunos/5 -> "5");
 * - req.body: o JSON enviado no corpo (POST e PUT).
 */
import AlunoModel from "../model/aluno-model.js";

const AlunoController = {

    // GET /api/alunos
    listar(req, res) {
        const alunos = AlunoModel.listar();

        return res.status(200).json({
            total: alunos.length,
            dados: alunos
        });
    },

    // GET /api/alunos/:id
    buscarPorId(req, res) {
        // Pega o id da URL
        const id = req.params.id;

        const resultado = AlunoModel.buscarPorId(id);

        // Não achou: 404
        if (!resultado.sucesso) {
            return res.status(resultado.status).json({
                sucesso: false,
                mensagem: resultado.mensagem
            });
        }

        return res.status(200).json({
            sucesso: true,
            dados: resultado.aluno
        });
    },

    // POST /api/alunos
    cadastrar(req, res) {
        // O JSON do corpo já chega pronto em req.body
        const dados = req.body;
        const resultado = AlunoModel.cadastrar(dados);

        // Erro de validação: usa o status que o Model definiu (400 ou 409)
        if (!resultado.sucesso) {
            return res.status(resultado.status).json({
                sucesso: false,
                mensagem: resultado.mensagem
            });
        }

        // 201 = Created (aluno criado)
        return res.status(201).json({
            sucesso: true,
            mensagem: "Aluno cadastrado com sucesso.",
            dados: resultado.aluno
        });
    },

    // PUT /api/alunos/:id
    atualizar(req, res) {
        // O id vem da URL e os dados novos vêm do corpo JSON
        const id = req.params.id;
        const dados = req.body;

        const resultado = AlunoModel.atualizar(id, dados);

        // 404 (não achou), 400 (dados inválidos) ou 409 (RA de outro aluno)
        if (!resultado.sucesso) {
            return res.status(resultado.status).json({
                sucesso: false,
                mensagem: resultado.mensagem
            });
        }

        return res.status(200).json({
            sucesso: true,
            mensagem: "Aluno atualizado com sucesso.",
            dados: resultado.aluno
        });
    },

    // DELETE /api/alunos/:id
    remover(req, res) {
        const id = req.params.id;

        const resultado = AlunoModel.remover(id);

        if (!resultado.sucesso) {
            return res.status(resultado.status).json({
                sucesso: false,
                mensagem: resultado.mensagem
            });
        }

        // Devolve também o aluno que foi excluído
        return res.status(200).json({
            sucesso: true,
            mensagem: "Aluno excluído com sucesso.",
            dados: resultado.aluno
        });
    }
};

export default AlunoController;
