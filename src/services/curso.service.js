const Curso = require('../models/curso.model');

const cursoService = {

    // Listar cursos com paginação
    getCursos: async (pagina = 1, registrosPorPagina = 10) => {
        const offset = (pagina - 1) * registrosPorPagina;

        const registros = await Curso.getAll(registrosPorPagina, offset);
        const totalRegistros = await Curso.count();
        const totalPaginas = Math.ceil(totalRegistros / registrosPorPagina);

        return {
            registros,
            paginaAtual: pagina,
            totalRegistros,
            totalPaginas
        };
    },

    // Buscar 1 curso
    getOneCurso: async (id) => {
        return await Curso.getOne(id);
    },

    // Criar curso
    createCurso: async (usuario) => {

        if (usuario.tipo != 1) {
            throw new Error(`Ação não permitida para usuário: ${usuario.id}`);
        }

        // Verifica se já existe curso com o mesmo nome
        const existente = await Curso.getByNome(usuario.nome);
        if (existente) {
            throw new Error(`Curso ${usuario.nome} já cadastrado`);
        }

        const result = await Curso.create(usuario);
        return result;
    },

    // Atualizar curso
    updateCurso: async (usuario) => {
        if (usuario.tipo != 1) {
            throw new Error(`Ação não permitida para usuário: ${usuario.id}`);
        }

        const existente = await Curso.getById(usuario.curso_id);
        if (!existente) {
            throw new Error(`Curso ${usuario.curso_id} não encontrado`);
        }

        const nomeDuplicado = await Curso.getByNomeExcetoId(usuario.nome, usuario.curso_id);
        if (nomeDuplicado) {
            throw new Error(`Nome do curso ${usuario.nome} já cadastrado`);
        }

        const result = await Curso.update(usuario);
        return result;
    },

    // Deletar curso
    deleteCurso: async (usuario) => {
        if (usuario.tipo != 1) {
            throw new Error(`Ação não permitida para usuário: ${usuario.curso_id}`);
        }

        const existente = await Curso.getById(usuario.curso_id);
        if (!existente) {
            throw new Error(`Curso ${usuario.curso_id} não encontrado`);
        }

        return await Curso.delete(usuario.curso_id);
    }

};

module.exports = cursoService;