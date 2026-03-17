const { S3Client, PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const fs = require("fs");
const path = require("path");
const Certificado = require('../models/certificado.model');
const { log } = require("console");

const s3Client = new S3Client({
    region: "us-east-2",
    credentials: {
        accessKeyId: process.env.ACCESSKEYID,
        secretAccessKey: process.env.SECRETACCESSKEY
    }
});

const certificadoService = {

    postPdf: async (usuario, file) => {
        const filePath = file.path;
        const fileName = path.basename(filePath);
        const fileStream = fs.createReadStream(filePath);

        const params = {
            Bucket: "project-tsi",
            Key: `pdfs/${usuario.id}/${fileName}`,
            Body: fileStream,
            ContentType: "application/pdf"
        };

        await s3Client.send(new PutObjectCommand(params));

        const s3_url = `https://project-tsi.s3.us-east-2.amazonaws.com/${params.Key}`;
        const now = new Date();

        const registro = await Certificado.create({
            descricao: usuario.descricao,
            s3_url,
            status: 0,
            usuario_id: usuario.id,
            created_at: now,
            updated_at: now
        });

        fs.unlinkSync(filePath);

        return { url: s3_url, registro };
    },

    updatePdf: async (usuario, file, id, registroAtual) => {
        const filePath = file.path;
        const fileName = path.basename(filePath);
        const fileStream = fs.createReadStream(filePath);

        const params = {
            Bucket: "project-tsi",
            Key: `pdfs/${usuario.id}/${fileName}`,
            Body: fileStream,
            ContentType: "application/pdf"
        };

        await s3Client.send(new PutObjectCommand(params));

        // Deleta o antigo se a key mudou
        if (params.Key !== registroAtual.s3_url.split('.com/')[1]) {
            await s3Client.send(new DeleteObjectCommand({
                Bucket: "project-tsi",
                Key: registroAtual.s3_url.split('.com/')[1]
            }));
        }

        const newS3Url = `https://project-tsi.s3.us-east-2.amazonaws.com/${params.Key}`;
        const updated_at = new Date();

        await Certificado.update({
            id,
            usuario_id: usuario.id,
            descricao: usuario.descricao,
            s3_url: newS3Url,
            updated_at
        });

        fs.unlinkSync(filePath);

        return { url: newS3Url };
    },

    getPdfs: async (usuario, page = 1, limit = 10) => {
        const offset = (page - 1) * limit;
        const { registros, count } = await Certificado.getAll(usuario.id, usuario.tipo, limit, offset);

        const totalRegistros = count[0]?.total || 0;
        const totalPaginas = Math.ceil(totalRegistros / limit);

        return { registros, totalRegistros, totalPaginas };
    },

    getOnePdf: async (id, usuario) => {
        const registros = await Certificado.getOne(id, usuario.id);
        const totalRegistros = registros.length;
        const totalPaginas = 1;
        return { registros, totalRegistros, totalPaginas };
    },

    deletePdf: async (id, usuario) => {
        const s3Url = await Certificado.getS3Url(id, usuario.id);
        if (s3Url) {
            const key = s3Url.replace("https://project-tsi.s3.us-east-2.amazonaws.com/", "");
            await s3Client.send(new DeleteObjectCommand({ Bucket: "project-tsi", Key: key }));
        }
        return await Certificado.delete(id, usuario.id);
    }

};

module.exports = certificadoService;