const Test = require('../models/Test');
const User = require('../models/User');

// Créer un nouveau test
exports.createTest = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('User from middleware:', req.user);

    const { boatName, boatType, testItems, notes } = req.body;

    if (!boatName || !boatType || !testItems || !Array.isArray(testItems)) {
      return res.status(400).json({
        success: false,
        message: 'Données manquantes pour créer le test (boatName, boatType, testItems requis)'
      });
    }

    const employeeId = req.user._id || req.user.id;
    const employeeName = req.user.nom || req.user.name || req.user.prenom || 'Utilisateur';

    console.log('Creating test for user:', { employeeId, employeeName });

    const totalItems = testItems.length;
    const checkedItems = testItems.filter(item => item.checked === true).length;
    const criticalIssues = testItems.filter(item => item.critical === true && item.checked !== true).length;

    const newTest = new Test({
      boatName: boatName.trim(),
      boatType: boatType.trim(),
      employeeId,
      employeeName,
      testItems: testItems.map(item => ({
        point: item.point,
        pinName: item.pinName || 'Non spécifié',
        min: Number(item.min) || 0,
        max: Number(item.max) || 0,
        current: Number(item.current) || 0,
        critical: Boolean(item.critical),
        checked: Boolean(item.checked),
        comment: item.comment || ''
      })),
      totalItems,
      checkedItems,
      criticalIssues,
      notes: notes || `Test effectué le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`,
      status: checkedItems === totalItems ? 'completed' : (criticalIssues > 0 ? 'failed' : 'pending')
    });

    // Sauvegarder le test
    const savedTest = await newTest.save();

    console.log('Test created successfully:', savedTest.testId);

    // Réponse de succès compatible avec ChecklistPopup.jsx
    res.status(201).json({
      success: true,
      message: `Test validé et ajouté à l'historique avec l'ID: ${savedTest.testId}`,
      data: {
        testId: savedTest.testId,
        id: savedTest._id,
        boatName: savedTest.boatName,
        boatType: savedTest.boatType,
        status: savedTest.status,
        completionDate: savedTest.completionDate,
        totalItems: savedTest.totalItems,
        checkedItems: savedTest.checkedItems,
        criticalIssues: savedTest.criticalIssues
      }
    });

  } catch (error) {
    console.error('Erreur lors de la création du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur lors de la création du test',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Obtenir tous les tests 
exports.getAllTests = async (req, res) => {
  try {
    const { page = 1, limit = 50, search = '', sortBy = 'completionDate', order = 'desc' } = req.query;

    let searchQuery = {};

    if (req.user.role !== 'admin') {
      searchQuery.employeeId = req.user._id || req.user.id;
    }

    if (search) {
      const textSearch = {
        $or: [
          { boatName: { $regex: search, $options: 'i' } },
          { boatType: { $regex: search, $options: 'i' } },
          { employeeName: { $regex: search, $options: 'i' } },
          { testId: { $regex: search, $options: 'i' } }
        ]
      };
      
      if (Object.keys(searchQuery).length > 0) {
        searchQuery = { $and: [searchQuery, textSearch] };
      } else {
        searchQuery = textSearch;
      }
    }

    // Options de tri
    const sortOptions = {};
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const tests = await Test.find(searchQuery)
      .populate('employeeId', 'nom prenom email')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Test.countDocuments(searchQuery);

    res.json({
      success: true,
      tests: tests, 
      data: tests,
      count: tests.length,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des tests:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};

// Obtenir un test par ID
exports.getTestById = async (req, res) => {
  try {
    let query = { _id: req.params.id };

    if (req.user.role !== 'admin') {
      query.employeeId = req.user._id || req.user.id;
    }
    
    const test = await Test.findOne(query).populate('employeeId', 'nom prenom email');
    
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test non trouvé ou accès non autorisé'
      });
    }

    res.json({
      success: true,
      test: test,
      data: test
    });

  } catch (error) {
    console.error('Erreur lors de la récupération du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};

// Supprimer un test (admin seulement)
exports.deleteTest = async (req, res) => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id);
    
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Test supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};

// Obtenir les statistiques des tests
exports.getTestStats = async (req, res) => {
  try {
    const totalTests = await Test.countDocuments();
    const completedTests = await Test.countDocuments({ status: 'completed' });
    const pendingTests = await Test.countDocuments({ status: 'pending' });
    const failedTests = await Test.countDocuments({ status: 'failed' });

    // Tests par mois (derniers 6 mois)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const testsByMonth = await Test.aggregate([
      {
        $match: {
          completionDate: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$completionDate' },
            month: { $month: '$completionDate' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalTests,
        completedTests,
        pendingTests,
        failedTests,
        testsByMonth
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};