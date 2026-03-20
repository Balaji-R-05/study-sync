import Resource from '../models/Resource.js';

// GET /api/resources?subject=&topic=&type=&search=
export const getResources = async (req, res, next) => {
  try {
    const { subject, topic, type, search } = req.query;
    const query = { userId: req.user._id };

    if (subject) query.subject = subject;
    if (topic) query.topic = topic;
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $in: [search.toLowerCase()] } }
      ];
    }

    const resources = await Resource.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: resources });
  } catch (error) { next(error); }
};

// POST /api/resources
export const createResource = async (req, res, next) => {
  try {
    const resourceData = { ...req.body, userId: req.user._id };

    // Handle file upload
    if (req.file) {
      resourceData.filePath = req.file.path;
      resourceData.fileName = req.file.originalname;
      resourceData.fileSize = req.file.size;
    }

    // Parse tags if sent as comma-separated string
    if (typeof resourceData.tags === 'string') {
      resourceData.tags = resourceData.tags.split(',').map(t => t.trim().toLowerCase());
    }

    const resource = await Resource.create(resourceData);
    res.status(201).json({ success: true, data: resource });
  } catch (error) { next(error); }
};

// PUT /api/resources/:id
export const updateResource = async (req, res, next) => {
  try {
    const resource = await Resource.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, data: resource });
  } catch (error) { next(error); }
};

// PATCH /api/resources/:id/favorite
export const toggleFavorite = async (req, res, next) => {
  try {
    const resource = await Resource.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    resource.isFavorite = !resource.isFavorite;
    await resource.save();
    res.json({ success: true, data: resource });
  } catch (error) { next(error); }
};

// DELETE /api/resources/:id
export const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, message: 'Resource deleted' });
  } catch (error) { next(error); }
};
