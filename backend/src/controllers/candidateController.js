const candidateService = require("../services/candidateService");

async function getCandidate(req, res, next) {
  try {
    const candidate = await candidateService.getCandidateById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }
    return res.json(candidate);
  } catch (error) {
    return next(error);
  }
}

async function saveSkill(req, res, next) {
  try {
    const result = await candidateService.upsertCandidateSkill(req.body);
    return res.json(result);
  } catch (error) {
    if (error.message.includes("required")) {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

async function listJobs(req, res, next) {
  try {
    const jobs = await candidateService.getCandidateJobs(req.query);
    return res.json(jobs);
  } catch (error) {
    return next(error);
  }
}

async function apply(req, res, next) {
  try {
    const result = await candidateService.applyForJob(req.body);
    return res.status(201).json(result);
  } catch (error) {
    if (error.message.includes("required") || error.message.includes("already")) {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

module.exports = {
  getCandidate,
  saveSkill,
  listJobs,
  apply
};
