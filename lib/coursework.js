export const COURSE_STATUSES = {
  COMPLETED: 'completed',
  UPCOMING: 'upcoming',
};

export const courseworkCategories = [
  {
    name: 'Upcoming Coursework',
    courses: [
      {
        code: 'CSI 4107',
        name: 'Information Retrieval and the Internet',
        category: 'Upcoming Coursework',
        status: COURSE_STATUSES.UPCOMING,
      },
      {
        code: 'CSI 4141',
        name: 'Real-Time Systems Design',
        category: 'Upcoming Coursework',
        status: COURSE_STATUSES.UPCOMING,
      },
      {
        code: 'CSI 4142',
        name: 'Fundamentals of Data Science',
        category: 'Upcoming Coursework',
        status: COURSE_STATUSES.UPCOMING,
      },
      {
        code: 'CSI 4900',
        name: 'Honours Project',
        category: 'Upcoming Coursework',
        status: COURSE_STATUSES.UPCOMING,
      },
    ],
  },
  {
    name: 'Cybersecurity',
    courses: [
      {
        code: 'SEC 5100',
        name: 'Fundamentals of Cybersecurity',
        category: 'Cybersecurity',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'SEC 5101',
        name: 'Fundamentals of Cryptography',
        category: 'Cybersecurity',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'DTI 6160',
        name: 'Cyber Security Strategy, Architecture and Governance',
        category: 'Cybersecurity',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Computer Science & Software Engineering',
    courses: [
      {
        code: 'ITI 1120',
        name: 'Introduction to Computing I',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'ITI 1121',
        name: 'Introduction to Computing II',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 2101',
        name: 'Discrete Structures',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 2110',
        name: 'Data Structures and Algorithms',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 2120',
        name: 'Programming Paradigms',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 2132',
        name: 'Databases I',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 2911',
        name: 'Professional Practice in Computing',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 3104',
        name: 'Introduction to Formal Languages',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 3105',
        name: 'Design and Analysis of Algorithms I',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 3120',
        name: 'Programming Language Concepts',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 3131',
        name: 'Operating Systems',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 3140',
        name: 'WWW Structures, Techniques and Standards',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CSI 4104',
        name: 'Immersive Virtual Reality',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'SEG 2105',
        name: 'Introduction to Software Engineering',
        category: 'Computer Science & Software Engineering',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Computer Engineering & Networking',
    courses: [
      {
        code: 'ITI 1100',
        name: 'Digital Systems I',
        category: 'Computer Engineering & Networking',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CEG 2136',
        name: 'Computer Architecture I',
        category: 'Computer Engineering & Networking',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'CEG 3185',
        name: 'Introduction to Data Communications and Networking',
        category: 'Computer Engineering & Networking',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'GNG 1105',
        name: 'Engineering Mechanics',
        category: 'Computer Engineering & Networking',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Mathematics & Statistics',
    courses: [
      {
        code: 'MAT 1320',
        name: 'Calculus I',
        category: 'Mathematics & Statistics',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAT 1322',
        name: 'Calculus II',
        category: 'Mathematics & Statistics',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAT 1341',
        name: 'Introduction to Linear Algebra',
        category: 'Mathematics & Statistics',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAT 1348',
        name: 'Discrete Mathematics for Computing',
        category: 'Mathematics & Statistics',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAT 2377',
        name: 'Probability and Statistics for Engineers',
        category: 'Mathematics & Statistics',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Business, Management & Leadership',
    courses: [
      {
        code: 'ADM 1100',
        name: 'Introduction to Business Management',
        category: 'Business, Management & Leadership',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'ADM 1101',
        name: 'Business and Society',
        category: 'Business, Management & Leadership',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'ADM 2320',
        name: 'Marketing',
        category: 'Business, Management & Leadership',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'GNG 2101',
        name: 'Introduction to Product Development and Management for Engineers and Computer Scientists',
        category: 'Business, Management & Leadership',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'GNG 3100',
        name: 'Transformational Leadership',
        category: 'Business, Management & Leadership',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Communication & Languages',
    courses: [
      {
        code: 'ENG 1112',
        name: 'Technical Report Writing',
        category: 'Communication & Languages',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'ARB 1911',
        name: 'Elementary Arabic I',
        category: 'Communication & Languages',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
];

export const algonquinCourseworkCategories = [
  {
    name: 'Web & Software Development',
    courses: [
      {
        code: 'MAD9013',
        name: 'Cross-Platform Web Design',
        category: 'Web & Software Development',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9014',
        name: 'Cross-Platform Application Development I',
        category: 'Web & Software Development',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9022',
        name: 'Cross-Platform Application Development II',
        category: 'Web & Software Development',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9021',
        name: 'Introduction to Object-Oriented Programming',
        category: 'Web & Software Development',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9135',
        name: 'JavaScript Application Development',
        category: 'Web & Software Development',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9124',
        name: 'Mobile API Development',
        category: 'Web & Software Development',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Mobile Application Development',
    courses: [
      {
        code: 'MAD9132',
        name: 'Android Application Development',
        category: 'Mobile Application Development',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9137',
        name: 'iOS Development',
        category: 'Mobile Application Development',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9146',
        name: 'Windows Development for Mobile',
        category: 'Mobile Application Development',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'UI/UX & Graphic Design',
    courses: [
      {
        code: 'MAD9010',
        name: 'Graphics Technologies',
        category: 'UI/UX & Graphic Design',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9020',
        name: 'User Interface Design',
        category: 'UI/UX & Graphic Design',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9034',
        name: 'User Experience Design',
        category: 'UI/UX & Graphic Design',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'DSN2100M',
        name: 'Design Thinking',
        category: 'UI/UX & Graphic Design',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Computer Systems & Networking',
    courses: [
      {
        code: 'MAD9112',
        name: 'Fundamentals of Computer Hardware and Networking',
        category: 'Computer Systems & Networking',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD8010',
        name: 'Digital Citizenship',
        category: 'Computer Systems & Networking',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Business & Industry',
    courses: [
      {
        code: 'MAD9042',
        name: 'Mobile Industry Trends',
        category: 'Business & Industry',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9143',
        name: 'Business for the Mobile Industry',
        category: 'Business & Industry',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'MAD9145',
        name: 'Applied Industry Projects',
        category: 'Business & Industry',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'FIN2300',
        name: 'Introduction to Personal Finance',
        category: 'Business & Industry',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
  {
    name: 'Communications & General Education',
    courses: [
      {
        code: 'ENL1813T',
        name: 'Communications I',
        category: 'Communications & General Education',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'ENL8720',
        name: 'Technical Communications for Technicians',
        category: 'Communications & General Education',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'ENL1726',
        name: 'Symbols, Text and Meaning',
        category: 'Communications & General Education',
        status: COURSE_STATUSES.COMPLETED,
      },
      {
        code: 'SOC2003',
        name: 'Understanding Human Sexuality',
        category: 'Communications & General Education',
        status: COURSE_STATUSES.COMPLETED,
      },
    ],
  },
];

export const coursework = courseworkCategories.flatMap((category) => category.courses);
export const algonquinCoursework = algonquinCourseworkCategories.flatMap(
  (category) => category.courses
);
