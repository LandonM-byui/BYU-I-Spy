export type StudentService = {
  name: string;
  description: string;
  url: string;
};

export type StudentServiceCategory = {
  name: string;
  services: StudentService[];
};

export const studentServiceCategories: StudentServiceCategory[] = [
  {
    name: 'Academic support',
    services: [
      { name: 'Academic Advising', description: 'Degree planning, majors and class selection', url: 'https://www.byui.edu/advising' },
      { name: 'Tutoring & academic support', description: 'Tutoring and course assistance', url: 'https://www.byui.edu/student-guide/help-with-classes' },
      { name: 'Writing Center', description: 'Writing feedback and appointments', url: 'https://www.byui.edu/academic-support-centers' },
      { name: 'Math support', description: 'Math tutoring and academic assistance', url: 'https://www.byui.edu/academic-support-centers' },
      { name: 'David O. McKay Library', description: 'Research, study spaces and library resources', url: 'https://library.byui.edu/' },
      { name: 'Accessibility Services', description: 'Academic accommodations', url: 'https://www.byui.edu/accessibility-services' },
      { name: 'Testing Services', description: 'Testing and examination information', url: 'https://www.byui.edu/testing-services' },
    ],
  },
  {
    name: 'Career and employment',
    services: [
      { name: 'Career Center', description: 'Career exploration and job search', url: 'https://www.byui.edu/career' },
      { name: 'Resume & cover letter help', description: 'Application preparation through career resources', url: 'https://www.byui.edu/career' },
      { name: 'Mock interviews', description: 'Interview preparation', url: 'https://www.byui.edu/career' },
      { name: 'Internship resources', description: 'Internship and employment preparation', url: 'https://www.byui.edu/career' },
      { name: 'Career fairs & employer events', description: 'Recruiting and networking', url: 'https://www.byui.edu/career' },
      { name: 'Student employment', description: 'Campus employment opportunities', url: 'https://www.byui.edu/human-resources' },
      { name: 'Alumni networking', description: 'Connections and alumni resources', url: 'https://www.byui.edu/alumni' },
    ],
  },
  {
    name: 'Financial resources',
    services: [
      { name: 'Financial Aid', description: 'Grants, loans and aid eligibility', url: 'https://www.byui.edu/financial-aid' },
      { name: 'Scholarships', description: 'Scholarship information and applications', url: 'https://www.byui.edu/financial-aid' },
      { name: 'Student Financial Services', description: 'Tuition and student account information', url: 'https://www.byui.edu/student-financial-services' },
      { name: 'Financial wellness', description: 'Budgeting and money guidance', url: 'https://www.byui.edu/financial-aid' },
      { name: 'Emergency assistance', description: 'Ask about available hardship support', url: 'https://www.byui.edu/dean-of-students' },
    ],
  },
  {
    name: 'Health and wellness',
    services: [
      { name: 'Student Health Center', description: 'Medical care and appointments', url: 'https://www.byui.edu/health-center' },
      { name: 'Counseling Center', description: 'Mental health counseling', url: 'https://www.byui.edu/counseling-center' },
      { name: 'Wellness Center', description: 'Wellness and healthy-living resources', url: 'https://www.byui.edu/health-and-wellness-services' },
      { name: 'Fitness & recreation', description: 'Exercise and recreation options', url: 'https://www.byui.edu/activities' },
      { name: 'Mental health resources', description: 'Support and counseling information', url: 'https://www.byui.edu/counseling-center' },
    ],
  },
  {
    name: 'Campus life',
    services: [
      { name: 'Student Activities', description: 'Campus events and involvement', url: 'https://www.byui.edu/student-activities' },
      { name: 'Student Societies', description: 'Academic and professional communities', url: 'https://www.byui.edu/student-activities' },
      { name: 'Campus recreation', description: 'Sports and recreational activities', url: 'https://www.byui.edu/student-activities' },
      { name: 'I-Serve', description: 'Volunteer and service opportunities', url: 'https://www.byui.edu/student-activities' },
      { name: 'Student leadership', description: 'Leadership opportunities', url: 'https://www.byui.edu/student-activities' },
      { name: 'Devotionals', description: 'Spiritual learning and devotional broadcasts', url: 'https://www.byui.edu/devotionals' },
      { name: 'Campus dining', description: 'Dining locations and options', url: 'https://www.byui.edu/food-services' },
    ],
  },
  {
    name: 'Housing, technology and safety',
    services: [
      { name: 'Housing Office', description: 'Approved housing and housing policies', url: 'https://www.byui.edu/housing' },
      { name: 'Parking Services', description: 'Parking permits and rules', url: 'https://www.byui.edu/parking-services' },
      { name: 'IT Help Desk', description: 'Technology assistance', url: 'https://www.byui.edu/information-technology' },
      { name: 'Lost and Found', description: 'Lost property assistance', url: 'https://www.byui.edu/public-safety' },
      { name: 'Campus Security / Public Safety', description: 'Safety, reporting and escorts', url: 'https://www.byui.edu/public-safety' },
      { name: 'International Services', description: 'International student guidance', url: 'https://www.byui.edu/international-services' },
    ],
  },
  {
    name: 'Student support and advocacy',
    services: [
      { name: 'Dean of Students', description: 'Student challenges and hardship support', url: 'https://www.byui.edu/dean-of-students' },
      { name: 'Peer mentoring', description: 'Support from fellow students', url: 'https://www.byui.edu/mentoring' },
      { name: 'First-year resources', description: 'Transition and student success resources', url: 'https://www.byui.edu/student-guide' },
      { name: 'Accessibility Services', description: 'Disability-related student support', url: 'https://www.byui.edu/accessibility-services' },
      { name: 'Title IX', description: 'Reporting and support resources', url: 'https://www.byui.edu/title-ix' },
      { name: 'Student Honor Office', description: 'Student conduct and university standards', url: 'https://www.byui.edu/student-honor-office' },
      { name: 'Success coaching', description: 'Academic guidance and support', url: 'https://www.byui.edu/mentoring/who-can-help' },
    ],
  },
];
