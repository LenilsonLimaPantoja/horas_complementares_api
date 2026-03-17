const cursoRepository = require('../repositories/curso.repository');

class Curso {
    constructor(data) {
        this.id = data.id;
        this.nome = data.nome;
        this.horas_complementares = data.horas_complementares;
        this.ano_inicio = data.ano_inicio;
        this.created_at = data.created_at;
        this.updated_at = data.updated_at;
    }

    // Criação de curso
    static async create(data) {
        const result = await cursoRepository.createCurso(data);
        return result ? new Curso(result) : null;
    }

    // Atualização de curso
    static async update(data) {
        const result = await cursoRepository.updateCurso(data);
        return result ? new Curso(result) : null;
    }

    // Recuperar todos os cursos (paginação)
    static async getAll(limit, offset) {
        const registros = await cursoRepository.getCursos(limit, offset);
        return registros.map(r => new Curso(r));
    }

    // Recuperar apenas 1 curso
    static async getOne(id) {
        const result = await cursoRepository.getOneCurso(id);
        return result ? new Curso(result) : null;
    }

    // Deletar curso
    static async delete(id) {
        return await cursoRepository.deleteCurso(id);
    }

    // Contar total de registros
    static async count() {
        return await cursoRepository.countCursos();
    }

    // Buscar por nome
    static async getByNome(nome) {
        const result = await cursoRepository.getCursoByNome(nome);
        return result ? new Curso(result) : null;
    }

    // Buscar por id
    static async getById(id) {
        const result = await cursoRepository.getCursoById(id);
        return result ? new Curso(result) : null;
    }

    // Buscar por nome, exceto id
    static async getByNomeExcetoId(nome, id) {
        const result = await cursoRepository.getCursoByNomeExcetoId(nome, id);
        return result ? new Curso(result) : null;
    }
}

module.exports = Curso;