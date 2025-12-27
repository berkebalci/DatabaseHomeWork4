const express = require('express');
const studentRoutes = express.Router();
const dbo = require('../db/connection');

// CREATE Route
studentRoutes.route('/students').post(async function (req, res) {
    const dbConnect = dbo.getDb();
    
    // Body kontrolü: Eğer Thunder Client'tan veri gelmezse hata verir
    if (!req.body || !req.body.id) {
        return res.status(400).send('Hata: ID veya öğrenci bilgileri eksik!');
    }

    const newStudentDocument = {
        _id: req.body.id,
        first_name: req.body.firstname,
        last_name: req.body.lastname,
        age: req.body.age
    };

    try {
        // Callback yerine async/await kullanarak ekleme yapıyoruz
        const result = await dbConnect.collection('students').insertOne(newStudentDocument);
        console.log('Yeni öğrenci eklendi: ' + result.insertedId);
        res.status(200).send('Öğrenci başarıyla eklendi');
    } catch (err) {
        console.error(err);
        // Eğer aynı ID ile kayıt varsa 400 hatası döner
        res.status(400).send('Öğrenci eklenirken hata oluştu (ID çakışması olabilir)!');
    }
});

// GET Route (Listeleme)
studentRoutes.route('/students').get(async function (req, res) {
    const dbConnect = dbo.getDb();
    try {
        const result = await dbConnect.collection('students').find({}).limit(50).toArray();
        res.json(result);
    } catch (err) {
        res.status(400).send('Öğrenciler getirilirken hata oluştu!');
    }
});

// --- TASK 1: Add multiple elements at once ---

studentRoutes.route('/students/bulk').post(async function (req, res) {
    const dbConnect = dbo.getDb();
    
   
    if (!Array.isArray(req.body)) {
        return res.status(400).send('Error: You must send a list (array) of students!');
    }


    const studentsToInsert = req.body.map(student => ({
        _id: student.id,
        first_name: student.firstname,
        last_name: student.lastname,
        age: student.age
    }));

    try {
  
        const result = await dbConnect.collection('students').insertMany(studentsToInsert);
        console.log(result.insertedCount + ' students added.');
        res.status(200).send(result.insertedCount + ' students successfully added.');
    } catch (err) {
        console.error(err);
        res.status(400).send('Error performing bulk insert!');
    }
});

// --- TASK 2: Filter students by last name ---

studentRoutes.route('/students/lastname/:lastname').get(async function (req, res) {
    const dbConnect = dbo.getDb();
    const targetLastName = req.params.lastname; // Get lastname from URL parameter

    try {

        const result = await dbConnect.collection('students')
            .find({ last_name: targetLastName })
            .toArray();
            
        res.json(result);
    } catch (err) {
        res.status(400).send('Error searching by last name!');
    }
});

// --- TASK 3: Return students younger than a certain age ---

studentRoutes.route('/students/younger/:age').get(async function (req, res) {
    const dbConnect = dbo.getDb();
    const maxAge = parseInt(req.params.age); // Convert URL parameter to an integer

    try {

        const result = await dbConnect.collection('students')
            .find({ age: { $lt: maxAge } })
            .toArray();
            
        res.json(result);
    } catch (err) {
        res.status(400).send('Error filtering by age!');
    }
});

module.exports = studentRoutes;