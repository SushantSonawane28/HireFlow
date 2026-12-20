require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Job = require('../models/Job');
const Candidate = require('../models/Candidate');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Notification = require('../models/Notification');
const { computeSkillMatch } = require('../services/dashboardService');

const daysFromNow = (days) => new Date(Date.now() + days * 86400000);
const daysAgo = (days) => new Date(Date.now() - days * 86400000);

async function seed() {
  await connectDB();
  console.log('Clearing existing HireFlow collections...');
  await Promise.all([
    Notification.deleteMany({}),
    Interview.deleteMany({}),
    Application.deleteMany({}),
    Candidate.deleteMany({}),
    Job.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('Seeding users...');
  const [admin, recruiter1, recruiter2, candUser1, candUser2] = await User.create([
    {
      name: 'Priya Nair',
      email: 'admin@hireflow.io',
      password: 'Password@123',
      role: 'admin',
      department: 'People Operations',
      jobTitle: 'VP of Talent',
      phone: '+91 98200 11223',
    },
    {
      name: 'Rohan Kulkarni',
      email: 'recruiter@hireflow.io',
      password: 'Password@123',
      role: 'recruiter',
      department: 'Engineering Hiring',
      jobTitle: 'Senior Technical Recruiter',
      phone: '+91 98201 44556',
    },
    {
      name: 'Meera Iyer',
      email: 'meera@hireflow.io',
      password: 'Password@123',
      role: 'recruiter',
      department: 'Product & Design Hiring',
      jobTitle: 'Talent Partner',
      phone: '+91 98202 77889',
    },
    {
      name: 'Arjun Deshmukh',
      email: 'candidate@hireflow.io',
      password: 'Password@123',
      role: 'candidate',
      department: '',
      jobTitle: 'Full Stack Developer',
      phone: '+91 98765 43210',
    },
    {
      name: 'Ananya Verma',
      email: 'ananya.verma@example.com',
      password: 'Password@123',
      role: 'candidate',
      phone: '+91 98765 12345',
    },
  ]);

  console.log('Seeding jobs...');
  const jobs = await Job.create([
    {
      title: 'Senior Full Stack Developer (MERN)',
      department: 'Engineering',
      description: 'Own end-to-end architecture and delivery of scalable recruitment SaaS modules using React, Node.js, Express, and MongoDB Atlas.',
      requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'REST APIs'],
      experience: '3-5 years',
      location: 'Navi Mumbai',
      employmentType: 'Full-time',
      salaryRange: { min: 1400000, max: 2200000, currency: 'INR' },
      deadline: daysFromNow(30),
      openings: 2,
      status: 'published',
      createdBy: recruiter1._id,
    },
    {
      title: 'Backend Engineer (Node.js)',
      department: 'Engineering',
      description: 'Design resilient REST APIs, database indexing strategies, and async job pipelines powering real-time ATS workflows.',
      requiredSkills: ['Node.js', 'Express', 'MongoDB', 'Redis', 'JWT', 'Docker'],
      experience: '2-4 years',
      location: 'Bengaluru',
      employmentType: 'Full-time',
      salaryRange: { min: 1200000, max: 1800000, currency: 'INR' },
      deadline: daysFromNow(25),
      openings: 2,
      status: 'published',
      createdBy: recruiter1._id,
    },
    {
      title: 'Frontend UI Engineer',
      department: 'Engineering',
      description: 'Build clean, accessible, high-performance SaaS dashboards and design-system components in React and Tailwind CSS.',
      requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'Recharts', 'Accessibility'],
      experience: '1-3 years',
      location: 'Remote',
      employmentType: 'Remote',
      salaryRange: { min: 800000, max: 1400000, currency: 'INR' },
      deadline: daysFromNow(21),
      openings: 1,
      status: 'published',
      createdBy: recruiter1._id,
    },
    {
      title: 'Product Designer (B2B SaaS)',
      department: 'Design',
      description: 'Craft intuitive hiring workflows, responsive layouts, and design systems with strong user research discipline.',
      requiredSkills: ['Figma', 'UX Research', 'Design Systems', 'Prototyping', 'Wireframing'],
      experience: '2-5 years',
      location: 'Pune',
      employmentType: 'Full-time',
      salaryRange: { min: 1100000, max: 1700000, currency: 'INR' },
      deadline: daysFromNow(28),
      openings: 1,
      status: 'published',
      createdBy: recruiter2._id,
    },
    {
      title: 'Data Analyst - People Analytics',
      department: 'Analytics',
      description: 'Analyze hiring funnel velocity, source effectiveness, and recruiter KPIs using SQL, Python, and BI dashboards.',
      requiredSkills: ['SQL', 'Python', 'Pandas', 'Excel', 'Data Visualization'],
      experience: '1-3 years',
      location: 'Mumbai',
      employmentType: 'Full-time',
      salaryRange: { min: 700000, max: 1200000, currency: 'INR' },
      deadline: daysFromNow(18),
      openings: 1,
      status: 'published',
      createdBy: recruiter2._id,
    },
    {
      title: 'Software Engineering Intern',
      department: 'Engineering',
      description: '6-month paid internship working closely with senior mentors on API integrations, unit testing, and React UI features.',
      requiredSkills: ['JavaScript', 'React', 'Node.js', 'Git', 'SQL'],
      experience: '0-1 years',
      location: 'Navi Mumbai',
      employmentType: 'Internship',
      salaryRange: { min: 240000, max: 360000, currency: 'INR' },
      deadline: daysFromNow(15),
      openings: 3,
      status: 'published',
      createdBy: admin._id,
    },
    {
      title: 'HR Operations Specialist',
      department: 'Human Resources',
      description: 'Coordinate onboarding documentation, offer rollouts, and employee engagement policies across engineering hubs.',
      requiredSkills: ['HR Operations', 'Onboarding', 'Communication', 'Compliance'],
      experience: '2-4 years',
      location: 'Hyderabad',
      employmentType: 'Full-time',
      salaryRange: { min: 650000, max: 950000, currency: 'INR' },
      deadline: daysFromNow(40),
      openings: 1,
      status: 'draft',
      createdBy: admin._id,
    },
    {
      title: 'QA Automation Engineer',
      department: 'Quality',
      description: 'Maintain end-to-end Playwright and Postman API regression suites across staging and production releases.',
      requiredSkills: ['Postman', 'Playwright', 'JavaScript', 'API Testing', 'CI/CD'],
      experience: '2-4 years',
      location: 'Pune',
      employmentType: 'Full-time',
      salaryRange: { min: 900000, max: 1350000, currency: 'INR' },
      deadline: daysAgo(5),
      openings: 1,
      status: 'closed',
      createdBy: recruiter1._id,
    },
  ]);

  console.log('Seeding candidates...');
  const candidates = await Candidate.create([
    {
      user: candUser1._id,
      fullName: 'Arjun Deshmukh',
      email: 'candidate@hireflow.io',
      phone: '+91 98765 43210',
      location: 'Navi Mumbai',
      currentTitle: 'Full Stack Developer',
      currentCompany: 'NexaCloud Labs',
      education: 'B.E. Computer Engineering',
      experienceYears: 3.2,
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'REST APIs', 'Git'],
      summary: 'MERN developer focused on multi-tenant B2B web apps and clean API design.',
      source: 'Portal',
    },
    {
      user: candUser2._id,
      fullName: 'Ananya Verma',
      email: 'ananya.verma@example.com',
      phone: '+91 98765 12345',
      location: 'Pune',
      currentTitle: 'Product Designer',
      currentCompany: 'PixelCraft Studio',
      education: 'B.Des Interaction Design',
      experienceYears: 3.5,
      skills: ['Figma', 'UX Research', 'Design Systems', 'Prototyping'],
      summary: 'Designer specializing in data-heavy SaaS workflows and component libraries.',
      source: 'LinkedIn',
    },
    {
      fullName: 'Siddharth Joshi',
      email: 'siddharth.joshi@example.com',
      phone: '+91 98111 22334',
      location: 'Bengaluru',
      currentTitle: 'Backend Developer',
      currentCompany: 'FinEdge Systems',
      education: 'B.Tech IT',
      experienceYears: 4,
      skills: ['Node.js', 'Express', 'MongoDB', 'Redis', 'JWT', 'Docker'],
      summary: 'Built high-throughput fintech microservices with strict RBAC and audit logging.',
      source: 'Referral',
      addedBy: recruiter1._id,
    },
    {
      fullName: 'Kavya Menon',
      email: 'kavya.menon@example.com',
      phone: '+91 98450 55667',
      location: 'Kochi',
      currentTitle: 'Frontend Developer',
      currentCompany: 'WaveTech Digital',
      education: 'B.Tech CSE',
      experienceYears: 2,
      skills: ['React', 'JavaScript', 'Tailwind CSS', 'Recharts', 'Git'],
      summary: 'Passionate about crisp SaaS UI and responsive dashboard visualizations.',
      source: 'Portal',
      addedBy: recruiter1._id,
    },
    {
      fullName: 'Vikram Singhania',
      email: 'vikram.s@example.com',
      phone: '+91 98222 88990',
      location: 'Mumbai',
      currentTitle: 'Data Analyst',
      currentCompany: 'MetricPulse',
      education: 'M.Sc Data Science',
      experienceYears: 2.5,
      skills: ['SQL', 'Python', 'Pandas', 'Excel', 'Data Visualization'],
      summary: 'Turns raw hiring and revenue logs into executive cohort dashboards.',
      source: 'LinkedIn',
      addedBy: recruiter2._id,
    },
    {
      fullName: 'Neha Kulkarni',
      email: 'neha.k@example.com',
      phone: '+91 98900 33445',
      location: 'Navi Mumbai',
      currentTitle: 'CS Final Year Student',
      currentCompany: 'Terna Engineering College',
      education: 'B.E. Computer Engineering',
      experienceYears: 0.5,
      skills: ['JavaScript', 'React', 'Node.js', 'Git', 'SQL'],
      summary: 'Intern-ready engineer with deployed full-stack MERN and Python projects.',
      source: 'Portal',
      addedBy: admin._id,
    },
    {
      fullName: 'Karthik Reddy',
      email: 'karthik.r@example.com',
      phone: '+91 98660 77112',
      location: 'Hyderabad',
      currentTitle: 'QA Automation Engineer',
      currentCompany: 'TestGrid Solutions',
      education: 'B.Tech ECE',
      experienceYears: 3,
      skills: ['Postman', 'Playwright', 'JavaScript', 'API Testing', 'CI/CD'],
      summary: 'Automates REST API contract testing and end-to-end UI smoke pipelines.',
      source: 'Agency',
      addedBy: recruiter1._id,
    },
    {
      fullName: 'Sneha Patil',
      email: 'sneha.patil@example.com',
      phone: '+91 98230 99001',
      location: 'Pune',
      currentTitle: 'React Developer',
      currentCompany: 'OrbitApps',
      education: 'B.E. IT',
      experienceYears: 2.8,
      skills: ['React', 'JavaScript', 'Tailwind CSS', 'REST APIs'],
      summary: 'Builds accessible React SPAs with state management and strong UX craft.',
      source: 'Direct',
      addedBy: recruiter2._id,
    },
  ]);

  console.log('Seeding applications across all 6 pipeline stages...');
  const appSeeds = [
    { j: 0, c: 0, status: 'Interview', ago: 12 },
    { j: 0, c: 2, status: 'Shortlisted', ago: 22 },
    { j: 0, c: 7, status: 'Under Review', ago: 4 },
    { j: 1, c: 2, status: 'Selected', ago: 68 },
    { j: 1, c: 0, status: 'Applied', ago: 3 },
    { j: 2, c: 3, status: 'Selected', ago: 52 },
    { j: 2, c: 7, status: 'Interview', ago: 18 },
    { j: 2, c: 5, status: 'Rejected', ago: 95 },
    { j: 3, c: 1, status: 'Interview', ago: 9 },
    { j: 4, c: 4, status: 'Shortlisted', ago: 35 },
    { j: 4, c: 5, status: 'Rejected', ago: 110 },
    { j: 5, c: 5, status: 'Under Review', ago: 7 },
    { j: 5, c: 3, status: 'Applied', ago: 2 },
    { j: 7, c: 6, status: 'Selected', ago: 130 },
  ];

  const createdApps = [];
  for (const s of appSeeds) {
    const job = jobs[s.j];
    const cand = candidates[s.c];
    const app = await Application.create({
      job: job._id,
      candidate: cand._id,
      status: s.status,
      coverNote: `Excited to contribute to ${job.title} using my background in ${cand.skills.slice(0, 3).join(', ')}.`,
      matchScore: computeSkillMatch(cand.skills, job.requiredSkills),
      appliedAt: daysAgo(s.ago),
      createdAt: daysAgo(s.ago),
      notes: s.status === 'Selected'
        ? [{ text: 'Strong technical bar and smooth culture fit across all rounds.', author: recruiter1._id, createdAt: daysAgo(Math.max(1, s.ago - 10)) }]
        : [],
      statusHistory: [
        { status: 'Applied', changedBy: admin._id, note: 'Application submitted', changedAt: daysAgo(s.ago) },
        ...(s.status !== 'Applied'
          ? [{ status: s.status, changedBy: recruiter1._id, note: `Progressed to ${s.status}`, changedAt: daysAgo(Math.max(1, s.ago - 2)) }]
          : []),
      ],
    });
    createdApps.push(app);
  }

  console.log('Seeding interviews...');
  await Interview.create([
    {
      application: createdApps[0]._id,
      candidate: candidates[0]._id,
      job: jobs[0]._id,
      scheduledAt: daysFromNow(2),
      durationMinutes: 60,
      type: 'Technical',
      interviewerName: 'Vikrant Rao',
      interviewerEmail: 'vikrant.rao@hireflow.io',
      meetingLink: 'https://meet.google.com/hfl-tech-001',
      notes: 'Focus on React performance, MongoDB indexing, and REST API design.',
      status: 'scheduled',
      scheduledBy: recruiter1._id,
    },
    {
      application: createdApps[6]._id,
      candidate: candidates[7]._id,
      job: jobs[2]._id,
      scheduledAt: daysFromNow(4),
      durationMinutes: 45,
      type: 'Managerial',
      interviewerName: 'Priya Nair',
      interviewerEmail: 'admin@hireflow.io',
      meetingLink: 'https://meet.google.com/hfl-mgr-002',
      notes: 'Review component architecture ownership and collaboration experience.',
      status: 'scheduled',
      scheduledBy: recruiter1._id,
    },
    {
      application: createdApps[8]._id,
      candidate: candidates[1]._id,
      job: jobs[3]._id,
      scheduledAt: daysFromNow(1),
      durationMinutes: 45,
      type: 'HR',
      interviewerName: 'Meera Iyer',
      interviewerEmail: 'meera@hireflow.io',
      meetingLink: 'https://meet.google.com/hfl-hr-003',
      notes: 'Portfolio walkthrough and compensation expectations.',
      status: 'rescheduled',
      scheduledBy: recruiter2._id,
    },
    {
      application: createdApps[3]._id,
      candidate: candidates[2]._id,
      job: jobs[1]._id,
      scheduledAt: daysAgo(12),
      durationMinutes: 60,
      type: 'Technical',
      interviewerName: 'Vikrant Rao',
      meetingLink: 'https://meet.google.com/hfl-past-004',
      status: 'completed',
      feedback: {
        rating: 5,
        strengths: 'Deep Node.js concurrency knowledge and clean database schema modeling.',
        concerns: 'None major.',
        recommendation: 'Strong Hire',
        notes: 'Recommended for immediate offer rollout.',
        submittedBy: recruiter1._id,
        submittedAt: daysAgo(11),
      },
      scheduledBy: recruiter1._id,
    },
  ]);

  console.log('Seeding notifications...');
  await Notification.create([
    {
      recipient: admin._id,
      type: 'application_received',
      title: 'New Application Received',
      message: 'Kavya Menon applied for Software Engineering Intern.',
      relatedModel: 'Application',
      relatedId: createdApps[12]._id,
    },
    {
      recipient: recruiter1._id,
      type: 'application_received',
      title: 'New Application Received',
      message: 'Arjun Deshmukh applied for Backend Engineer (Node.js).',
      relatedModel: 'Application',
      relatedId: createdApps[4]._id,
    },
    {
      recipient: candUser1._id,
      type: 'interview_scheduled',
      title: 'Technical Interview Scheduled',
      message: 'Your Technical interview for Senior Full Stack Developer (MERN) is scheduled in 2 days.',
      relatedModel: 'Job',
      relatedId: jobs[0]._id,
    },
  ]);

  console.log('Seed completed cleanly!');
  console.log('Demo Accounts (password for all: Password@123)');
  console.log('  Admin:     admin@hireflow.io');
  console.log('  Recruiter: recruiter@hireflow.io');
  console.log('  Candidate: candidate@hireflow.io');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
