import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Mail,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const DOC_TYPES = [
  { id: 'cover_letter', label: 'Cover Letter' },
  { id: 'follow_up', label: 'Follow-up Email' },
  { id: 'thank_you', label: 'Interview Thank You' },
];

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'confident', label: 'Confident' },
  { id: 'concise', label: 'Warm & Concise' },
];

const TECH_KEYWORDS = [
  'javascript', 'typescript', 'react', 'next.js', 'nextjs', 'node.js', 'nodejs',
  'express', 'express.js', 'mongodb', 'mongoose', 'sql', 'postgresql', 'mysql',
  'redis', 'graphql', 'rest', 'rest api', 'api', 'html', 'css', 'tailwind',
  'tailwindcss', 'redux', 'vite', 'git', 'github', 'docker', 'kubernetes',
  'aws', 'azure', 'gcp', 'ci/cd', 'jest', 'cypress', 'testing', 'python',
  'java', 'c++', 'jwt', 'oauth', 'authentication', 'microservices', 'agile',
  'scrum', 'system design', 'data structures', 'algorithms', 'figma', 'linux',
  'vercel', 'render', 'firebase', 'prisma', 'sequelize', 'sass', 'webpack',
  'bootstrap', 'postman', 'swagger', 'websocket', 'socket.io', 'mern', 'fullstack',
  'full stack', 'frontend', 'backend', 'responsive design', 'cloud',
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your',
  'our', 'you', 'are', 'was', 'were', 'been', 'being', 'about', 'into', 'over',
  'after', 'before', 'between', 'under', 'above', 'more', 'most', 'some', 'such',
  'only', 'also', 'than', 'then', 'when', 'where', 'which', 'while', 'who', 'whom',
  'what', 'their', 'there', 'they', 'them', 'should', 'would', 'could', 'must',
  'able', 'work', 'working', 'experience', 'years', 'year', 'team', 'role', 'job',
  'position', 'company', 'looking', 'strong', 'skills', 'skill', 'ability', 'good',
  'excellent', 'knowledge', 'understanding', 'required', 'preferred', 'plus', 'using',
  'build', 'building', 'develop', 'developing', 'design', 'across', 'including',
]);

const SAMPLE_RESUME = `Full Stack Developer skilled in JavaScript, React, Vite, Tailwind CSS, Node.js, Express.js, MongoDB, Mongoose, JWT authentication, and REST API development. Experienced with Git, GitHub, Postman, Vercel, and Render deployments. Built JobTrack, a responsive MERN job application tracker with analytics charts and automated workflows.`;

const SAMPLE_JD = `We are looking for a Full Stack Developer (MERN) with strong experience in JavaScript, TypeScript, React, Node.js, Express.js, MongoDB, and REST APIs. Experience with Tailwind CSS, JWT authentication, Docker, AWS, Redis, Git/GitHub, and automated testing (Jest) is a plus. Familiarity with CI/CD, Agile workflows, and System Design is preferred.`;

const formatKeyword = (kw) => {
  const special = {
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'next.js': 'Next.js',
    'node.js': 'Node.js',
    'express.js': 'Express.js',
    'mongodb': 'MongoDB',
    'postgresql': 'PostgreSQL',
    'mysql': 'MySQL',
    'graphql': 'GraphQL',
    'rest api': 'REST API',
    'html': 'HTML',
    'css': 'CSS',
    'tailwindcss': 'Tailwind CSS',
    'aws': 'AWS',
    'gcp': 'GCP',
    'ci/cd': 'CI/CD',
    'jwt': 'JWT',
    'oauth': 'OAuth',
    'mern': 'MERN',
    'api': 'API',
    'sql': 'SQL',
    'c++': 'C++',
  };
  if (special[kw]) return special[kw];
  return kw
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

const analyzeMatch = (resumeText, jdText) => {
  const rLower = resumeText.toLowerCase();
  const jdLower = jdText.toLowerCase();

  const targetKeywords = new Set();

  for (const kw of TECH_KEYWORDS) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i');
    if (regex.test(jdLower)) {
      targetKeywords.add(kw);
    }
  }

  // Also grab top repeated meaningful words from JD if tech list is small
  if (targetKeywords.size < 8) {
    const words = jdLower.match(/[a-z][a-z0-9+#.-]{3,}/g) || [];
    const freq = new Map();
    for (const w of words) {
      if (STOP_WORDS.has(w)) continue;
      freq.set(w, (freq.get(w) || 0) + 1);
    }
    const sorted = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
    for (const [w] of sorted) {
      targetKeywords.add(w);
    }
  }

  const matched = [];
  const missing = [];

  for (const kw of targetKeywords) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i');
    if (regex.test(rLower)) {
      matched.push(formatKeyword(kw));
    } else {
      missing.push(formatKeyword(kw));
    }
  }

  const total = matched.length + missing.length;
  const score = total > 0 ? Math.round((matched.length / total) * 100) : 0;

  return { score, matched, missing, total };
};

const generateDocument = ({ docType, tone, company, role, location, notes, userName }) => {
  const safeCompany = company.trim() || '[Company Name]';
  const safeRole = role.trim() || '[Job Role]';
  const safeName = userName || 'Your Name';
  const locPhrase = location.trim() ? ` (${location.trim()})` : '';
  const notesLine = notes.trim()
    ? notes.trim().endsWith('.')
      ? notes.trim()
      : `${notes.trim()}.`
    : 'I bring hands-on full-stack experience building responsive, reliable web applications.';

  if (docType === 'follow_up') {
    if (tone === 'concise') {
      return `Subject: Quick follow-up — ${safeRole} at ${safeCompany}

Hi Hiring Team,

I recently applied for the ${safeRole} role at ${safeCompany}${locPhrase} and wanted to check in on the next steps. ${notesLine}

I'd love to connect whenever convenient. Thanks so much for your time!

Best,
${safeName}`;
    }
    if (tone === 'confident') {
      return `Subject: Following up on ${safeRole} application — ${safeCompany}

Hi Hiring Team,

I wanted to follow up on my application for the ${safeRole} position at ${safeCompany}${locPhrase}. ${notesLine}

I'm confident my background aligns strongly with what your team is building and would welcome the opportunity to discuss how I can add immediate value.

Looking forward to hearing from you.

Best regards,
${safeName}`;
    }
    return `Subject: Following up on my application for ${safeRole} at ${safeCompany}

Dear Hiring Team,

I hope this message finds you well. I am writing to follow up on my application for the ${safeRole} position at ${safeCompany}${locPhrase}. ${notesLine}

I remain very enthusiastic about the opportunity to contribute to your team and would be glad to share any additional information or schedule a conversation at your convenience.

Thank you for your time and consideration.

Sincerely,
${safeName}`;
  }

  if (docType === 'thank_you') {
    return `Subject: Thank you — ${safeRole} interview at ${safeCompany}

Hi ${safeCompany} Team,

Thank you for taking the time to speak with me regarding the ${safeRole} position${locPhrase}. I truly enjoyed learning more about your engineering culture and upcoming roadmap.

${notesLine}

Our conversation made me even more excited about the possibility of joining ${safeCompany}. Please feel free to reach out if there is anything else I can share.

Best regards,
${safeName}`;
  }

  // Cover letter
  if (tone === 'confident') {
    return `Subject: Application for ${safeRole} — ${safeCompany}

Dear ${safeCompany} Hiring Team,

I am excited to apply for the ${safeRole} role at ${safeCompany}${locPhrase}. I focus on shipping clean, scalable software that solves real user problems, and I am eager to bring that energy to your team.

Relevant highlights: ${notesLine}

I admire the work ${safeCompany} is doing and would welcome the chance to walk you through my recent projects and how I can make an immediate impact.

Thank you for your consideration.

Best regards,
${safeName}`;
  }

  if (tone === 'concise') {
    return `Subject: ${safeRole} Application — ${safeName}

Hi ${safeCompany} Team,

I'm writing to apply for the ${safeRole} opening${locPhrase}. ${notesLine}

I'd love the opportunity to contribute to ${safeCompany} and share more about my work in a quick chat. Thanks for reviewing my application!

Warm regards,
${safeName}`;
  }

  return `Subject: Application for ${safeRole} at ${safeCompany}

Dear Hiring Manager,

I am writing to express my strong interest in the ${safeRole} position at ${safeCompany}${locPhrase}. With a passion for building reliable, user-focused applications, I am excited about the opportunity to contribute to your team's goals.

What I bring to this role: ${notesLine}

I have attached my resume for your review and would welcome the opportunity to discuss how my skills and experience align with ${safeCompany}'s needs. Thank you for your time and consideration.

Sincerely,
${safeName}`;
};

const AITools = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('generator');
  const [applications, setApplications] = useState([]);

  // Generator state
  const [selectedAppId, setSelectedAppId] = useState('');
  const [docType, setDocType] = useState('cover_letter');
  const [tone, setTone] = useState('professional');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  // Matcher state
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [copiedMissing, setCopiedMissing] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      const { data } = await api.get('/applications');
      setApplications(data);
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleSelectApp = (appId) => {
    setSelectedAppId(appId);
    const app = applications.find((item) => item._id === appId);
    if (!app) return;
    setCompany(app.company || '');
    setRole(app.role || '');
    setLocation(app.location || '');
    setNotes(app.notes || '');
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      toast.error('Please enter both company and role');
      return;
    }
    const text = generateDocument({
      docType,
      tone,
      company,
      role,
      location,
      notes,
      userName: user?.name,
    });
    setOutput(text);
    toast.success('Generated successfully!');
  };

  const handleCopyOutput = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleDownloadOutput = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeFile = (company || 'jobtrack').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.href = url;
    link.download = `${safeFile}-${docType}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Downloaded as .txt');
  };

  const handleRunMatch = () => {
    if (!resumeText.trim() || !jdText.trim()) {
      toast.error('Paste both your resume text and the job description');
      return;
    }
    const result = analyzeMatch(resumeText, jdText);
    setMatchResult(result);
    toast.success(`Match score: ${result.score}%`);
  };

  const handleLoadSample = () => {
    setResumeText(SAMPLE_RESUME);
    setJdText(SAMPLE_JD);
    const result = analyzeMatch(SAMPLE_RESUME, SAMPLE_JD);
    setMatchResult(result);
  };

  const handleCopyMissing = async () => {
    if (!matchResult?.missing.length) return;
    try {
      await navigator.clipboard.writeText(matchResult.missing.join(', '));
      setCopiedMissing(true);
      toast.success('Missing keywords copied!');
      setTimeout(() => setCopiedMissing(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const scoreColor =
    !matchResult
      ? '#6366f1'
      : matchResult.score >= 75
        ? '#10b981'
        : matchResult.score >= 50
          ? '#f59e0b'
          : '#f43f5e';

  const ringCircumference = 2 * Math.PI * 44;
  const ringOffset = matchResult
    ? ringCircumference * (1 - matchResult.score / 100)
    : ringCircumference;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-dashboard-grid transition-colors duration-200">
      <Navbar applications={applications} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Header */}
        <div className="animate-fade-up flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 mb-2">
              <Sparkles className="w-3 h-3" />
              Smart Assistant
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              AI Career Tools
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Generate tailored emails &amp; cover letters, and match your resume against any job description.
            </p>
          </div>

          {/* Mode Toggle Tabs */}
          <div className="inline-flex p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('generator')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'generator'
                  ? 'bg-[#0b63e5] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Mail className="w-4 h-4" />
              Email &amp; Cover Letter
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('matcher')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'matcher'
                  ? 'bg-[#0b63e5] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Target className="w-4 h-4" />
              JD Keyword Matcher
            </button>
          </div>
        </div>

        {/* Tab 1: Cover Letter & Follow-up Email Generator */}
        {activeTab === 'generator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleGenerate}
              className="animate-fade-up lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <FileText className="w-4.5 h-4.5 text-[#0b63e5]" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Configure Draft
                </h3>
              </div>

              {applications.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Auto-fill from saved application
                  </label>
                  <select
                    value={selectedAppId}
                    onChange={(e) => handleSelectApp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5]"
                  >
                    <option value="">Select an application (optional)</option>
                    {applications.map((app) => (
                      <option key={app._id} value={app._id}>
                        {app.company} — {app.role}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  Document Type
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {DOC_TYPES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDocType(item.id)}
                      className={`px-2 py-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                        docType === item.id
                          ? 'bg-blue-50 border-[#0b63e5] text-[#0b63e5] dark:bg-blue-500/15 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  Tone
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {TONES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTone(item.id)}
                      className={`px-2 py-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                        tone === item.id
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Company *
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Frigga Cloud Labs"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Role *
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Full Stack Intern"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Location (optional)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Remote / Bengaluru"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Key Highlights / Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mention your key skills, projects, or interview discussion points..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#0b63e5] hover:bg-[#0953c4] shadow-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Generate Draft
              </button>
            </form>

            {/* Generated Output Panel */}
            <section
              style={{ animationDelay: '100ms' }}
              className="animate-fade-up lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-6 flex flex-col min-h-[430px]"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Generated Preview
                </h3>
                {output && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyOutput}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        copied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadOutput}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      .txt
                    </button>
                  </div>
                )}
              </div>

              {output ? (
                <textarea
                  value={output}
                  onChange={(e) => setOutput(e.target.value)}
                  className="mt-4 flex-1 w-full min-h-[340px] p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none font-sans"
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 dark:text-slate-500">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/15 text-[#0b63e5] dark:text-blue-400 flex items-center justify-center mb-3">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Your draft will appear here
                  </p>
                  <p className="text-xs mt-1 max-w-xs">
                    Select one of your saved applications or fill in company &amp; role, then click Generate Draft.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 2: JD Keyword Matcher */}
        {activeTab === 'matcher' && (
          <div className="space-y-6">
            <div className="animate-fade-up grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-900 dark:text-white">
                    Your Resume Text
                  </label>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="text-xs font-semibold text-[#0b63e5] dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Try Sample
                  </button>
                </div>
                <textarea
                  rows={8}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume text or list of skills/projects here..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5] resize-none"
                />
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-900 dark:text-white">
                    Job Description
                  </label>
                  {(resumeText || jdText) && (
                    <button
                      type="button"
                      onClick={() => {
                        setResumeText('');
                        setJdText('');
                        setMatchResult(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  rows={8}
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste the job description you want to compare against..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#0b63e5] resize-none"
                />
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleRunMatch}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white bg-[#0b63e5] hover:bg-[#0953c4] shadow-md shadow-blue-500/25 transition-all active:scale-[0.98] cursor-pointer"
              >
                <Target className="w-4 h-4" />
                Analyze Match Score
              </button>
            </div>

            {matchResult && (
              <div className="animate-modal-in bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Circular Score Ring */}
                <div className="md:col-span-3 flex flex-col items-center justify-center">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        fill="none"
                        stroke="currentColor"
                        className="text-slate-100 dark:text-slate-800"
                        strokeWidth="10"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        fill="none"
                        stroke={scoreColor}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        style={{ transition: 'stroke-dashoffset 0.7s ease-out' }}
                      />
                    </svg>
                    <span className="absolute text-2xl font-extrabold text-slate-900 dark:text-white">
                      {matchResult.score}%
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-2">
                    {matchResult.matched.length} of {matchResult.total} keywords matched
                  </p>
                </div>

                {/* Matched Skills */}
                <div className="md:col-span-4 space-y-2.5">
                  <h4 className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Matched Skills ({matchResult.matched.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {matchResult.matched.length === 0 ? (
                      <span className="text-xs text-slate-400">No matches found yet.</span>
                    ) : (
                      matchResult.matched.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 ring-1 ring-inset ring-emerald-200 dark:ring-emerald-500/30"
                        >
                          {skill}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="md:col-span-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 dark:text-rose-400">
                      <XCircle className="w-4 h-4" />
                      Missing Keywords ({matchResult.missing.length})
                    </h4>
                    {matchResult.missing.length > 0 && (
                      <button
                        type="button"
                        onClick={handleCopyMissing}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b63e5] dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        {copiedMissing ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedMissing ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {matchResult.missing.length === 0 ? (
                      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        Awesome! Your resume covers all detected keywords.
                      </span>
                    ) : (
                      matchResult.missing.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 ring-1 ring-inset ring-rose-200 dark:ring-rose-500/30"
                        >
                          {skill}
                        </span>
                      ))
                    )}
                  </div>
                  {matchResult.missing.length > 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      Tip: Naturally weave relevant missing keywords into your skills or project bullet points before applying.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
        JobTrack · Built with MERN Stack &amp; CodeZero
      </footer>
    </div>
  );
};

export default AITools;
