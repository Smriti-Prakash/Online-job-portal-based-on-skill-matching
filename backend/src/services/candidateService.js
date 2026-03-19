const pool = require("../config/db");

async function getCandidateById(candidateId) {
  const [profiles] = await pool.query(
    `SELECT c.candidate_id, c.user_id, c.full_name, c.experience_years, c.education, u.email
     FROM candidate c
     JOIN users u ON c.user_id = u.user_id
     WHERE c.candidate_id = ? OR c.user_id = ?`,
    [candidateId, candidateId]
  );

  if (profiles.length === 0) {
    return null;
  }

  const [skills] = await pool.query(
    `SELECT cs.skill_id, s.skill_name, cs.proficiency_level
     FROM candidate_skill cs
     JOIN skill s ON s.skill_id = cs.skill_id
     WHERE cs.candidate_id = ?
     ORDER BY s.skill_name`,
    [candidateId]
  );

  const [applications] = await pool.query(
    `SELECT a.application_id, a.application_date, a.status, j.job_id, j.job_title, comp.company_name
     FROM application a
     JOIN job j ON j.job_id = a.job_id
     JOIN company comp ON comp.company_id = j.company_id
     WHERE a.candidate_id = ?
     ORDER BY a.application_date DESC`,
    [candidateId]
  );

  return {
    ...profiles[0],
    skills,
    applications
  };
}

async function upsertCandidateSkill(payload) {
  const { candidate_id, skill_id, proficiency_level } = payload;

  if (!candidate_id || !skill_id || proficiency_level == null) {
    throw new Error("candidate_id, skill_id, and proficiency_level are required");
  }

  await pool.query(
    `INSERT INTO candidate_skill (candidate_id, skill_id, proficiency_level)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE proficiency_level = VALUES(proficiency_level)`,
    [candidate_id, skill_id, Number(proficiency_level)]
  );

  return { message: "Skill saved successfully" };
}

async function getCandidateJobs(filters) {
  const { experience, company, skill, candidate_id } = filters;

  let sql = `
    SELECT
      j.job_id,
      j.job_title,
      j.min_experience,
      j.job_description,
      comp.company_name,
      comp.location,
      GROUP_CONCAT(DISTINCT s.skill_name ORDER BY s.skill_name SEPARATOR ', ') AS required_skills,
      MAX(CASE WHEN a.application_id IS NULL THEN 0 ELSE 1 END) AS has_applied
    FROM job j
    JOIN company comp ON comp.company_id = j.company_id
    LEFT JOIN job_required_skill jrs ON jrs.job_id = j.job_id
    LEFT JOIN skill s ON s.skill_id = jrs.skill_id
    LEFT JOIN application a ON a.job_id = j.job_id AND a.candidate_id = ?
    WHERE 1 = 1
  `;

  const params = [candidate_id || 0];

  if (experience) {
    sql += " AND j.min_experience <= ?";
    params.push(Number(experience));
  }

  if (company) {
    sql += " AND comp.company_name LIKE ?";
    params.push(`%${company}%`);
  }

  if (skill) {
    sql += " AND s.skill_name LIKE ?";
    params.push(`%${skill}%`);
  }

  sql += " GROUP BY j.job_id ORDER BY j.job_id DESC";

  const [rows] = await pool.query(sql, params);
  return rows;
}

async function applyForJob(payload) {
  const { candidate_id, job_id, status } = payload;

  if (!candidate_id || !job_id) {
    throw new Error("candidate_id and job_id are required");
  }

  const [existing] = await pool.query(
    "SELECT application_id FROM application WHERE candidate_id = ? AND job_id = ?",
    [candidate_id, job_id]
  );

  if (existing.length > 0) {
    throw new Error("Candidate has already applied to this job");
  }

  const [result] = await pool.query(
    `INSERT INTO application (candidate_id, job_id, application_date, status)
     VALUES (?, ?, NOW(), ?)`,
    [candidate_id, job_id, status || "pending"]
  );

  return { application_id: result.insertId, message: "Application submitted" };
}

module.exports = {
  getCandidateById,
  upsertCandidateSkill,
  getCandidateJobs,
  applyForJob
};
