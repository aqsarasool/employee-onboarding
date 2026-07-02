const documentService = require('../services/documentService');

class DocumentController {
  async upload(req, res) {
    try {
      const document = await documentService.uploadDocument(req.user.id, req.file);
      res.status(201).json({ message: 'Document uploaded successfully.', document });
    } catch (error) {
      res.status(500).json({ message: 'Failed to upload document.', error: error.message });
    }
  }

  async list(req, res) {
    try {
      const documents = await documentService.listDocuments(req.user.id);
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch documents.', error: error.message });
    }
  }
}

module.exports = new DocumentController();
