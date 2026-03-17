const executeQuery = require('../../pgsql.js');

exports.getCursos = async (limit, offset) => {
    const sql = `SELECT * FROM cursos ORDER BY id ASC LIMIT $1 OFFSET $2`;
    return await executeQuery(sql, [limit, offset]) || [];
};

exports.countCursos = async () => {
    const sql = `SELECT COUNT(*) as total FROM cursos`;
    const result = await executeQuery(sql);
    return parseInt(result[0]?.total || 0, 10);
};

exports.getOneCurso = async (id) => {
    const sql = `SELECT * FROM cursos WHERE id = $1`;
    const result = await executeQuery(sql, [id]);
    return result[0] || null;
};

exports.getCursoByNome = async (nome) => {
    const sql = `SELECT * FROM cursos WHERE nome = $1`;
    const result = await executeQuery(sql, [nome]);
    return result[0] || null;
};

exports.getCursoById = async (id) => {
    const sql = `SELECT * FROM cursos WHERE id = $1`;
    const result = await executeQuery(sql, [id]);
    return result[0] || null;
};

exports.getCursoByNomeExcetoId = async (nome, id) => {
    const sql = `SELECT * FROM cursos WHERE nome = $1 AND id != $2`;
    const result = await executeQuery(sql, [nome, id]);
    return result[0] || null;
};

exports.createCurso = async (usuario) => {
    const sql = `INSERT INTO cursos (nome, horas_complementares, ano_inicio, created_at)
                 VALUES ($1, $2, $3, $4) RETURNING *`;
    const result = await executeQuery(sql, [
        usuario.nome,
        usuario.horas_complementares,
        usuario.ano_inicio,
        new Date()
    ]);
    return result[0] || null;
};

exports.updateCurso = async (usuario) => {
    const sql = `UPDATE cursos SET nome = $1, horas_complementares = $2, ano_inicio = $3, updated_at = $4
                 WHERE id = $5 RETURNING *`;
    const result = await executeQuery(sql, [
        usuario.nome,
        usuario.horas_complementares,
        usuario.ano_inicio,
        new Date(),
        usuario.curso_id
    ]);
    return result[0] || null;
};

exports.deleteCurso = async (id) => {
    const sql = `DELETE FROM cursos WHERE id = $1`;
    return await executeQuery(sql, [id]) || [];
};