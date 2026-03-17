const turmaService = require('../services/turma.service');

exports.getTurmas = async (req, res) => {
    try {

        const { curso_id } = req.query;


        const pagina = parseInt(req.query.page) || 1;
        const limite = parseInt(req.query.limit) || 10;
        const offset = (pagina - 1) * limite;

        const parametros = {
            curso_id,
            limite,
            offset
        };

        const result = await turmaService.getTurmas(parametros);

        if (result.registros.length < 1) {
            return res.status(404).send({
                retorno: {
                    status: 404,
                    mensagem: 'Nenhuma turma encontrada'
                },
                registros: [],
                paginaAtual: pagina,
                totalRegistros: 0,
                totalPaginas: 0
            });
        }

        res.status(200).send({
            retorno: {
                status: 200,
                mensagem: 'Turmas recuperadas com sucesso'
            },
            registros: result.registros,
            paginaAtual: pagina,
            totalRegistros: result.totalRegistros,
            totalPaginas: result.totalPaginas
        });

    } catch (error) {

        res.status(500).send({
            retorno: {
                status: 500,
                mensagem: 'Erro ao recuperar turmas',
                error: error.message
            }
        });

    }
};

exports.readOneTurmas = async (req, res) => {
    try {

        const { id } = req.params;

        const result = await turmaService.readOneTurmas(id);

        if (result.length < 1) {
            return res.status(404).send({
                status: 404,
                retorno: {
                    mensagem: 'Nenhuma turma encontrada.'
                },
                registros: []
            });
        }

        res.status(200).send({
            status: 200,
            retorno: {
                mensagem: 'Turma recuperada com sucesso.'
            },
            registros: result
        });

    } catch (error) {

        console.error('Erro ao recuperar turma:', error);

        res.status(500).send({
            status: 500,
            retorno: {
                mensagem: 'Erro ao recuperar turma, tente novamente.',
                error: error.message
            }
        });

    }
};

exports.createTurma = async (req, res) => {
    try {

        const created_at = new Date();

        const usuario = {
            nome: req.body.nome,
            ano_inicio: req.body.ano_inicio,
            ano_fim: req.body.ano_fim,
            periodo: req.body.periodo,
            curso_id: req.body.curso_id,
            id: req.usuario?.usuario_id,
            tipo: req.usuario?.tipo,
            created_at: created_at
        };

        if (usuario?.tipo != 1) {
            return res.status(401).send({
                status: 401,
                retorno: {
                    mensagem: 'Ação não permitida para usuário: ' + usuario?.id,
                }
            });
        }

        if (!usuario?.nome || !usuario?.ano_inicio || !usuario?.curso_id) {
            return res.status(400).send({
                status: 400,
                retorno: {
                    mensagem: 'Dados obrigatórios não fornecidos. Verifique se os campos nome e ano_inicio estão presentes.',
                }
            });
        }

        const result = await turmaService.createTurma(usuario);

        if (result.existe) {
            return res.status(409).send({
                retorno: {
                    status: 409,
                    mensagem: `Turma ${usuario?.nome} já cadastrada`,
                },
                registros: [],
            });
        }

        res.status(201).send({
            status: 201,
            retorno: {
                mensagem: 'Turma criada com sucesso',
                registros: result.registro
            }
        });

    } catch (error) {

        console.error('Erro ao criar turma:', error);

        res.status(500).send({
            status: 500,
            retorno: {
                mensagem: 'Erro ao criar turma, tente novamente.',
                error: error.message
            }
        });

    }
};

exports.updateTurma = async (req, res) => {
    try {

        const created_at = new Date();

        const usuario = {
            nome: req.body.nome,
            ano_inicio: req.body.ano_inicio,
            ano_fim: req.body.ano_fim,
            turma_id: req.params.id,
            periodo: req.body.periodo,
            curso_id: req.body.curso_id,
            id: req.usuario?.usuario_id,
            tipo: req.usuario?.tipo,
            created_at: created_at
        };

        if (usuario?.tipo != 1) {
            return res.status(401).send({
                status: 401,
                retorno: {
                    mensagem: 'Ação não permitida para usuário: ' + usuario?.id
                }
            });
        }

        if (!usuario?.nome || !usuario?.ano_inicio || !usuario?.curso_id) {
            return res.status(400).send({
                status: 400,
                retorno: {
                    mensagem: 'Dados obrigatórios não fornecidos.'
                }
            });
        }

        const result = await turmaService.updateTurma(usuario);

        if (result.existe) {
            return res.status(409).send({
                retorno: {
                    status: 409,
                    mensagem: `Turma ${usuario?.nome} ${usuario?.turma_id} já cadastrada`
                },
                registros: []
            });
        }

        res.status(201).send({
            status: 201,
            retorno: {
                mensagem: 'Turma alterada com sucesso',
                registros: result.registro
            }
        });

    } catch (error) {

        console.error('Erro ao alterar turma:', error);

        res.status(500).send({
            status: 500,
            retorno: {
                mensagem: 'Erro ao alterar turma, tente novamente.',
                error: error.message
            }
        });

    }
};

exports.deleteTurma = async (req, res, next) => {
    try {
        const result = await turmaService.deleteTurma({
            usuarioLogado: req.usuario,
            idParam: req.params.id
        });

        res.status(result.status).send(result);
    } catch (error) {
        console.error('Erro no controller deleteTurma:', error);
        res.status(500).send({
            status: 500,
            retorno: {
                mensagem: 'Erro interno ao remover turma.',
                error: error.message
            }
        });
    }
};