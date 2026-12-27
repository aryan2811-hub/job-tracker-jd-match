// Dictionary of common tech skills with aliases.
// Each entry: canonical name + other spellings recruiters use in job descriptions.
// JD matching checks the JD text against every alias and reports the canonical name.

const S = (name, aliases = []) => ({ name, aliases: [name.toLowerCase(), ...aliases] });

export const SKILL_DICTIONARY = [
  // Languages
  S('Java'), S('Python'), S('JavaScript', ['js', 'ecmascript']), S('TypeScript', ['ts']),
  S('C++', ['cpp']), S('C#', ['csharp']), S('C'), S('Go', ['golang']), S('Rust'),
  S('PHP'), S('Ruby'), S('Swift'), S('Kotlin'), S('Scala'), S('SQL'), S('HTML', ['html5']),
  S('CSS', ['css3']), S('Bash', ['shell scripting', 'shell']), S('R', ['r programming']),
  S('Dart'), S('Perl'), S('MATLAB'),

  // Frontend
  S('React', ['react.js', 'reactjs']), S('Angular', ['angular.js', 'angularjs']),
  S('Vue.js', ['vue', 'vuejs']), S('Next.js', ['nextjs']), S('Nuxt.js', ['nuxt']),
  S('Redux'), S('Tailwind CSS', ['tailwind']), S('Bootstrap'), S('Sass', ['scss']),
  S('jQuery'), S('Webpack'), S('Vite'), S('Responsive Design'), S('Figma'),

  // Backend
  S('Node.js', ['node', 'nodejs']), S('Express.js', ['express', 'expressjs']),
  S('FastAPI'), S('Django'), S('Flask'), S('Spring Boot', ['spring']),
  S('ASP.NET', ['asp.net core']), S('.NET', ['dotnet']), S('Laravel'), S('Rails', ['ruby on rails']),
  S('REST APIs', ['rest api', 'restful', 'rest']), S('GraphQL'), S('Socket.IO', ['socket.io', 'websockets', 'websocket']),
  S('JWT', ['json web token', 'json web tokens']), S('Microservices'),
  S('Authentication', ['auth', 'oauth']), S('API Design'),

  // Databases
  S('MongoDB', ['mongo']), S('MySQL'), S('PostgreSQL', ['postgres']), S('SQLite'),
  S('Redis'), S('Firebase'), S('Supabase'), S('Oracle'), S('SQL Server', ['mssql']),
  S('Elasticsearch'), S('Cassandra'), S('DynamoDB'), S('Mongoose'), S('Prisma'),
  S('DBMS', ['database management']), S('NoSQL'),

  // Cloud & DevOps
  S('AWS', ['amazon web services']), S('Azure', ['microsoft azure']),
  S('Google Cloud', ['gcp', 'google cloud platform']), S('Docker'), S('Kubernetes', ['k8s']),
  S('CI/CD', ['ci/cd', 'continuous integration', 'continuous deployment']),
  S('GitHub Actions'), S('Jenkins'), S('Terraform'), S('Linux'), S('Nginx'),
  S('Vercel'), S('Netlify'), S('Heroku'),

  // Data & AI
  S('Machine Learning', ['ml']), S('Deep Learning', ['dl']),
  S('Artificial Intelligence', ['ai']), S('Generative AI', ['genai', 'gen ai']),
  S('Data Analysis', ['data analytics']), S('Data Science'), S('Pandas'), S('NumPy'),
  S('Scikit-learn', ['sklearn']), S('TensorFlow'), S('PyTorch'), S('OpenCV'),
  S('Natural Language Processing', ['nlp']), S('Computer Vision'),
  S('Prompt Engineering'), S('Power BI'), S('Tableau'), S('Excel', ['microsoft excel']),
  S('Statistics'), S('MLOps'),

  // Tools & practices
  S('Git'), S('GitHub'), S('GitLab'), S('Postman'), S('VS Code', ['visual studio code']),
  S('Jira'), S('Agile', ['scrum']), S('Unit Testing', ['unit tests']),
  S('Jest'), S('Selenium'), S('Cypress'),

  // Core CS concepts
  S('DSA', ['data structures and algorithms', 'data structures', 'algorithms']),
  S('OOP', ['object oriented programming', 'object-oriented programming', 'oops']),
  S('Operating Systems', ['operating system']), S('Computer Networks', ['networking']),
  S('System Design'), S('Design Patterns'), S('Problem Solving'),

  // Mobile & other
  S('React Native'), S('Flutter'), S('Android'), S('iOS'), S('WordPress'), S('Shopify'),
  S('Salesforce'), S('SAP'), S('Blockchain'), S('Cybersecurity', ['cyber security', 'information security']),
  S('Networking'), S('Excel VBA', ['vba']),
];

// Aryan's real skills, pre-filled in the "My Skills" profile (editable in the app).
export const DEFAULT_MY_SKILLS = [
  'Java', 'Python', 'JavaScript', 'SQL', 'React', 'HTML', 'CSS', 'Node.js',
  'Express.js', 'FastAPI', 'MongoDB', 'MySQL', 'Socket.IO', 'JWT', 'REST APIs',
  'Git', 'GitHub', 'Prompt Engineering', 'DSA', 'OOP', 'DBMS',
];
