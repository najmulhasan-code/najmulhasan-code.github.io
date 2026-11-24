import { Building2 } from 'lucide-react';

interface Role {
  position: string;
  institution: string;
  location: string;
  startDate: string;
  endDate?: string;
  supervisor?: { label: 'Advisor' | 'Mentor' | 'Mentors'; name: string };
  researchAreas?: string[];
}

interface Organization {
  institution: string;
  location: string;
  roles: Role[];
}

const INSTITUTION_LOGOS: Record<string, string> = {
  'Rocket Lawyer': '/logos/rocket-lawyer.png',
  Algoverse: '/logos/algoverse.ico',
  'UNC Pembroke': '/logos/uncp.ico',
  'Pembroke Undergraduate Research and Creativity (PURC) Center': '/logos/uncp.ico',
  'Emerging Technology Institute': '/logos/eti.png',
};

const UNIVERSITY_ORGANIZATIONS = new Set([
  'UNC Pembroke',
  'Pembroke Undergraduate Research and Creativity (PURC) Center',
]);

const INSTITUTION_WEBSITES: Record<string, string> = {
  'Rocket Lawyer': 'https://www.rocketlawyer.com/',
  Algoverse: 'https://algoverseairesearch.org/',
  'Emerging Technology Institute': 'https://www.eticommunity.com/',
  'UNC Pembroke': 'https://www.uncp.edu/',
  'Pembroke Undergraduate Research and Creativity (PURC) Center':
    'https://www.uncp.edu/academics/colleges-and-schools/college-of-arts-and-sciences/research/pembroke-undergraduate-research-and-creativity-center/index.html',
};

const roles: Role[] = [
  {
    position: 'Quality Engineering Intern, AI/ML',
    institution: 'Rocket Lawyer',
    location: 'Remote',
    startDate: '2026-09',
  },
  {
    position: 'AI Safety Research Fellow',
    institution: 'Algoverse',
    location: 'Remote',
    startDate: '2026-02-01',
    endDate: '2026-04-30',
    supervisor: { label: 'Mentor', name: 'Joel Christoph' },
    researchAreas: ['AI Compute Governance', 'Game-Theoretic Analysis'],
  },
  {
    position: 'Undergraduate Research Assistant',
    institution: 'UNC Pembroke',
    location: 'Pembroke, NC',
    startDate: '2024-05-01',
    endDate: '2026-05-01',
    supervisor: { label: 'Advisor', name: 'Dr. Prashanth BusiReddyGari' },
    researchAreas: [
      'Multi-Agent LLM Systems',
      'LLM Evaluation',
      'Reinforcement Learning for LLMs',
      'Lightweight Cryptography',
    ],
  },
  {
    position: 'SOC Analyst',
    institution: 'UNC Pembroke',
    location: 'Pembroke, NC',
    startDate: '2023-07-01',
    endDate: '2026-05-01',
  },
  {
    position: 'Undergraduate Research Assistant',
    institution: 'UNC Pembroke',
    location: 'Pembroke, NC',
    startDate: '2023-09-01',
    endDate: '2025-12-01',
    supervisor: { label: 'Advisor', name: 'Dr. Shaohu Zhang' },
    researchAreas: ['Cross-Lingual Speech Emotion Recognition', 'LLM-Based Phishing Detection'],
  },
  {
    position: 'Research Assistant',
    institution: 'Pembroke Undergraduate Research and Creativity (PURC) Center',
    location: 'Pembroke, NC',
    startDate: '2025-05-01',
    endDate: '2025-06-30',
    supervisor: { label: 'Mentors', name: 'Dr. Prashanth BusiReddyGari and Dr. Shaohu Zhang' },
    researchAreas: ['LLM-Based Phishing Detection', 'Adversarial Robustness of LLMs'],
  },
  {
    position: 'Research Assistant',
    institution: 'Pembroke Undergraduate Research and Creativity (PURC) Center',
    location: 'Pembroke, NC',
    startDate: '2024-01-01',
    endDate: '2024-04-01',
    supervisor: { label: 'Mentor', name: 'Dr. Shaohu Zhang' },
    researchAreas: ['Cross-Lingual Speech Emotion Recognition'],
  },
  {
    position: 'Programming Intern',
    institution: 'Emerging Technology Institute',
    location: 'Pembroke, NC',
    startDate: '2024-01-01',
    endDate: '2024-04-01',
  },
];

function roleEndTime(role: Role): number {
  return role.endDate ? new Date(role.endDate).getTime() : Infinity;
}

function sortRolesByRecency(items: Role[]): Role[] {
  return [...items].sort((a, b) => {
    const endDifference = roleEndTime(b) - roleEndTime(a);
    if (endDifference && !Number.isNaN(endDifference)) return endDifference;
    return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
  });
}

function groupByOrganization(items: Role[]): Organization[] {
  const organizations = new Map<string, Organization>();

  for (const role of items) {
    if (!organizations.has(role.institution)) {
      organizations.set(role.institution, {
        institution: role.institution,
        location: role.location,
        roles: [],
      });
    }
    organizations.get(role.institution)!.roles.push(role);
  }

  return Array.from(organizations.values())
    .map((organization) => ({
      ...organization,
      roles: sortRolesByRecency(organization.roles),
    }))
    .sort((a, b) => {
      const groupDifference = Number(UNIVERSITY_ORGANIZATIONS.has(a.institution))
        - Number(UNIVERSITY_ORGANIZATIONS.has(b.institution));
      if (groupDifference !== 0) return groupDifference;
      const latestA = Math.max(...a.roles.map(roleEndTime));
      const latestB = Math.max(...b.roles.map(roleEndTime));
      return latestB - latestA;
    });
}

function formatDate(dateString: string): string {
  const [year, month] = dateString.split('-');
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  return `${monthNames[parseInt(month) - 1]} ${year}`;
}

function formatRange(role: Role): string {
  const start = formatDate(role.startDate);
  const end = role.endDate ? formatDate(role.endDate) : 'Present';
  return `${start} – ${end}`;
}

export default function Experience() {
  const organizations = groupByOrganization(roles);

  return (
    <section id="experience" className="watercolor-section watercolor-paper py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-8 sm:mb-10">
          <h2 className="section-heading text-2xl font-bold text-gray-900 sm:text-3xl">Experience</h2>
        </div>

        <div className="border-y border-gray-200">
          {organizations.map((organization) => (
            <article
              key={organization.institution}
              className="border-b border-gray-200 py-6 last:border-b-0 sm:py-7"
            >
              <header className="flex items-start gap-4">
                <a
                  href={INSTITUTION_WEBSITES[organization.institution]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${organization.institution} website (opens in a new tab)`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-background p-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current sm:h-12 sm:w-12"
                >
                  {INSTITUTION_LOGOS[organization.institution] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={INSTITUTION_LOGOS[organization.institution]}
                      alt=""
                      width={32}
                      height={32}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Building2 aria-hidden="true" className="h-7 w-7 text-gray-600" />
                  )}
                </a>
                <div className="min-w-0 pt-0.5">
                  <h3 className="text-base font-bold leading-snug text-gray-900 sm:text-[17px]">
                    <a
                      href={INSTITUTION_WEBSITES[organization.institution]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-inherit no-underline underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                    >
                      {organization.institution}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">{organization.location}</p>
                </div>
              </header>

              <div className="ml-[21px] mt-5 border-l border-gray-200 pl-[38px] sm:ml-6 sm:pl-10">
                {organization.roles.map((role, roleIndex) => (
                  <div
                    key={`${role.position}-${role.startDate}`}
                    className="relative border-b border-gray-100 pb-5 last:border-b-0 last:pb-0 [&:not(:first-child)]:pt-5"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[43px] h-2 w-2 rounded-full border-2 border-surface bg-teal-600 ring-1 ring-teal-600 sm:-left-[45px] ${roleIndex === 0 ? 'top-[0.45rem]' : 'top-[1.7rem]'}`}
                    />
                    <div className="grid gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-8">
                      <h4 className="font-semibold leading-snug text-gray-900">{role.position}</h4>
                      <p className="text-sm text-gray-500 sm:whitespace-nowrap">
                        {formatRange(role)}
                      </p>
                    </div>
                    {role.supervisor && (
                      <p className="mt-2 text-sm leading-relaxed text-gray-500">
                        {role.supervisor.label}: {role.supervisor.name}
                      </p>
                    )}
                    {role.researchAreas && (
                      <p className={`text-sm leading-relaxed text-gray-500 ${role.supervisor ? 'mt-0.5' : 'mt-2'}`}>
                        {role.researchAreas.length === 1 ? 'Research Area' : 'Research Areas'}:{' '}
                        {role.researchAreas.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
