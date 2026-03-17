const Usuarios = require('../models/usuario.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const usuarioService = {

    getUsuario: async (parametros) => {

        const registros = await Usuarios.getUsuario(parametros);

        let totalRegistros = 0;

        if (registros.count && registros.count.length > 0) {
            totalRegistros = registros.count[0].total;
        }

        const registrosSemSenha = registros.data?.map(({ senha, ...resto }) => resto);

        return {
            registros: registrosSemSenha,
            totalRegistros: totalRegistros,
            totalPaginas: Math.ceil(totalRegistros / parametros.limite)
        };

    },

    // CORRIGIDO: recebe id direto
    getOneUsuario: async (id) => {

        const registros = await Usuarios.getOneUsuario(id);

        return registros;

    },

    postUsuario: async (usuario) => {

        const created_at = new Date();

        usuario.created_at = created_at;
        usuario.updated_at = created_at;
        usuario.last_login = null;
        usuario.is_active = 1;

        const emailExiste = await Usuarios.findByEmail(usuario.email);
        if (emailExiste.length > 0) {
            return { erro: true, mensagem: `Email ${usuario.email} já cadastrado` };
        }

        const cpfExiste = await Usuarios.findByCpf(usuario.cpf);
        if (cpfExiste.length > 0) {
            return { erro: true, mensagem: `CPF ${usuario.cpf} já cadastrado` };
        }

        const nomeExiste = await Usuarios.findByNome(usuario.nome);
        if (nomeExiste.length > 0) {
            return { erro: true, mensagem: `Nome ${usuario.nome} já cadastrado` };
        }

        const matriculaExiste = await Usuarios.findByMatricula(usuario.matricula);
        if (matriculaExiste.length > 0) {
            return { erro: true, mensagem: `Matrícula ${usuario.matricula} já cadastrada` };
        }

        const raExiste = await Usuarios.findByRa(usuario.ra);
        if (raExiste.length > 0) {
            return { erro: true, mensagem: `RA ${usuario.ra} já cadastrado` };
        }

        usuario.senha = bcrypt.hashSync(usuario.senha, 10);

        return await Usuarios.postUsuario(usuario);

    },

    postUsuarioLoginAluno: async (token) => {

        if (!token) {
            return {
                status: 400,
                retorno: { mensagem: "Token não informado" }
            };
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const { email: googleEmail, name, picture } = ticket.getPayload();

        if (!googleEmail.endsWith('@estudante.ifms.edu.br')) {
            return {
                status: 403,
                retorno: {
                    mensagem: 'Apenas e-mails com o domínio @estudante.ifms.edu.br são permitidos.'
                }
            };
        }

        let usuario = await Usuarios.findByEmail(googleEmail);

        if (usuario[0]?.is_active === 0) {
            return {
                status: 403,
                retorno: {
                    mensagem: 'Seu usuário foi inativado, entre em contato com o administrador'
                }
            };
        }

        if (usuario.length < 1) {

            const newUser = {
                nome: name,
                email: googleEmail,
                senha: '',
                tipo: 0,
                cpf: uuidv4(),
                matricula: uuidv4(),
                semestre: 1,
                ra: uuidv4(),
                last_login: null,
                is_active: 1,
                created_at: new Date(),
                turma_id: null
            };

            await Usuarios.createGoogleUser(newUser);

            usuario = await Usuarios.findByEmail(googleEmail);
        }

        const last_login = new Date();

        await Usuarios.updateLastLogin(usuario[0].id, last_login);

        const tokenJWT = jwt.sign(
            {
                usuario_id: usuario[0].id,
                nome: usuario[0].nome,
                email: usuario[0].email,
                created_at: usuario[0].created_at,
                tipo: usuario[0].tipo
            },
            process.env.JWT_KEY,
            { expiresIn: '48h' }
        );

        const userWithoutPassword = {
            ...usuario[0],
            senha: undefined,
            token: tokenJWT
        };

        return {
            status: 200,
            usuario: userWithoutPassword,
            tokenJWT
        };

    },

    postUsuarioLoginAdm: async (usuario) => {

        if (!usuario.email || !usuario.senha) {
            return {
                status: 400,
                retorno: {
                    mensagem: 'Todos os campos devem ser preenchidos'
                }
            };
        }

        const result = await Usuarios.findByEmail(usuario.email);

        if (result.length < 1) {
            return {
                status: 404,
                retorno: {
                    mensagem: 'Falha na autenticação, os dados informados são invalidos'
                }
            };
        }

        if (result[0]?.is_active === 0) {
            return {
                status: 403,
                retorno: {
                    mensagem: 'Seu usuário foi inativado, entre em contato com o administrador'
                }
            };
        }

        const senhaValida = bcrypt.compareSync(usuario.senha, result[0].senha);

        if (!senhaValida) {
            return {
                status: 401,
                retorno: {
                    mensagem: 'Falha na autenticação, os dados informados são invalidos'
                }
            };
        }

        const token = jwt.sign(
            {
                usuario_id: result[0].id,
                nome: result[0].nome,
                email: result[0].email,
                created_at: result[0].created_at,
                tipo: result[0].tipo
            },
            process.env.JWT_KEY,
            { expiresIn: '48h' }
        );

        const last_login = new Date();

        await Usuarios.updateLastLogin(result[0].id, last_login);

        const userWithoutPassword = {
            ...result[0],
            senha: undefined,
            token
        };

        return {
            status: 200,
            usuario: userWithoutPassword,
            token
        };

    },

    putUsuario: async (usuario) => {

        const updated_at = new Date();

        const dados = {
            nome: usuario.nome,
            email: usuario.email,
            cpf: usuario.cpf,
            matricula: usuario.matricula || null,
            semestre: usuario.semestre,
            ra: usuario.ra || null,
            created_at: updated_at,
            updated_at: updated_at,
            id: usuario.usuarioLogado.tipo == 1 ? usuario.idParam : usuario.usuarioLogado.usuario_id,
            is_active: usuario.is_active,
            tipo: usuario.usuarioLogado.tipo == 1 ? usuario.tipo : 0,
            turma_id: usuario.turma_id || null
        };

        const usuarioExiste = await Usuarios.findById(dados.id);

        if (usuarioExiste.length < 1) {
            return {
                retorno: {
                    status: 409,
                    mensagem: `Usuário com id ${dados.id} não foi localizado`
                },
                registros: []
            };
        }

        if (await Usuarios.emailExiste(dados.email, dados.id)) {
            return {
                retorno: {
                    status: 409,
                    mensagem: `Email ${dados.email} já existe para outro usuário`
                },
                registros: []
            };
        }

        if (await Usuarios.nomeExiste(dados.nome, dados.id)) {
            return {
                retorno: {
                    status: 409,
                    mensagem: `Nome ${dados.nome} já existe para outro usuário`
                },
                registros: []
            };
        }

        if (await Usuarios.cpfExiste(dados.cpf, dados.id)) {
            return {
                retorno: {
                    status: 409,
                    mensagem: `CPF ${dados.cpf} já existe para outro usuário`
                },
                registros: []
            };
        }

        if (dados.matricula && await Usuarios.matriculaExiste(dados.matricula, dados.id)) {
            return {
                retorno: {
                    status: 409,
                    mensagem: `Matrícula ${dados.matricula} já existe para outro usuário`
                },
                registros: []
            };
        }

        if (dados.ra && await Usuarios.raExiste(dados.ra, dados.id)) {
            return {
                retorno: {
                    status: 409,
                    mensagem: `RA ${dados.ra} já existe para outro usuário`
                },
                registros: []
            };
        }

        const result = await Usuarios.updateUsuario(dados);

        return {
            retorno: {
                status: 200,
                mensagem: `Usuário ${dados.nome} atualizado com sucesso`
            },
            registros: result
        };

    },

    getUseAuth: async (usuario) => {

        if (!usuario?.usuario_id) {
            return {
                retorno: {
                    status: 404,
                    mensagem: `Usuário não foi localizado`
                },
                registros: []
            };
        }

        let registros = await Usuarios.findById(usuario.usuario_id);

        if (registros.length < 1) {
            return {
                retorno: {
                    status: 404,
                    mensagem: `Usuário não foi localizado`
                },
                registros: []
            };
        }

        registros = registros.map(({ senha, ...resto }) => resto);

        return {
            retorno: {
                status: 200,
                mensagem: 'Sucesso ao consultar dados'
            },
            registros: registros
        };

    },

    deleteUsuario: async (usuario) => {

        const id = usuario.usuarioLogado.tipo == 1
            ? usuario.idParam
            : usuario.usuarioLogado.usuario_id;

        const usuarioExiste = await Usuarios.findById(id);

        if (usuarioExiste.length < 1) {
            return {
                status: 404,
                retorno: {
                    mensagem: `Usuário com id ${id} não foi localizado, tente novamente`
                }
            };
        }

        await Usuarios.deleteUsuario(id);

        return {
            status: 200,
            retorno: {
                mensagem: `Usuário com id ${id} foi removido com sucesso`
            }
        };

    },

    getLogout: async () => {

        return {
            retorno: {
                status: 200,
                mensagem: 'Logout realizado com sucesso'
            },
            registros: []
        };

    }

}

module.exports = usuarioService;