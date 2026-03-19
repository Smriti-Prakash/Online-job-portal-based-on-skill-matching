const pool = require("../config/db");

async function postJob(payload) {
  const { recruiter_id, job_title, min_experience, job_description, required_skills } = payload;

  if (!recruiter_id || !job_title || min_experience == null || !job_description) {
    throw new Error("recruiter_id, job_title, min_experience and job_description are required");
  }

  const [recruiterRows] = await pool.query(
    "SELECT company_id FROM recruiter WHERE recruiter_id = ?",
    [recruiter_id]
  );

  if (recruiterRows.length === 0) {
    throw new Error("Recruiter not found");
  }

  const companyId = recruiterRows[0].company_id;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [jobResult] = await connection.query(
      `INSERT INTO job (company_id, job_title, min_experience, job_description)
       VALUES (?, ?, ?, ?)`,
      [companyId, job_title, Number(min_experience), job_description]
    );

    const jobId = jobResult.insertId;

    if (Array.isArray(required_skills)) {
      for (const skill of required_skills) {
        if (!skill.skill_id || skill.importance_weight == null) {
          continue;
        }

        await connection.query(
          `INSERT INTO job_required_skill (job_id, skill_id, importance_weight)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE importance_weight = VALUES(importance_weight)`,
          [jobId, skill.skill_id, Number(skill.importance_weight)]
        );
      }
    }

    await connection.commit();
    return { job_id: jobId, message: "Job posted successfully" };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getJobApplicants(jobId) {
  const [rows] = await pool.query(
    `SELECT
      a.application_id,
      a.application_date,
      a.status,
      c.candidate_id,
      c.full_name,
      c.experience_years,
      c.education,
      GROUP_CONCAT(DISTINCT s.skill_name ORDER BY s.skill_name SEPARATOR ', ') AS skills
     FROM application a
     JOIN candidate c ON c.candidate_id = a.candidate_id
     LEFT JOIN candidate_skill cs ON cs.candidate_id = c.candidate_id
     LEFT JOIN skill s ON s.skill_id = cs.skill_id
     WHERE a.job_id = ?
     GROUP BY a.application_id
     ORDER BY a.application_date DESC`,
    [jobId]
  );

  return rows;
}

module.exports = {
  postJob,
  getJobApplicants
};
