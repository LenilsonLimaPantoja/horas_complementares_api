const express = require('express');
const routes = express.Router();
const upload = require('../middleware/multer.js');
const login = require("../middleware/login.js");

const certificadoController = require("../controllers/certificado.controllers.js");

routes.get('/:usuario_id', login.obrigatorioLogin, certificadoController.getPdfs);
routes.get('/:id/:usuario_id', login.obrigatorioLogin, certificadoController.getOnePdf);
routes.post('/', login.obrigatorioLogin, upload.single('file'), certificadoController.postPdf);
routes.put('/:id/:usuario_id', login.obrigatorioLogin, upload.single('file'), certificadoController.updatePdf);
routes.delete('/:id', login.obrigatorioLogin, certificadoController.deletePdf);

module.exports = routes;