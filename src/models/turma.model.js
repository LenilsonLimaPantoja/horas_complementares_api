const turmaRepository = require('../repositories/turma.repository');

class Turmas {

    constructor(data) {
        this.id = data.id;
        this.nome = data.nome;
        this.ano_inicio = data.ano_inicio;
        this.ano_fim = data.ano_fim;
        this.periodo = data.periodo;
        this.created_at = data.created_at;
        this.updated_at = data.updated_at;
        this.curso_id = data.curso_id;
    }

    static async getTurmas(parametros) {
        return await turmaRepository.getTurmas(parametros);
    }

    static async readOneTurmas(id) {
        return await turmaRepository.readOneTurmas(id);
    }

    static async getTurmaByNome(nome) {
        return await turmaRepository.getTurmaByNome(nome);
    }

    static async createTurma(usuario) {
        return await turmaRepository.createTurma(usuario);
    }

    static async getTurmaByNomeUpdate(nome, id) {
        return await turmaRepository.getTurmaByNomeUpdate(nome, id);
    }

    static async updateTurma(usuario) {
        return await turmaRepository.updateTurma(usuario);
    }

    static async deleteTurma(id) {
        return await turmaRepository.deleteTurma(id);
    }
    
}

module.exports = Turmas;