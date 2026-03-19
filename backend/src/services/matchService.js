const pool = require("../config/db");

async function getMatchScoresForJob(jobId) {
  const [rows] = await pool.query(
    `SELECT
      c.candidate_id,
      c.full_name,
      ROUND(SUM((cs.proficiency_level / 10) * jrs.importance_weight), 2) AS normalized_score,
      ROUND((COUNT(DISTINCT jrs.skill_id) * 100.0 /
        NULLIF((SELECT COUNT(*) FROM job_required_skill WHERE job_id = ?), 0)), 2) AS match_percentage,
      ROUND((
        (SUM((cs.proficiency_level / 10) * jrs.importance_weight) * 0.7)
        +
        ((COUNT(DISTINCT jrs.skill_id) * 100.0 /
          NULLIF((SELECT COUNT(*) FROM job_required_skill WHERE job_id = ?), 0)) * 0.3)
      ), 2) AS final_score
     FROM candidate c
     JOIN candidate_skill cs ON c.candidate_id = cs.candidate_id
     JOIN job_required_skill jrs ON cs.skill_id = jrs.skill_id
     WHERE jrs.job_id = ?
     GROUP BY c.candidate_id, c.full_name
     ORDER BY final_score DESC`,
    [jobId, jobId, jobId]
  );

  return rows.map((row, index) => ({
    rank: index + 1,
    ...row
  }));
}

module.exports = {
  getMatchScoresForJob
};
