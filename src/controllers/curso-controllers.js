const cursoService = require('../services/curso.service');

exports.getCursos = async (req, res) => {
    try {
        const pagina = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const result = await cursoService.getCursos(pagina, limit);

        if (result.registros.length === 0) {
            return res.status(404).send({
                status: 404,
                retorno: { mensagem: 'Nenhum curso encontrado.' },
                registros: [],
            });
        }

        res.status(200).send({
            status: 200,
            retorno: { mensagem: 'Cursos recuperados com sucesso.' },
            registros: result.registros,
            paginaAtual: pagina,
            totalRegistros: result.totalRegistros,
            totalPaginas: result.totalPaginas,
        });
    } catch (error) {
        console.error(error);
        res.status(500).send({
            status: 500,
            retorno: { mensagem: 'Erro ao recuperar cursos, tente novamente.', error: error.message },
            registros: [],
        });
    }
};

exports.readOneCurso = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await cursoService.getOneCurso(id);

        if (!result) {
            return res.status(404).send({
                status: 404,
                retorno: { mensagem: 'Curso não encontrado.' },
                registros: [],
            });
        }

        res.status(200).send({
            status: 200,
            retorno: { mensagem: 'Curso recuperado com sucesso.' },
            registros: result,
        });
    } catch (error) {
        console.error(error);
        res.status(500).send({
            status: 500,
            retorno: { mensagem: 'Erro ao recuperar curso, tente novamente.', error: error.message },
            registros: [],
        });
    }
};

exports.createCurso = async (req, res) => {
    try {
        
        const usuario = {
            nome: req.body.nome,
            horas_complementares: req.body.horas_complementares,
            ano_inicio: req.body.ano_inicio,
            tipo: req.usuario?.tipo
        };

        const result = await cursoService.createCurso(usuario);

        res.status(201).send({
            status: 201,
            retorno: { mensagem: 'Curso criado com sucesso.' },
            registros: result,
        });
    } catch (error) {
        console.error(error);
        res.status(error.status || 500).send({
            status: error.status || 500,
            retorno: { mensagem: error.message },
            registros: [],
        });
    }
};

exports.updateCurso = async (req, res) => {
    try {
        const usuario = {
            nome: req.body.nome,
            horas_complementares: req.body.horas_complementares,
            ano_inicio: req.body.ano_inicio,
            tipo: req.usuario?.tipo,
            curso_id: req.params.id
        };

        const result = await cursoService.updateCurso(usuario);

        res.status(200).send({
            status: 200,
            retorno: { mensagem: 'Curso atualizado com sucesso.' },
            registros: result,
        });
    } catch (error) {
        console.error(error);
        res.status(error.status || 500).send({
            status: error.status || 500,
            retorno: { mensagem: error.message },
            registros: [],
        });
    }
};

exports.deleteCurso = async (req, res) => {
    try {
        const usuario = {
            tipo: req.usuario?.tipo,
            curso_id: req.params.id
        };

        await cursoService.deleteCurso(usuario);

        res.status(200).send({
            status: 200,
            retorno: { mensagem: 'Curso removido com sucesso.' },
            registros: [],
        });
    } catch (error) {
        console.error(error);
        res.status(error.status || 500).send({
            status: error.status || 500,
            retorno: { mensagem: error.message },
            registros: [],
        });
    }
};