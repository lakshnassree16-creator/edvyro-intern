-- Seed 002: Additional sample internships covering all supported FirstStep categories
-- Execution order: Run AFTER database/seed.sql and database/migrations/
-- Safe to run multiple times without creating duplicates.

INSERT INTO internships (title, company, domain, location, mode, duration, skills, description, openings)
VALUES
  (
    'Frontend UI Intern',
    'BrightCanvas Tech',
    'Frontend Development',
    'Bengaluru',
    'Remote',
    '3 Months',
    ARRAY['HTML5', 'CSS3', 'JavaScript', 'Responsive Design'],
    'Build accessible, responsive landing pages and interactive UI components with semantic HTML and modern CSS Grid.',
    3
  ),
  (
    'Backend API Intern',
    'RelayCore Systems',
    'Backend Development',
    'Hyderabad',
    'Hybrid',
    '4 Months',
    ARRAY['Node.js', 'Express.js', 'PostgreSQL', 'REST APIs'],
    'Design and maintain parameterized SQL queries, authentication middleware, and structured JSON API endpoints.',
    2
  ),
  (
    'AI/ML Research Intern',
    'SynapseSpark Labs',
    'AI/ML',
    'Pune',
    'Hybrid',
    '6 Months',
    ARRAY['Python', 'scikit-learn', 'Pandas', 'Machine Learning'],
    'Prepare training datasets, evaluate baseline classification models, and document reproducible experiment metrics.',
    2
  ),
  (
    'Cloud Computing Intern',
    'StratoMesh Cloud',
    'Cloud Computing',
    'India',
    'Remote',
    '3 Months',
    ARRAY['Linux', 'Docker', 'AWS', 'CI/CD'],
    'Assist with containerized staging deployments, environment configuration, and cloud service health monitoring.',
    2
  ),
  (
    'UI/UX Design Intern',
    'Studio Kora',
    'UI/UX Design',
    'Mumbai',
    'Remote',
    '3 Months',
    ARRAY['Figma', 'Wireframing', 'User Research', 'Design Systems'],
    'Conduct student usability walkthroughs, craft accessible design tokens, and prototype responsive user flows.',
    2
  ),
  (
    'Java Backend Intern',
    'OakBridge Software',
    'Java Development',
    'Chennai',
    'On-site',
    '6 Months',
    ARRAY['Java', 'Spring Boot', 'SQL', 'JUnit'],
    'Implement clean service-layer business logic, write unit tests, and collaborate on RESTful Java microservices.',
    3
  ),
  (
    'Python Automation Intern',
    'PyPulse Analytics',
    'Python Development',
    'India',
    'Remote',
    '3 Months',
    ARRAY['Python', 'FastAPI', 'PostgreSQL', 'Pytest'],
    'Write data-processing utilities, automate validation scripts, and build lightweight Python backend endpoints.',
    2
  ),
  (
    'Mobile App Developer Intern',
    'PocketWave Studio',
    'Mobile App Development',
    'Bengaluru',
    'Hybrid',
    '4 Months',
    ARRAY['React Native', 'TypeScript', 'REST APIs', 'Mobile UI'],
    'Build cross-platform mobile screens, connect REST API feeds, and optimize navigation transitions on mobile devices.',
    2
  )
ON CONFLICT (title, company) DO NOTHING;
