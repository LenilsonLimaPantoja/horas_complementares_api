const executeQuery = require('../../pgsql.js');

exports.createCertificado = async (certificado) => {
    const sql = `
        INSERT INTO certificados (descricao, s3_url, status, usuario_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
    `;
    return await executeQuery(sql, [
        certificado.descricao,
        certificado.s3_url,
        certificado.status,
        certificado.usuario_id,
        certificado.created_at,
        certificado.updated_at
    ]) || [];
};

exports.updateCertificado = async (certificado) => {
    const sql = `
        UPDATE certificados
        SET s3_url = $1, descricao = $2, updated_at = $3
        WHERE id = $4 AND usuario_id = $5
        RETURNING *
    `;
    const registros = await executeQuery(sql, [
        certificado.s3_url,
        certificado.descricao,
        certificado.updated_at,
        certificado.id,
        certificado.usuario_id
    ]);
    return registros[0] || null;
};

exports.getCertificados = async (usuario_id, tipo, limit, offset) => {
    let sql = `
        SELECT certificados.*, usuarios.nome as usuarios_nome
        FROM certificados
        LEFT JOIN usuarios ON usuarios.id = certificados.usuario_id
        WHERE certificados.usuario_id = $1
        ORDER BY certificados.id ASC
        LIMIT $2 OFFSET $3
    `;
    const registros = await executeQuery(sql, [usuario_id, limit, offset]) || [];
    const countSql = `
        SELECT COUNT(*) as total
        FROM certificados
        WHERE usuario_id = $1
    `;
    const count = await executeQuery(countSql, [usuario_id]) || [];
    return { registros, count };
};

exports.getOneCertificado = async (id, usuario_id) => {
    const sql = `SELECT * FROM certificados WHERE id = $1 AND usuario_id = $2 ORDER BY id ASC`;
    return await executeQuery(sql, [id, usuario_id]) || [];
};

exports.deleteCertificado = async (id, usuario_id) => {
    const sql = `DELETE FROM certificados WHERE id = $1 AND usuario_id = $2 RETURNING *`;
    return await executeQuery(sql, [id, usuario_id]) || [];
};

exports.getS3Url = async (id, usuario_id) => {
    const sql = `SELECT s3_url FROM certificados WHERE id = $1 AND usuario_id = $2`;
    const registros = await executeQuery(sql, [id, usuario_id]);
    return registros[0]?.s3_url || null;
};