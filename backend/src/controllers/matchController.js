const matchService = require("../services/matchService");

async function getMatchScores(req, res, next) {
  try {
    const rows = await matchService.getMatchScoresForJob(req.params.jobId);
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMatchScores
};
