const executeQuery = require('../../pgsql.js');

exports.getTurmas = async (parametros) => {

    let query = `
        SELECT turmas.*, 
               cursos.nome as curso_nome
        FROM turmas
        LEFT JOIN cursos ON turmas.curso_id = cursos.id
    `;

    const conditions = [];
    const values = [];

    if (parametros.curso_id) {
        conditions.push(`cursos.id = $${values.length + 1}`);
        values.push(parametros.curso_id);
    }

    if (conditions.length > 0) {
        query += ` WHERE ` + conditions.join(' AND ');
    }

    const countQuery = `
        SELECT COUNT(*) as total
        FROM (${query}) as subquery
    `;

    const count = await executeQuery(countQuery, values);

    query += `
        ORDER BY turmas.created_at ASC
        LIMIT $${values.length + 1} OFFSET $${values.length + 2}
    `;

    values.push(parametros.limite, parametros.offset);

    const data = await executeQuery(query, values);

    return {
        count,
        data
    };

};

exports.readOneTurmas = async (id) => {

    const sql = `
        SELECT 
            turmas.*, 
            cursos.nome as curso_nome
        FROM turmas
        LEFT JOIN cursos 
            ON turmas.curso_id = cursos.id
        WHERE turmas.id = $1
        ORDER BY turmas.created_at ASC
    `;

    const registros = await executeQuery(sql, [id]);

    return registros || [];

};

exports.getTurmaByNome = async (nome) => {

    const sql = `
        SELECT *
        FROM turmas
        WHERE nome = $1
        ORDER BY id ASC
    `;

    const registros = await executeQuery(sql, [nome]);

    return registros || [];

};

exports.createTurma = async (usuario) => {

    const sql = `
        INSERT INTO turmas 
        (nome, ano_inicio, ano_fim, periodo, curso_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
    `;

    const registros = await executeQuery(sql, [
        usuario.nome,
        usuario.ano_inicio,
        usuario.ano_fim,
        usuario.periodo,
        usuario.curso_id,
        usuario.created_at,
        usuario.created_at
    ]);

    return registros || [];

};

exports.getTurmaByNomeUpdate = async (nome, id) => {

    const sql = `
        SELECT *
        FROM turmas
        WHERE nome = $1
        AND id != $2
        ORDER BY id ASC
    `;

    const registros = await executeQuery(sql, [nome, id]);

    return registros || [];

};


exports.updateTurma = async (usuario) => {

    const sql = `
        UPDATE turmas
        SET
            nome = $1,
            ano_inicio = $2,
            ano_fim = $3,
            periodo = $4,
            curso_id = $5,
            updated_at = $6
        WHERE id = $7
        RETURNING *
    `;

    const registros = await executeQuery(sql, [
        usuario.nome,
        usuario.ano_inicio,
        usuario.ano_fim,
        usuario.periodo,
        usuario.curso_id,
        usuario.created_at,
        usuario.turma_id
    ]);

    return registros[0] || null;

};

exports.deleteTurma = async (id) => {
    const sql = `DELETE FROM turmas WHERE id = $1`;
    const registros = await executeQuery(sql, [id]);
    return registros || [];
};