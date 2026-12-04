import Image from 'next/image';
import Link from 'next/link';
import { ScholarIcon, GithubIcon, LinkedinIcon, XIcon } from './icons';
import Contributions from './Contributions';
import { getContributionCalendar } from '@/data/contributions';

export default function Hero() {
  const calendar = getContributionCalendar();
  const socialLinks = [
    { label: 'Google Scholar', url: 'https://scholar.google.com/citations?user=YL8xF4MAAAAJ&hl=en&oi=ao', Icon: ScholarIcon },
    { label: 'GitHub', url: 'https://github.com/najmulhasan-code', Icon: GithubIcon },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/najmulhasan-cs-math', Icon: LinkedinIcon },
    { label: 'Twitter', url: 'https://x.com/_najmulhasan', Icon: XIcon }
  ];

  return (
    <section id="hero" className="watercolor-section watercolor-hero pt-8 sm:pt-16 lg:pt-20 pb-6 sm:pb-8 lg:pb-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 items-start">

          <div className="w-full sm:w-auto flex-shrink-0 flex flex-col items-center sm:items-start">
            <div className="portrait-wash">
              <Image
                src="/images/najmul-hasan-profile.webp"
                alt="Najmul Hasan"
                width={800}
                height={800}
                className="rounded-xl w-48 h-auto sm:w-52 lg:w-60 object-cover object-top shadow-[0_18px_45px_rgba(23,43,49,0.12)] ring-1 ring-gray-200"
                preload
              />
            </div>

            <div className="mt-5 flex items-center justify-center gap-1 sm:gap-3 w-48 sm:w-52 lg:w-60">
              {socialLinks.map((social) => {
                const Icon = social.Icon;
                return (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-md text-gray-500 hover:text-teal-700 hover:bg-gray-100 transition-colors"
                  >
                    <Icon className="w-[18px] h-[18px]" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="w-full flex-1 min-w-0">
            <h1 className="text-center sm:text-left text-3xl sm:text-4xl lg:text-[40px] font-bold text-gray-900 tracking-tight leading-[1.1] mb-5">
              Najmul Hasan
            </h1>

            <div className="space-y-4 text-base text-gray-700 leading-[1.7]">
              <p>
                I do research on language models, and I build software.
              </p>

              <p>
                In research, I am interested in how choices in data, architecture, and optimization, during both pretraining and post-training, shape what language models learn and how they behave. I have <Link href="/blog/isometric-scenes">trained a model with reinforcement learning</Link> to write animated SVG scenes, <Link href="/blog/refusal-to-redirection">studied how safety fine-tuning changes</Link> a model&apos;s behavior, built <Link href="/research/dpbench">DPBench</Link>, a benchmark for coordination in multi-agent LLM systems, and <Link href="/research/dpmarl">fine-tuned a model with GRPO</Link> for multi-agent coordination, showing that a high reward can come without task progress.
              </p>

              <p>
                In software engineering, I build agents and developer tools. I am building <a href="https://github.com/najmulhasan-code/iCode" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">iCode</a>, an open-source coding agent for Visual Studio Code. I have also built <Link href="/blog/sage">SAGE</Link>, a framework where multiple agents research a question, debate it, and synthesize an answer, and <a href="https://github.com/najmulhasan-code/sift" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">SIFT</a>, an agent that triages IT support tickets. I am currently a Quality Engineering Intern, AI/ML, at <a href="https://www.rocketlawyer.com/" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">Rocket Lawyer</a>, where I build AI agents and LLM tooling on the Copilot team.
              </p>

              <p>
                I hold a B.S. in Computer Science, with minors in Mathematics and Physics, from the University of North Carolina at Pembroke, where I worked with <a href="https://www.uncp.edu/about/directory/prashanth-busi_reddy_gari.html" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">Dr. Prashanth BusiReddyGari</a> and <a href="https://zhangshaohu.github.io/" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">Dr. Shaohu Zhang</a>. I was an AI Safety Research Fellow at <a href="https://algoverseairesearch.org" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">Algoverse</a>. I completed the AI Safety Fundamentals Fellowship (AISF) with <a href="https://aialignment.mit.edu/" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">MIT AI Alignment (MAIA)</a>, and BlueDot Impact&apos;s <a href="https://bluedot.org/certification?id=recsgqRnrK7oiwEzT" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">Technical AI Safety</a> and <a href="https://bluedot.org/certification?id=recASA7AqvrxlOkPL" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">Frontier AI Governance</a> courses.
              </p>
            </div>

            {calendar && <Contributions calendar={calendar} />}
          </div>
        </div>
      </div>
    </section>
  );
}
