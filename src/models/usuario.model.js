const usuarioRepository = require('../repositories/usuario.repository');

class Usuarios {

    constructor(data) {
        this.id = data.id;
        this.nome = data.nome;
        this.email = data.email;
        this.senha = data.senha;
        this.tipo = data.tipo;
        this.cpf = data.cpf;
        this.matricula = data.matricula;
        this.semestre = data.semestre;
        this.ra = data.ra;
        this.last_login = data.last_login;
        this.is_active = data.is_active;
        this.created_at = data.created_at;
        this.updated_at = data.updated_at;
        this.turma_id = data.turma_id;
    }

    static async getUsuario(parametros) {
        return await usuarioRepository.getUsuario(parametros);
    }

    static async getOneUsuario(id) {
        return await usuarioRepository.getOneUsuario(id);
    }

    static async findByEmail(email) {
        return await usuarioRepository.findByEmail(email);
    }

    static async findByCpf(cpf) {
        return await usuarioRepository.findByCpf(cpf);
    }

    static async findByNome(nome) {
        return await usuarioRepository.findByNome(nome);
    }

    static async findByMatricula(matricula) {
        return await usuarioRepository.findByMatricula(matricula);
    }

    static async findByRa(ra) {
        return await usuarioRepository.findByRa(ra);
    }

    static async postUsuario(usuario) {
        return await usuarioRepository.postUsuario(usuario);
    }

    static async createGoogleUser(usuario) {
        return await usuarioRepository.createGoogleUser(usuario);
    }

    static async updateLastLogin(id, last_login) {
        return await usuarioRepository.updateLastLogin(id, last_login);
    }

    static async findById(id) {
        return await usuarioRepository.findById(id);
    }

    static async emailExiste(email, id) {
        const result = await usuarioRepository.emailExiste(email, id);
        return result.length > 0;
    }

    static async nomeExiste(nome, id) {
        const result = await usuarioRepository.nomeExiste(nome, id);
        return result.length > 0;
    }

    static async cpfExiste(cpf, id) {
        const result = await usuarioRepository.cpfExiste(cpf, id);
        return result.length > 0;
    }

    static async matriculaExiste(matricula, id) {
        const result = await usuarioRepository.matriculaExiste(matricula, id);
        return result.length > 0;
    }

    static async raExiste(ra, id) {
        const result = await usuarioRepository.raExiste(ra, id);
        return result.length > 0;
    }

    static async updateUsuario(usuario) {
        return await usuarioRepository.updateUsuario(usuario);
    }

    static async deleteUsuario(id) {
        return await usuarioRepository.deleteUsuario(id);
    }

}

module.exports = Usuarios;