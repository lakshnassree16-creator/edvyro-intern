-- FirstStep Internship Board - Fictional Sample Seed Data
-- Note: All company names and internship records below are fictional demonstration data.
-- Safe to run multiple times without creating duplicate (title, company) entries.

INSERT INTO internships (title, company, domain, location, mode, duration, skills, description, openings)
VALUES
  (
    'Frontend Intern',
    'Northstar Studio',
    'Full Stack Development',
    'India',
    'Remote',
    '3 Months',
    ARRAY['HTML', 'CSS', 'JavaScript'],
    'Build responsive user interfaces, practice accessible semantic markup, and collaborate with mentors on small component features.',
    3
  ),
  (
    'API Engineering Intern',
    'Orbit Systems',
    'Full Stack Development',
    'Pune',
    'Hybrid',
    '4 Months',
    ARRAY['Node.js', 'SQL', 'Testing'],
    'Assist in creating REST endpoints, writing parameterized PostgreSQL queries, and verifying request validation and error responses.',
    2
  ),
  (
    'UI/UX Intern',
    'Forma Labs',
    'UI/UX',
    'India',
    'Remote',
    '3 Months',
    ARRAY['Figma', 'Research', 'Accessibility'],
    'Create wireframes, improve color contrast and readability across screen sizes, and turn user feedback into clean layout prototypes.',
    1
  ),
  (
    'Data Analyst Intern',
    'Metric Grove',
    'Data Analytics',
    'Bengaluru',
    'On-site',
    '6 Months',
    ARRAY['Excel', 'SQL', 'Data visualisation'],
    'Clean sample datasets, write summary SQL queries, and prepare beginner-friendly charts to highlight product trends.',
    2
  ),
  (
    'Security Operations Intern',
    'CipherWorks',
    'Cyber Security',
    'India',
    'Remote',
    '3 Months',
    ARRAY['Linux', 'Logs', 'Networking'],
    'Review practice system logs, learn network basics, and document common application security checks such as input validation.',
    1
  ),
  (
    'Full Stack Junior Intern',
    'PixelHarbor Tech',
    'Full Stack Development',
    'Chennai',
    'Hybrid',
    '6 Months',
    ARRAY['HTML', 'JavaScript', 'Express.js', 'PostgreSQL'],
    'Connect frontend forms to Express REST APIs, implement pagination controls, and maintain clean client-server error handling.',
    2
  ),
  (
    'Product Design Intern',
    'LoomCraft Studio',
    'UI/UX',
    'Hyderabad',
    'On-site',
    '3 Months',
    ARRAY['Figma', 'Design Systems', 'Prototyping'],
    'Organize reusable UI tokens, test light and dark theme contrast, and design micro-interactions for student web tools.',
    2
  ),
  (
    'Business Intelligence Intern',
    'CloverMetrics',
    'Data Analytics',
    'Mumbai',
    'Hybrid',
    '4 Months',
    ARRAY['SQL', 'Python', 'Spreadsheets'],
    'Build weekly learning dashboards, validate incoming CSV metrics, and summarize key findings in clear reports.',
    3
  ),
  (
    'Cloud Support Intern',
    'Skyline Nodes',
    'Cloud & DevOps',
    'Bengaluru',
    'Remote',
    '3 Months',
    ARRAY['Linux', 'Git', 'Docker'],
    'Learn environment variable management, deployment checklists, and health-check monitoring for beginner web applications.',
    2
  ),
  (
    'App Security Intern',
    'ShieldLeaf Labs',
    'Cyber Security',
    'Pune',
    'Hybrid',
    '4 Months',
    ARRAY['HTTP', 'SQL', 'OWASP'],
    'Practice reviewing API endpoints for injection risks, missing validation, and safe error messaging without leaking secrets.',
    1
  )
ON CONFLICT (title, company) DO NOTHING;
