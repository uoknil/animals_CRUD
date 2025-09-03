const { Router } = require('express');
const controller = require('../controllers/controller');

const router = Router();

router.get('/resources', controller.getAll);
router.get('/resources/:id', controller.get);
router.post('/resources', controller.create);
router.put('/resources/:id', controller.update);     
router.delete('/resources/:id', controller.delete);

module.exports = router;
