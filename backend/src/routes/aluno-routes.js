/*
 * ROTAS DE ALUNOS
 *
 * O express.Router() é um "mini módulo" de rotas.
 * No app.js o router foi registrado em "/api/alunos", então:
 * router.get("/")       -> GET    /api/alunos
 * router.get("/:id")    -> GET    /api/alunos/5
 * router.post("/")      -> POST   /api/alunos
 * router.put("/:id")    -> PUT    /api/alunos/5
 * router.delete("/:id") -> DELETE /api/alunos/5
 *
 * O ":id" é um parâmetro de rota: qualquer valor no lugar dele
 * chega no Controller em req.params.id.
 */
import express from "express";
import AlunoController from "../controller/aluno-controller.js";

const router = express.Router();

// Lista os alunos
router.get("/", AlunoController.listar);

// Consulta um aluno pelo ID
router.get("/:id", AlunoController.buscarPorId);

// Cadastra um aluno
router.post("/", AlunoController.cadastrar);

// Atualiza todos os campos editáveis do aluno
router.put("/:id", AlunoController.atualizar);

// Exclui um aluno
router.delete("/:id", AlunoController.remover);

export default router;
