const executeQuery = require('../../pgsql.js');

exports.getUsuario = async (parametros) => {

    let query = `
        SELECT usuarios.*, 
               turmas.nome as turma_nome, 
               cursos.nome as curso_nome, 
               cursos.id as curso_id, 
               cursos.horas_complementares as horas_complementares
        FROM usuarios
        LEFT JOIN turmas ON turmas.id = usuarios.turma_id
        LEFT JOIN cursos ON cursos.id = turmas.curso_id
    `;

    const conditions = [];
    const values = [];

    if (parametros.tipo_user_filter !== undefined) {
        conditions.push(`usuarios.tipo = $${conditions.length + 1}`);
        values.push(parametros.tipo_user_filter);
    }

    if (parametros.tipo == 0) {
        conditions.push(`usuarios.id = $${conditions.length + 1}`);
        values.push(parametros.usuario_id);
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
        ORDER BY usuarios.id ASC
        LIMIT $${values.length + 1} OFFSET $${values.length + 2}
    `;

    values.push(parametros.limite, parametros.offset);

    const data = await executeQuery(query, values);

    return {
        count,
        data
    };
};

exports.getOneUsuario = async (id) => {

    const sql = `
        SELECT *
        FROM usuarios
        WHERE id = $1
        ORDER BY id ASC
    `;

    const registros = await executeQuery(sql, [id]);

    return registros || [];

};

exports.findByEmail = async (email) => {
    return await executeQuery(
        'SELECT * FROM usuarios WHERE email = $1',
        [email]
    );
};

exports.findByCpf = async (cpf) => {
    return await executeQuery(
        'SELECT * FROM usuarios WHERE cpf = $1',
        [cpf]
    );
};

exports.findByNome = async (nome) => {
    return await executeQuery(
        'SELECT * FROM usuarios WHERE nome = $1',
        [nome]
    );
};

exports.findByMatricula = async (matricula) => {
    return await executeQuery(
        'SELECT * FROM usuarios WHERE matricula = $1',
        [matricula]
    );
};

exports.findByRa = async (ra) => {
    return await executeQuery(
        'SELECT * FROM usuarios WHERE ra = $1',
        [ra]
    );
};

exports.postUsuario = async (usuario) => {

    const sql = `
        INSERT INTO usuarios
        (nome, email, senha, tipo, cpf, matricula, semestre, ra, last_login, is_active, created_at, updated_at, turma_id)
        VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        RETURNING *
    `;

    return await executeQuery(sql, [
        usuario.nome,
        usuario.email,
        usuario.senha,
        usuario.tipo,
        usuario.cpf,
        usuario.matricula,
        usuario.semestre,
        usuario.ra,
        usuario.last_login,
        usuario.is_active,
        usuario.created_at,
        usuario.updated_at,
        usuario.turma_id
    ]);
};

exports.createGoogleUser = async (usuario) => {

    const sql = `
        INSERT INTO usuarios
        (nome, email, senha, tipo, cpf, matricula, semestre, ra, last_login, is_active, created_at, updated_at, turma_id)
        VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        RETURNING *
    `;

    return await executeQuery(sql, [
        usuario.nome,
        usuario.email,
        usuario.senha,
        usuario.tipo,
        usuario.cpf,
        usuario.matricula,
        usuario.semestre,
        usuario.ra,
        usuario.last_login,
        usuario.is_active,
        usuario.created_at,
        usuario.updated_at,
        usuario.turma_id
    ]);
};

exports.updateLastLogin = async (id, last_login) => {

    return await executeQuery(
        'UPDATE usuarios SET last_login = $1 WHERE id = $2',
        [last_login, id]
    );

};

exports.findById = async (id) => {

    return await executeQuery(
        'SELECT * FROM usuarios WHERE id = $1',
        [id]
    );

};

exports.emailExiste = async (email, id) => {

    return await executeQuery(
        'SELECT * FROM usuarios WHERE email = $1 AND id != $2',
        [email, id]
    );

};

exports.nomeExiste = async (nome, id) => {

    return await executeQuery(
        'SELECT * FROM usuarios WHERE nome = $1 AND id != $2',
        [nome, id]
    );

};

exports.cpfExiste = async (cpf, id) => {

    return await executeQuery(
        'SELECT * FROM usuarios WHERE cpf = $1 AND id != $2',
        [cpf, id]
    );

};

exports.matriculaExiste = async (matricula, id) => {

    return await executeQuery(
        'SELECT * FROM usuarios WHERE matricula = $1 AND id != $2',
        [matricula, id]
    );

};

exports.raExiste = async (ra, id) => {

    return await executeQuery(
        'SELECT * FROM usuarios WHERE ra = $1 AND id != $2',
        [ra, id]
    );

};

exports.updateUsuario = async (usuario) => {

    return await executeQuery(
        `UPDATE usuarios 
        SET nome=$1,email=$2,tipo=$3,cpf=$4,matricula=$5,semestre=$6,ra=$7,
        is_active=$8,created_at=$9,updated_at=$10,turma_id=$11
        WHERE id=$12
        RETURNING *`,
        [
            usuario.nome,
            usuario.email,
            usuario.tipo,
            usuario.cpf,
            usuario.matricula,
            usuario.semestre,
            usuario.ra,
            usuario.is_active,
            usuario.created_at,
            usuario.updated_at,
            usuario.turma_id,
            usuario.id
        ]
    );

};

exports.deleteUsuario = async (id) => {

    return await executeQuery(
        'DELETE FROM usuarios WHERE id = $1',
        [id]
    );

};