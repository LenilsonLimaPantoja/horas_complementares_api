const fs = require("fs");
const certificadoService = require('../services/certificado.service');

exports.postPdf = async (req, res) => {
    try {
        if (!req.file) return res.status(400).send({ retorno: { status: 400, mensagem: "Nenhum arquivo enviado" }, registros: [] });

        const usuario = {
            id: req.usuario.usuario_id,
            descricao: req.body.descricao
        };

        const result = await certificadoService.postPdf(usuario, req.file);

        res.status(200).send({
            retorno: { status: 200, mensagem: "Arquivo enviado e URL salva com sucesso" },
            registros: result
        });

    } catch (err) {
        console.error(err);
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).send({ retorno: { status: 500, mensagem: "Erro ao enviar certificado" }, registros: [] });
    }
};

exports.updatePdf = async (req, res) => {
    try {
        if (!req.file) return res.status(400).send({ retorno: { status: 400, mensagem: "Nenhum arquivo enviado" }, registros: [] });

        const id = req.params.id;
        const usuario = { id: req.params.usuario_id, descricao: req.body.descricao };
        const registroAtualObj = await certificadoService.getOnePdf(id, usuario);

        const registroAtual = registroAtualObj.registros[0];

        if (!registroAtual) return res.status(404).send({ retorno: { status: 404, mensagem: "Registro não encontrado" }, registros: [] });

        const result = await certificadoService.updatePdf(usuario, req.file, id, registroAtual);

        res.status(200).send({ retorno: { status: 200, mensagem: "Arquivo atualizado com sucesso" }, registros: result });

    } catch (err) {
        console.error(err);
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).send({ retorno: { status: 500, mensagem: "Erro ao atualizar certificado" }, registros: [] });
    }
};

exports.getPdfs = async (req, res) => {
    try {
        const usuario = { tipo: req.usuario.tipo, id: req.params.usuario_id };
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const result = await certificadoService.getPdfs(usuario, page, limit);

        if (!result.registros.length) return res.status(404).send({ retorno: { status: 404, mensagem: "Nenhum certificado encontrado" }, registros: [], paginaAtual: page, totalRegistros: 0, totalPaginas: 0 });

        res.status(200).send({
            retorno: { status: 200, mensagem: "Certificados encontrados" },
            registros: result.registros,
            paginaAtual: page,
            totalRegistros: result.totalRegistros,
            totalPaginas: result.totalPaginas
        });

    } catch (err) {
        console.error(err);
        res.status(500).send({ retorno: { status: 500, mensagem: "Erro ao buscar certificados" }, registros: [], paginaAtual: 1, totalRegistros: 0, totalPaginas: 0 });
    }
};

exports.getOnePdf = async (req, res) => {
    try {
        const usuario = { tipo: req.usuario.tipo, id: req.params.usuario_id };
        const id = req.params.id;

        const result = await certificadoService.getOnePdf(id, usuario);

        if (!result.registros.length) return res.status(404).send({ retorno: { status: 404, mensagem: "Certificado não encontrado" }, registros: [], paginaAtual: 1, totalRegistros: 0, totalPaginas: 0 });

        res.status(200).send({
            retorno: { status: 200, mensagem: "Certificado encontrado" },
            registros: result.registros,
            paginaAtual: 1,
            totalRegistros: result.totalRegistros,
            totalPaginas: result.totalPaginas
        });

    } catch (err) {
        console.error(err);
        res.status(500).send({ retorno: { status: 500, mensagem: "Erro ao buscar certificado" }, registros: [], paginaAtual: 1, totalRegistros: 0, totalPaginas: 0 });
    }
};

exports.deletePdf = async (req, res) => {
    try {
        const usuario = { id: req.usuario.usuario_id };
        const id = req.params.id;

        const result = await certificadoService.deletePdf(id, usuario);

        if (result?.length === 0) {
            return res.status(404).send({ retorno: { status: 404, mensagem: "Arquivo não localizado, tente novamente." }, registros: [] });
        }

        res.status(200).send({ retorno: { status: 200, mensagem: "Arquivo e registro deletados com sucesso" }, registros: [] });

    } catch (err) {
        console.error(err);
        res.status(500).send({ retorno: { status: 500, mensagem: "Erro ao deletar certificado" }, registros: [] });
    }
};