const usuarioService = require('../services/usuario.service.js');

exports.getUsuario = async (req, res) => {
    try {

        const usuario = {
            tipo: req.usuario?.tipo,
            usuario_id: req.usuario?.usuario_id,
            tipo_user_filter: req.query.tipo_user_filter
        };

        const pagina = parseInt(req.query.page) || 1;
        const limite = parseInt(req.query.limit) || 10;
        const offset = (pagina - 1) * limite;

        const parametros = {
            ...usuario,
            pagina,
            limite,
            offset
        };

        const resultado = await usuarioService.getUsuario(parametros);

        res.status(200).send({
            retorno: {
                status: 200,
                mensagem: 'Sucesso ao consultar dados',
            },
            registros: resultado.registros,
            totalRegistros: resultado.totalRegistros,
            totalPaginas: resultado.totalPaginas
        });

    } catch (error) {

        console.error("Erro ao consultar dados:", error);

        res.status(500).send({
            retorno: {
                status: 500,
                mensagem: 'Erro ao consultar dados, tente novamente',
            },
            registros: [],
            totalRegistros: 0,
            totalPaginas: 0
        });

    }
};

exports.getOneUsuario = async (req, res) => {
    try {

        const id = req.usuario.tipo == 1
            ? req.params.id
            : req.usuario.usuario_id;

        const registros = await usuarioService.getOneUsuario(id);

        if (!registros || registros.length < 1) {
            return res.status(404).send({
                retorno: {
                    status: 404,
                    mensagem: `Usuário com id ${id} não foi localizado`,
                },
                registros: [],
            });
        }

        const registrosSemSenha = registros.map(({ senha, ...resto }) => resto);

        res.status(200).send({
            retorno: {
                status: 200,
                mensagem: 'Sucesso ao consultar dados',
            },
            registros: registrosSemSenha,
        });

    } catch (error) {

        console.error("Erro ao consultar dados:", error);

        res.status(500).send({
            retorno: {
                status: 500,
                mensagem: 'Erro ao consultar dados, tente novamente',
            },
            registros: [],
        });

    }
};

exports.postUsuario = async (req, res) => {
    try {

        const usuario = {
            nome: req.body.nome,
            senha: req.body.senha,
            email: req.body.email,
            cpf: req.body.cpf,
            matricula: req.body.matricula,
            semestre: req.body.semestre,
            ra: req.body.ra,
            turma_id: req.body.turma_id,
            tipo: req.usuario?.tipo == 1 ? req.body.tipo : 0
        };

        const resultado = await usuarioService.postUsuario(usuario);

        if (resultado.erro) {
            return res.status(409).send({
                retorno: {
                    status: 409,
                    mensagem: resultado.mensagem,
                },
                registros: [],
            });
        }

        res.status(200).send({
            retorno: {
                status: 200,
                mensagem: 'Usuário cadastrado com sucesso',
            },
            registros: resultado,
        });

    } catch (error) {

        console.error("Erro ao inserir dados:", error);

        res.status(500).send({
            retorno: {
                status: 500,
                mensagem: 'Erro ao cadastrar usuário, tente novamente',
            },
            registros: [],
        });

    }
};

exports.postUsuarioLoginAluno = async (req, res) => {
    try {

        const { token } = req.body;

        const resultado = await usuarioService.postUsuarioLoginAluno(token);

        if (resultado.status !== 200) {
            return res.status(resultado.status).send(resultado);
        }

        res.cookie('token', resultado.tokenJWT, {
            httpOnly: true,
            secure: true,
            maxAge: 48 * 60 * 60 * 1000,
            sameSite: 'none',
            path: '/'
        });

        return res.status(200).send({
            status: 200,
            retorno: {
                mensagem: 'Usuário autenticado com sucesso',
            }
        });

    } catch (error) {

        console.log(error);

        return res.status(500).send({
            status: 500,
            retorno: {
                mensagem: 'Erro ao autenticar usuário, tente novamente',
                error: error.message
            }
        });

    }
};

exports.postUsuarioLoginAdm = async (req, res) => {
    try {

        const usuario = {
            email: req.body.email,
            senha: req.body.senha
        };

        const resultado = await usuarioService.postUsuarioLoginAdm(usuario);

        if (resultado.status !== 200) {
            return res.status(resultado.status).send(resultado);
        }

        res.cookie('token', resultado.token, {
            httpOnly: true,
            secure: true,
            maxAge: 48 * 60 * 60 * 1000,
            sameSite: 'none',
            path: '/'
        });

        return res.status(200).send({
            status: 200,
            retorno: {
                mensagem: 'Usuário autenticado com sucesso',
            }
        });

    } catch (error) {

        console.log(error);

        res.status(500).send({
            status: 500,
            retorno: {
                mensagem: 'Erro ao autenticar usuário, tente novamente',
                error: error
            }
        });

    }
};

exports.putUsuario = async (req, res) => {
    try {

        const usuario = {
            ...req.body,
            usuarioLogado: req.usuario,
            idParam: req.params?.id
        };

        const result = await usuarioService.putUsuario(usuario);

        return res.status(result.retorno.status).send(result);

    } catch (error) {

        console.error(error);

        res.status(500).send({
            retorno: {
                status: 500,
                mensagem: 'Erro ao atualizar dados, tente novamente'
            },
            registros: []
        });

    }
};

exports.deleteUsuario = async (req, res) => {
    try {

        const usuario = {
            usuarioLogado: req.usuario,
            idParam: req.params?.id
        };

        const result = await usuarioService.deleteUsuario(usuario);

        return res.status(result.status).send(result);

    } catch (error) {

        res.status(500).send({
            status: 500,
            retorno: {
                mensagem: `Erro ao remover usuário, tente novamente`,
                error: error
            }
        });

    }
};

exports.getUseAuth = async (req, res) => {
    try {

        const usuario = {
            usuario_id: req.usuario.usuario_id
        };

        const result = await usuarioService.getUseAuth(usuario);

        return res.status(result.retorno.status).send(result);

    } catch (error) {

        console.error("Erro ao consultar dados:", error);

        res.status(500).send({
            retorno: {
                status: 500,
                mensagem: 'Erro ao consultar dados, tente novamente'
            },
            registros: []
        });

    }
};

exports.getLogout = async (req, res) => {
    try {

        const result = await usuarioService.getLogout();

        res.clearCookie('token', {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            path: '/'
        });

        return res.status(result.retorno.status).send(result);

    } catch (error) {

        console.error("Erro ao logout:", error);

        res.status(500).send({
            retorno: {
                status: 500,
                mensagem: 'Erro ao logout, tente novamente'
            },
            registros: []
        });

    }
};