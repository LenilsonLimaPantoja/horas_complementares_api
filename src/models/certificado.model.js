const certificadoRepository = require('../repositories/certificado.repository');

class Certificado {
    constructor(data) {
        this.id = data.id;
        this.descricao = data.descricao;
        this.s3_url = data.s3_url;
        this.status = data.status;
        this.usuario_id = data.usuario_id;
        this.created_at = data.created_at;
        this.updated_at = data.updated_at;
    }

    static async create(certificado) {
        return await certificadoRepository.createCertificado(certificado);
    }

    static async update(certificado) {
        return await certificadoRepository.updateCertificado(certificado);
    }

    static async getAll(usuario_id, tipo, limit, offset) {
        return await certificadoRepository.getCertificados(usuario_id, tipo, limit, offset);
    }

    static async getOne(id, usuario_id) {
        return await certificadoRepository.getOneCertificado(id, usuario_id);
    }

    static async delete(id, usuario_id) {
        return await certificadoRepository.deleteCertificado(id, usuario_id);
    }

    static async getS3Url(id, usuario_id) {
        return await certificadoRepository.getS3Url(id, usuario_id);
    }
}

module.exports = Certificado;