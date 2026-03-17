const Turmas = require('../models/turma.model');

const turmaService = {

    getTurmas: async (parametros) => {

        const registros = await Turmas.getTurmas(parametros);

        let totalRegistros = 0;

        if (registros.count && registros.count.length > 0) {
            totalRegistros = registros.count[0].total;
        }

        return {
            registros: registros.data,
            totalRegistros: totalRegistros,
            totalPaginas: Math.ceil(totalRegistros / parametros.limite)
        };

    },
    readOneTurmas: async (id) => {

        const registros = await Turmas.readOneTurmas(id);

        return registros || [];

    },
    createTurma: async (usuario) => {

        const turmaExistente = await Turmas.getTurmaByNome(usuario.nome);

        if (turmaExistente.length > 0) {
            return { existe: true };
        }

        const registro = await Turmas.createTurma(usuario);

        return {
            existe: false,
            registro: registro[0]
        };

    },
    updateTurma: async (usuario) => {

        const turmaExistente = await Turmas.getTurmaByNomeUpdate(
            usuario.nome,
            usuario.turma_id
        );

        if (turmaExistente.length > 0) {
            return { existe: true };
        }

        const registro = await Turmas.updateTurma(usuario);

        return {
            existe: false,
            registro: registro
        };

    },
    deleteTurma: async ({ usuarioLogado, idParam }) => {

        if (usuarioLogado.tipo !== 1) {
            return {
                status: 401,
                retorno: { mensagem: 'Ação não permitida para usuário: ' + usuarioLogado.usuario_id }
            };
        }

        const turma = await Turmas.readOneTurmas(idParam);

        if (!turma || turma.length < 1) {
            return {
                status: 404,
                retorno: { mensagem: `Turma ${idParam} não encontrada` },
                registros: []
            };
        }

        await Turmas.deleteTurma(idParam);

        return {
            status: 200,
            retorno: { mensagem: `Turma ${idParam} removida com sucesso` },
            registros: []
        };
    }
};

module.exports = turmaService;