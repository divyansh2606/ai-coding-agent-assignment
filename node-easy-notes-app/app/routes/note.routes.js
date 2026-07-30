module.exports = (app) => {
    const notes = require('../controllers/note.controller.js');

    app.post('/notes', notes.create);
    app.get('/notes', notes.findAll);
    app.get('/notes/categories', notes.getCategories);
    app.get('/notes/tags', notes.getTags);
    app.get('/notes/stats', notes.getStats);
    app.get('/notes/:noteId', notes.findOne);
    app.put('/notes/:noteId', notes.update);
    app.put('/notes/:noteId/pin', notes.togglePin);
    app.put('/notes/:noteId/archive', notes.toggleArchive);
    app.delete('/notes/:noteId', notes.delete);
};