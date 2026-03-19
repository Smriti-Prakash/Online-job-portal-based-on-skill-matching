const recruiterService = require("../services/recruiterService");

async function createJob(req, res, next) {
  try {
    const result = await recruiterService.postJob(req.body);
    return res.status(201).json(result);
  } catch (error) {
    if (
      error.message.includes("required") ||
      error.message.includes("not found")
    ) {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

async function getApplicants(req, res, next) {
  try {
    const rows = await recruiterService.getJobApplicants(req.params.id);
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createJob,
  getApplicants
};
