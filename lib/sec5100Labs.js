// Keep the SEC 5100 module numbers. Count rooms once, even when a path repeats them.
export const sec5100Labs = [
  {
    number: 1,
    title: 'Cybersecurity Fundamentals & Threat Landscape',
    sources: [
      ['Introduction to Cyber Security', 'module/introduction-to-cyber-security'],
      ['Cyber Security 101, sections 1 and 13', 'path/outline/cybersecurity101'],
    ],
    rooms: [
      ['Offensive Security Intro', 'offensivesecurityintro'],
      ['Defensive Security Intro', 'defensivesecurityintro'],
      ['Search Skills', 'searchskills'],
      ['Security Principles', 'securityprinciples'],
      ['Careers in Cyber', 'careersincyber'],
      ['Training Impact on Teams', 'training'],
      ['Dissecting PE Headers', 'dissectingpeheaders'],
      ['Windows Internals', 'windowsinternals'],
      ['Common Attacks', 'commonattacks'],
      ['Phishing Analysis Fundamentals', 'phishingemails1tryoe'],
    ],
  },
  {
    number: 2,
    title: 'Authentication & Identity Management',
    sources: [['Authentication, excluding Hammer', 'module/authentication']],
    rooms: [
      ['Enumeration & Brute Force', 'enumerationbruteforce'],
      ['Session Management', 'sessionmanagement'],
      ['JWT Security', 'jwtsecurity'],
      ['OAuth Vulnerabilities', 'oauthvulnerabilities'],
      ['Multi-Factor Authentication', 'multifactorauthentications'],
      ['Identity and Access Management', 'iaaaidm'],
    ],
  },
  {
    number: 3,
    title: 'Network Technologies & Tools',
    sources: [['Network Fundamentals', 'module/network-fundamentals']],
    rooms: [
      ['What is Networking?', 'whatisnetworking'],
      ['Intro to LAN', 'introtolan'],
      ['OSI Model', 'osimodelzi'],
      ['Packets & Frames', 'packetsframes'],
      ['Extending Your Network', 'extendingyournetwork'],
      ['Network Services', 'networkservices'],
    ],
  },
  {
    number: 4,
    title: 'Security Awareness & Human Factors',
    rooms: [['Security Awareness', 'securityawarenessintro']],
  },
  {
    number: 5,
    title: 'Applied Cryptography',
    rooms: [['Cryptography Basics', 'cryptographybasics']],
  },
  {
    number: 7,
    title: 'Intrusion Detection and Prevention Systems',
    rooms: [
      ['Intrusion Detection', 'idsevasion'],
      ['Snort', 'snort'],
    ],
  },
  {
    number: 8,
    title: 'Secure Software',
    sources: [['Secure Software Development', 'module/secure-software-development']],
    rooms: [
      ['Introduction to DevSecOps', 'introductiontodevsecops'],
      ['SDLC', 'sdlc'],
      ['SSDLC', 'securesdlc'],
    ],
  },
  {
    number: 9,
    title: 'Operating System and Database Security',
    rooms: [['Operating System Security', 'operatingsystemsecurity']],
  },
  {
    number: 10,
    title: 'Web Application Security',
    sources: [['Web Hacking Fundamentals, first four rooms', 'module/web-hacking-1']],
    rooms: [
      ['Web Application Security', 'introwebapplicationsecurity'],
      ['How Websites Work', 'howwebsiteswork'],
      ['HTTP in Detail', 'httpindetail'],
      ['Burp Suite: The Basics', 'burpsuitebasics'],
      ['OWASP API Security Top 10 - 1', 'owaspapisecuritytop105w'],
    ],
  },
];
