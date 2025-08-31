const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const testController = require('../controllers/testController');
const { auth, isAdmin } = require('../middleware/auth');
const Test = require('../models/Test');

// Route pour créer un test (employés et admins)
router.post('/', auth, testController.createTest);

// Route pour récupérer les tests selon le rôle
router.get('/', auth, async (req, res) => {
  try {
    let tests;

    if (req.user.role === 'admin') {
      // Admin : voir tous les tests
      tests = await Test.find()
        .populate('employeeId', 'name email')
        .sort({ completionDate: -1 })
        .limit(100);
    } else {
      // Employé : voir seulement ses propres tests
      tests = await Test.find({ employeeId: req.user.id })
        .sort({ completionDate: -1 })
        .limit(50);
    }

    res.json({
      success: true,
      tests: tests,
      data: tests,
      count: tests.length
    });
  } catch (error) {
    console.error('Erreur récupération tests:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des tests'
    });
  }
});

// Route pour récupérer les tests d'un employé spécifique
router.get('/my-tests', auth, async (req, res) => {
  try {
    const tests = await Test.find({ employeeId: req.user.id })
      .sort({ completionDate: -1 });

    res.json({
      success: true,
      tests: tests,
      data: tests
    });
  } catch (error) {
    console.error('Erreur récupération tests employé:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des tests'
    });
  }
});

// Routes admin uniquement
router.get('/all', auth, isAdmin, testController.getAllTests);
router.get('/stats', auth, isAdmin, testController.getTestStats);
router.get('/:id', auth, testController.getTestById);
router.delete('/:id', auth, isAdmin, testController.deleteTest);

// Route pour générer PDF
router.get('/:id/pdf', auth, async (req, res) => {
  try {
    let query = { _id: req.params.id };
    if (req.user.role !== 'admin') {
      query.employeeId = req.user.id;
    }

    const test = await Test.findOne(query);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test non trouvé' });
    }

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Test_${test._id}.pdf"`);

    doc.pipe(res);

    // Contenu du PDF
    doc.fontSize(18).text('Résumé du Test', { underline: true });
    doc.moveDown();
    doc.fontSize(14).text(`ID du test: ${test._id}`);
    doc.text(`Nom du bateau: ${test.boatName || 'N/A'}`);
    doc.text(`Type du bateau: ${test.boatType || 'N/A'}`);
    doc.text(`Employé: ${test.employeeName || 'N/A'}`);
    doc.text(`Date de complétion: ${test.completionDate?.toLocaleString() || 'N/A'}`);
    doc.moveDown();
    doc.text('Détails du test :');
    doc.text(JSON.stringify(test.testItems, null, 2));

    doc.end();

  } catch (error) {
    console.error('Erreur génération PDF:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la génération du PDF' });
  }
});

module.exports = router;
