import type { Mood } from './aster/moods'

/** Facts follow docs/Dhruv_Saija_Resume.pdf. Aster's lines are the jokes; change them freely. */
export type Picture = 'year' | 'screenshots' | 'documents' | 'node' | 'rescue'

export interface Project {
  id: string
  title: string
  description: string
  stack: string
  mood: Mood
  says: string
  picture: Picture
  /** `says` is Aster's remark when the link is hovered. */
  link?: { href: string; label: string; says: string }
}

export const projects: Project[] = [
  {
    id: 'moodpixels',
    title: 'MoodPixels',
    description:
      'A private, offline mood journal for Android. Tap how a day felt, watch the year fill with colour, and keep every entry on your own phone.',
    stack: 'React Native, Expo, SQLite, Android',
    mood: 'happy',
    says: 'This is my house. One colour a day, and nobody else gets to look.',
    picture: 'year',
    link: {
      href: 'https://moodpixels.dhruvsaija.in',
      label: 'MoodPixels, a private mood journal for Android',
      says: 'Come over. Shoes off, please.',
    },
  },
  {
    id: 'memento',
    title: 'Memento',
    description:
      'An Android app that makes screenshots searchable by meaning. It spots new screenshots, reads them with OCR and searches with Gemma on the device, with no cloud inference.',
    stack: 'Android, Java, Gemma, ML Kit, Supabase',
    mood: 'excited',
    says: 'You remember roughly what it said. It finds the screenshot. Witchcraft.',
    picture: 'screenshots',
  },
  {
    id: 'rag-platform',
    title: 'Multi-Bot RAG Platform',
    description:
      'A full-stack platform for running several AI assistants that answer from retrieved documents, over live chat, with GPT, Claude or Gemini and role-based access.',
    stack: 'React, FastAPI, PostgreSQL, Qdrant, Redis, Docker',
    mood: 'confident',
    says: 'It reads the documents before it answers. I have never once done that.',
    picture: 'documents',
  },
  {
    id: 'n8n-html-to-google-docs',
    title: 'HTML to Google Docs',
    description:
      'An open-source n8n community node, published on npm, that uploads HTML to Google Docs with its formatting intact.',
    stack: 'TypeScript, n8n, Google APIs, npm',
    mood: 'calm',
    says: 'Web page in, tidy document out. Boring in the best way.',
    picture: 'node',
    link: {
      href: 'https://www.npmjs.com/package/n8n-nodes-htmltogoogledocs',
      label: 'n8n-nodes-htmltogoogledocs on npm',
      says: 'Go on, install it.',
    },
  },
  {
    id: 'rescue-simulator',
    title: 'Rescue Operation Simulator',
    description:
      'A disaster-rescue simulation on a customizable grid. Agents use A* pathfinding to get around obstacles and plan their route to survivors.',
    stack: 'Python, Tkinter',
    mood: 'energetic',
    says: 'It plans the route and saves everyone. I would have just screamed.',
    picture: 'rescue',
  },
]

export const roles = [
  {
    title: 'AI Engineer',
    period: 'April 2026 to now',
    points: [
      'Develops AI workflows for lead discovery, reporting and website quality checks, with cloud deployment and CRM integration support.',
      'Turns client requirements into architecture, plans and production releases.',
      'Leads client-facing technical discussions and maintains the automation infrastructure.',
      'Mentors junior engineers and interns, and reviews the quality of their work.',
    ],
  },
  {
    title: 'Associate AI Executor',
    period: 'September 2025 to April 2026',
    points: [
      'Ran client discovery sessions and turned them into technical requirements.',
      'Built generative AI web apps with React, Node.js and Supabase.',
      'Built an AI blog platform with model selection and an RLHF feedback loop.',
      'Built newsletter and SEO audit tools that replaced manual work.',
    ],
  },
  {
    title: 'AI Intern',
    period: 'June to September 2025',
    points: [
      'Built n8n automations and cloud-hosted React micro-apps.',
      'Built LLM evaluation frameworks and refined prompts.',
      'Documented architecture, workflows and onboarding.',
    ],
  },
]

export const skills = [
  {
    title: 'AI and machine learning',
    items: ['RAG', 'LLM orchestration', 'Prompt engineering', 'LLM evaluation', 'RLHF', 'Vector search', 'Embeddings', 'OCR', 'On-device AI', 'Hugging Face'],
  },
  {
    title: 'Languages and frameworks',
    items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'Kotlin', 'C/C++', 'FastAPI', 'Node.js', 'Django', 'React', 'React Native'],
  },
  {
    title: 'Data and infrastructure',
    items: ['PostgreSQL', 'Qdrant', 'Redis', 'Supabase', 'SQLite', 'Docker', 'AWS', 'GCP', 'Railway', 'Vercel', 'n8n', 'Git', 'GitHub', 'pytest'],
  },
  { title: 'Spoken languages', items: ['English', 'Hindi', 'Gujarati (native)'] },
]

export const milestones = [
  {
    title: 'Awards',
    points: [
      {
        name: 'Finalist, IEEE–ITU GenAI for Good Challenge',
        when: '2025–2026',
        text: 'Team Inko adapted the GENIE.AI framework into a farming advice chatbot for smallholder farmers in Lesotho.',
      },
      { name: 'Impact Creator Award, E2M Solutions', when: 'Q3 2025', text: 'Recognized during the internship.' },
    ],
  },
  {
    title: 'Education',
    points: [
      {
        name: 'Integrated M.Sc. (CA & IT)',
        when: '2021–2026',
        text: 'KS School of Business Management and Information Technology. GPA 3.93/5.0, First Class with Distinction.',
      },
      { name: 'Introduction to AI and Machine Learning', when: 'May 2025', text: 'Google Cloud certificate.' },
    ],
  },
]

export const essay = {
  href: 'https://blog.dhruvsaija.in/posts/context-rot-ai-agent/',
  title: 'Context Rot: When Your AI Agent Learns the Wrong Project',
  description:
    'Stale project instructions can turn an ordinary documentation problem into a confidently wrong change.',
  cover: 'https://blog.dhruvsaija.in/images/context-rot-cover.png',
  minutes: 6,
}

/**
 * What Aster can answer. `keys` are matched against the question: three letters or fewer must
 * match a whole word, longer keys match the start of one. Earlier entries win ties.
 */
export const answers: { text: string; keys: string; source: string }[] = [
  { text: 'Dhruv leads client-facing technical discussions, and ran discovery sessions with clients before that.', keys: 'client customer lead led communicat stakeholder discover call', source: 'AI Engineer, E2M Solutions' },
  { text: 'Dhruv built newsletter and SEO audit tools that replaced manual work, plus n8n automations.', keys: 'automat manual time newsletter seo marketing replac save workflow', source: 'Associate AI Executor and AI Intern' },
  { text: 'Dhruv turns client requirements into architecture, plans and production releases.', keys: 'requirement architect plan production release deliver ship build own', source: 'AI Engineer, E2M Solutions' },
  { text: 'Dhruv has built production web apps with React, Node.js and Supabase, on Railway and Vercel.', keys: 'web react node javascript typescript stack frontend backend full supabase', source: 'Associate AI Executor' },
  { text: 'Dhruv built an AI blog platform with model selection and an RLHF feedback loop.', keys: 'blog content rlhf feedback model finetun', source: 'Associate AI Executor' },
  { text: 'Dhruv mentors junior engineers and interns, and reviews their work.', keys: 'mentor team lead led manag people intern junior review', source: 'AI Engineer, E2M Solutions' },
  { text: 'Dhruv built LLM evaluation frameworks, so quality gets measured instead of guessed.', keys: 'test eval quality accura llm hallucinat prompt measur', source: 'AI Intern' },
  { text: 'Dhruv built a platform where several assistants answer from your documents, with GPT, Claude or Gemini.', keys: 'rag chatbot bot document llm gpt claude gemini retriev knowledge assistant vector search chat', source: 'Multi-Bot RAG Platform' },
  { text: 'Dhruv works with Docker, AWS, GCP, Railway and Vercel.', keys: 'aws gcp cloud docker devops infrastructure host deploy vercel railway', source: 'Skills' },
  { text: 'Dhruv got Gemma running on the phone itself, so Memento searches without cloud inference.', keys: 'device without cloud local offline privat gemma phone ocr screenshot memento', source: 'Memento' },
  { text: 'Dhruv built MoodPixels with React Native, Expo and SQLite. I live there.', keys: 'moodpixels mobile app android expo native journal mood aster you', source: 'MoodPixels' },
  { text: 'Dhruv uses Python with FastAPI and Django.', keys: 'python fastapi django', source: 'Skills' },
  { text: 'Dhruv published an open-source n8n node on npm that sends HTML to Google Docs.', keys: 'n8n open source npm package publish google html', source: 'HTML to Google Docs' },
  { text: 'Dhruv was a finalist in the IEEE–ITU GenAI for Good Challenge, and won E2M’s Impact Creator Award.', keys: 'award prize win won recogni competition hackathon challenge finalist ieee itu', source: 'Awards' },
  { text: 'Dhruv has an Integrated M.Sc. (CA & IT), with a GPA of 3.93 out of 5.', keys: 'stud degree education university college msc graduat school gpa qualif', source: 'Education' },
  { text: 'Dhruv speaks English, Hindi and Gujarati.', keys: 'speak english hindi gujarati spoken', source: 'Spoken languages' },
  { text: 'Dhruv is in Ahmedabad, India.', keys: 'where based live location india ahmedabad city', source: 'Resume' },
  { text: 'That one’s for Dhruv. The email address is just below.', keys: 'hire hiring available availab freelance salary rate cost price contact email job role', source: 'Contact' },
]
