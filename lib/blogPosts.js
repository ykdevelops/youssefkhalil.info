/**
 * Shared blog post data for the Blog section, blog index, and single post pages.
 *
 * Body blocks:
 * - { type: 'paragraph', content: string }
 * - { type: 'heading', content: string }
 * - { type: 'subheading', content: string }
 * - { type: 'list', items: string[] }
 */

function parseInline(content) {
  const parts = content.split(/(\*\*.+?\*\*|\*.+?\*|`.+?`)/g).filter(Boolean);

  return parts.map((part) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return { type: 'strong', text: part.slice(2, -2) };
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return { type: 'emphasis', text: part.slice(1, -1) };
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return { type: 'code', text: part.slice(1, -1) };
    }

    return { text: part };
  });
}

function parseMarkdown(markdown) {
  const blocks = [];
  const lines = markdown.trim().split('\n');

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();

    if (!line || line.startsWith('# ')) continue;

    if (line === '---') {
      blocks.push({ type: 'divider' });
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push({ type: 'subheading', content: line.slice(4) });
      continue;
    }

    if (line.startsWith('## ')) {
      blocks.push({ type: 'heading', content: line.slice(3) });
      continue;
    }

    if (line.startsWith('* ')) {
      const items = [];

      while (index < lines.length && lines[index].trim().startsWith('* ')) {
        items.push(lines[index].trim().slice(2));
        index += 1;
      }

      index -= 1;
      blocks.push({ type: 'list', items });
      continue;
    }

    const flowMatch = line.match(/^\*\*(.+→.+)\*\*$/);

    if (flowMatch) {
      blocks.push({
        type: 'flow',
        items: flowMatch[1].split('→').map((item) => item.trim()),
      });
      continue;
    }

    blocks.push({ type: 'paragraph', content: parseInline(line) });
  }

  return blocks;
}

function excludeSections(blocks, excludedHeadings) {
  let isExcluded = false;

  return blocks.filter((block) => {
    if (block.type === 'heading') {
      isExcluded = excludedHeadings.includes(block.content);
    }

    return !isExcluded;
  });
}

const allBlogPosts = [
  {
    id: 3,
    slug: 'can-we-trust-the-software-we-build-with',
    narration: '/audio/can-we-trust-the-software-we-build-with.mp3',
    title: 'Can We Trust the Software We Build With?',
    date: 'Dec 21, 2026',
    dateTime: '2026-12-21',
    category: 'Cybersecurity',
    readTime: '6 min read',
    tags: ['Cybersecurity', 'OpenSource', 'SoftwareSupplyChain', 'AI', 'AcademicResearch'],
    excerpt: 'How software supply chain attacks exploit the trust behind modern software development.',
    thumb: '/blog-icon.svg',
    showHero: false,
    body: [
      ...parseMarkdown(`
If you've ever built a website, developed an application, or experimented with a programming language, you've probably installed a third-party library.

Something as simple as running \`npm install axios\` gives you a way to make HTTP requests in seconds.

But how often do we stop to think about what we're actually installing? Who maintains that software? Who has permission to modify it? What other libraries does it depend on? And how do we know that the latest update is safe?

These are some of the questions I explored this semester while writing my literature review, *Software Supply Chain Attacks in Open-Source Ecosystems*, for my graduate-level Fundamentals of Cybersecurity course at the University of Ottawa.

What I found made me reconsider how much trust we place in the software we use every day.

## The invisible infrastructure behind modern software

Imagine building a house. You hire a contractor who purchases materials from several suppliers. Those suppliers rely on manufacturers, who themselves rely on other suppliers.

You might trust your contractor, but how much do you know about everyone else involved in building your home?

Software development works in a similar way.

A developer might install five libraries to build an application. Those libraries may depend on dozens of additional libraries, each maintained by different individuals and organizations.

This interconnected network of dependencies, development tools, people, and distribution systems forms what we call the **software supply chain**.

It is one of the reasons we can develop sophisticated applications so efficiently. It also creates opportunities for attackers to compromise multiple applications through a single point of entry.

## When the right package contains the wrong code

One of the more interesting distinctions I came across during my research was the difference between tricking someone into installing malicious software and compromising software they already trust.

Consider two scenarios.

In the first, a developer accidentally installs a malicious package with a name nearly identical to a legitimate one. This is known as *typosquatting*.

In the second, the developer installs the correct package, spelled correctly, from the official repository, and still receives malicious code.

The second scenario is particularly concerning because the developer may have followed all their usual precautions.

And we've already seen it happen.

## Three incidents that changed my perspective

### 1. XZ Utils, when trust is earned over time

In 2024, a backdoor was discovered in XZ Utils, a widely used open-source data compression utility.

A contributor using the name Jia Tan had gradually gained influence within the project through seemingly legitimate contributions before introducing malicious changes.

Software engineer Andres Freund discovered the backdoor after he noticed unusual CPU usage during SSH logins.

What fascinated me about this incident was the human element.

We spend considerable resources developing authentication systems, access controls, and security policies. But what happens when the person introducing malicious code has legitimately been granted access?

Multifactor authentication can help protect an account from being stolen. It cannot determine whether the person behind that account has malicious intentions.

This incident highlights the importance of independent code reviews, shared oversight, and the sustainability of open-source projects maintained by relatively small teams.

### 2. Trivy, when the security tool becomes the threat

In March 2026, attackers compromised Trivy, a popular open-source security scanner.

They distributed malicious versions of the scanner and redirected existing GitHub Actions version tags to code designed to steal credentials. Developers could end up running compromised tools without changing a single line in their workflows.

Think about that for a moment.

A tool organizations relied on to identify security vulnerabilities became a source of compromise itself.

What happens when the software responsible for checking whether your application is secure becomes compromised?

### 3. LiteLLM, when one compromise leads to another

The consequences of the Trivy incident extended beyond its immediate users.

LiteLLM, an open-source library that provides a common interface for working with different large language models, identified the compromised Trivy scanner as the likely source of its own supply chain incident.

According to LiteLLM's incident report, the compromised scanner had access to sensitive credentials within its automated development environment. Attackers subsequently used those credentials to publish malicious versions of LiteLLM.

This is an example of a **cascading supply chain attack**.

A compromise in one project can create opportunities to compromise another, potentially affecting developers who have never even heard of the original compromised tool.

## Where artificial intelligence enters the conversation

One of the emerging threats I explored in my literature review involves AI-assisted software development.

Anyone who has worked extensively with large language models is probably familiar with hallucinations, instances where an AI confidently generates incorrect information.

But what happens when an AI recommends a software library that doesn't exist?

Research presented at the 2025 USENIX Security Symposium examined this phenomenon, known as *package hallucination*.

The concern is that malicious actors could publish packages under names that AI systems repeatedly recommend, potentially exposing developers who follow those recommendations without verifying them.

As someone interested in both artificial intelligence and cybersecurity, I find this particularly interesting.

We're increasingly allowing AI systems to generate code, select dependencies, configure development environments, and perform tasks autonomously.

How do we establish trust when we delegate some of the decisions involved in building our software to artificial intelligence?

I believe this is a question that deserves considerably more attention as AI agents become integrated into software development.

## So, how do we protect ourselves?

One of the main conclusions of my literature review was that every security measure has limitations.

Different controls address different parts of the problem.
`),
      {
        type: 'table',
        headers: ['Security measure', 'What it helps address', 'Its limitations'],
        rows: [
          ['Multifactor authentication', 'Stolen accounts', 'Malicious authorized users'],
          ['Dependency scanning', 'Known vulnerabilities', 'Previously unknown threats'],
          ['Software Bill of Materials', 'Visibility into dependencies', 'Incomplete inventories'],
          ['Digital signatures', 'Software integrity', 'Malicious code signed by an authorized publisher'],
          ['Independent code reviews', 'Suspicious changes', 'Human error and limited resources'],
          ['Least privilege', 'Unnecessary access', 'Misconfigured permissions'],
        ],
      },
      ...parseMarkdown(`
Effective software supply chain security requires combining these approaches and understanding where each one falls short.

For developers and organizations, that means asking questions throughout the development process.

* Do we know which dependencies our applications use?
* Who has permission to publish new releases?
* What sensitive information can our development tools access?
* Are changes independently reviewed?
* How quickly could we respond if a trusted dependency became compromised?

These are also governance questions. They require organizations to establish ownership, accountability, and clear processes for managing risk.

## What writing this paper taught me about research

Beyond the technical subject, this assignment introduced me to an aspect of computer science that I hadn't fully appreciated before, academic research.

This semester, I had the opportunity to write a literature review in place of a midterm examination. I chose to explore software supply chain security and received an A on my paper.

Throughout the process, I developed a greater appreciation for the differences between academic papers, industry reports, security advisories, and technical blog posts.

Each serves a purpose.

An incident report can provide valuable insight into what happened during an attack. A peer-reviewed study can help us understand whether those observations apply across a broader ecosystem.

Even then, research findings need to be interpreted within the conditions under which researchers obtained them. A security solution that performs exceptionally well in a controlled experiment may struggle when exposed to newer threats in real development environments.

Learning to question methodologies, examine supporting evidence, and recognize the limitations of research was probably one of the most valuable parts of this experience.

At some point in my academic journey, research felt like something reserved for people far more knowledgeable than myself.

It's interesting how, course by course, you eventually find yourself reading academic publications, questioning their conclusions, and forming your own understanding of complex subjects.

Whether I pursue academic research further remains to be determined, but I've certainly developed an interest in it.

## Final thoughts

Open-source software is one of the most impressive examples of global collaboration in technology. Developers around the world contribute their time and expertise to building tools that benefit millions of people.

That collaboration is also built on trust.

As we continue to automate software development and introduce artificial intelligence into increasingly important processes, I think we'll need to become much more deliberate about how we establish, verify, and manage that trust.

The next time I install a dependency, I'll be thinking about a question that stayed with me throughout this research.

**How much of the software I'm building do I actually control?**

---

## Read the full literature review

**Software Supply Chain Attacks in Open-Source Ecosystems**

*Attack Methods, Notable Incidents, and Current and Emerging Defenses*

The full literature review examines eight attack methods, real-world security incidents, existing mitigation strategies, emerging threats, and gaps in current research. It also includes the complete bibliography of academic publications and industry sources used throughout this article.

*Originally submitted for SEC 5100, Fundamentals of Cybersecurity, University of Ottawa, Fall 2026.*
`),
      { type: 'link', href: '/software-supply-chain-attacks.pdf', content: 'Download the full literature review (PDF, 8 pages)', download: true },
      { type: 'subheading', content: 'Selected sources' },
      { type: 'link', href: 'https://www.openwall.com/lists/oss-security/2024/03/29/4', content: 'Andres Freund, XZ Utils backdoor disclosure' },
      { type: 'link', href: 'https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23', content: 'Aqua Security, Trivy security advisory' },
      { type: 'link', href: 'https://docs.litellm.ai/blog/security-townhall-updates', content: 'LiteLLM, March 2026 incident report' },
      { type: 'link', href: 'https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen', content: 'Spracklen et al., package hallucinations in AI-generated code' },
    ],
  },
  {
    id: 2,
    slug: 'from-vhs-tapes-to-a-private-linux-media-server',
    narration: '/audio/from-vhs-tapes-to-a-private-linux-media-server.mp3',
    title: 'From VHS Tapes to a Private Linux Media Server',
    date: 'Aug 23, 2026',
    dateTime: '2026-08-23',
    category: 'Homelab & Self-Hosting',
    readTime: '5 min read',
    tags: ['Linux', 'UbuntuServer', 'Jellyfin', 'SelfHosting', 'Cybersecurity'],
    excerpt:
      'How I preserved decades of family videos and turned an old PC into private family infrastructure built on Linux, Jellyfin, and self-hosted services.',
    thumb: '/blog-icon.svg',
    showHero: false,
    body: excludeSections(parseMarkdown(`
# From VHS Tapes to a Private Linux Media Server

## Origins of the Project

This project started with something much more personal than building a server.

My family has decades of home videos that were originally recorded on **VHS tapes**. Years ago, many of those tapes were transferred onto DVDs to preserve them as the original tapes aged.

But DVDs created a new problem.

The memories were technically preserved, but accessing them meant finding the right disc, putting it into a DVD player or computer, and navigating through old media. As technology continued moving away from physical media, I wanted a better long-term solution.

My goal was simple:

**Preserve our family videos digitally and make them easy for my family to watch, while keeping the data private and under our control.**

---

## Preserving the Archive

The project began with media preservation rather than Linux or server administration.

The immediate task was to move the collection off the DVDs.

The discs used the traditional **DVD-Video file structure**, which typically consists of \`VIDEO_TS\` directories containing files such as \`.VOB\`, \`.IFO\`, and \`.BUP\`.

While this format works for DVDs, it isn't ideal for a modern digital media library.

I transferred the contents of the discs to an SSD and converted the footage into modern video files, primarily MP4, that could be easily organized, played, and streamed across different devices.

After working through the collection, I ended up with more than **100 GB of digitized family footage**.

The journey of the data now looked something like this:

**VHS → DVD → DVD-Video files → MP4 → SSD**

At this point, the footage was finally digital and organized.

Digitization solved the format problem, but it did not solve storage or access.

---

## Choosing Privacy Over Convenience

The obvious solution would have been the cloud.

I could upload the videos to a video-sharing platform or cloud storage service and send my family links.

Technically, that would work.

But these aren't movies or public videos. They're personal family memories.

I didn't want convenience to automatically mean handing the entire collection to a third-party platform.

That changed the question from **"Where can I upload these videos?"** to **"Can I host them myself?"**

That question became the foundation for the technical decisions that followed.

---

## Repurposing Existing Hardware

I already had an older PC available, so rather than purchasing dedicated server hardware, I decided to repurpose what I had.

I removed Windows and installed **Ubuntu Server**, turning the machine into a dedicated Linux server.

The SSD containing the digitized footage became part of the server's storage.

This was also an opportunity to become more comfortable working with Linux outside of a virtual machine or temporary lab environment.

Instead of completing an exercise and shutting the machine down afterward, I was now administering a system that served an actual purpose.

That meant thinking about storage, file permissions, services, networking, remote administration, reliability, and security as parts of one system.

And because this was real data that mattered to me, mistakes suddenly mattered too.

---

## Building the Streaming Platform

Having the files on a server solved the storage problem, but I didn't want my family browsing through directories filled with MP4 files.

I wanted accessing the videos to feel natural.

That's where **Jellyfin** came in.

Jellyfin is an open-source, self-hosted media server. I installed it on the Ubuntu server and connected it to the family video library stored on the SSD.

Instead of navigating folders, the collection could now be accessed through a media interface.

In simple terms, I had created something resembling a **private family Netflix**, except the infrastructure and media remained under my control.

The initial architecture was relatively simple:

**Family Devices → Private Network Access → Ubuntu Linux Server → Jellyfin → SSD Media Library**

The simplicity is actually something I like about the project. There aren't unnecessary services or complicated infrastructure just for the sake of making the project sound impressive.

It solves a real problem.

---

## Lessons from a DIY Setup

Getting everything working also exposed some of the weaknesses of a DIY setup.

One of the biggest lessons was storage.

I was working with external SSDs, and at one point I had issues with media unexpectedly becoming unmounted. I had to troubleshoot the drives, mount points, file systems, and how Ubuntu was accessing the storage.

There were also physical limitations.

An external SSD might be extremely fast, but that doesn't matter as much if the connection between the drive and server becomes the bottleneck. My PC doesn't have all of the connectivity I would ideally want, so adapters and USB connections became another part of the system I had to think about.

These weren't necessarily major failures.

But they taught me an important distinction:

**Getting a server working is different from building a server you can trust.**

For a DIY project, using hardware I already owned was the perfect place to start.

For something that I eventually want my family to depend on, reliability becomes much more important.

---

## Remote Access and Usability

My family isn't all in the same place.

Some family members who I want to give access to the server live in different parts of the world.

For my first remote access solution, I configured **Tailscale**.

This allowed devices outside my home network to securely connect back to the server without immediately exposing Jellyfin directly to the public internet.

Technically, it works very well.

But it introduced another problem: usability.

Every family member needs Tailscale installed and configured on the device they want to use.

For me, that's easy.

For someone who simply wants to watch an old family video, it's unnecessary friction.

Ideally, I want the experience to be closer to any normal streaming service:

**Open the site → Sign in → Watch**

That means I'm now exploring a different architecture for remote access.

I'm looking at securely exposing the service through my home internet connection, including configuring the necessary networking through my Rogers equipment and using technologies such as HTTPS, a reverse proxy, firewall rules, strong authentication, and potentially IP-based restrictions where appropriate.

Opening a service to the internet changes the security model.

A username and password shouldn't automatically be treated as the entire security strategy.

The challenge is finding the right balance between **security and usability**.

If I make the system extremely secure but nobody in my family wants to use it, I haven't completely solved the original problem.

---

## Privacy as a Design Requirement

One of the most important parts of this project is something that isn't visible in a screenshot.

**Privacy influenced the architecture from the beginning.**

The entire reason for self-hosting was to avoid unnecessarily placing a large archive of private family footage on a public or third-party video platform.

That also means being intentional about what I document publicly.

I can explain the architecture, technologies, and lessons from this project without publishing information such as internal addresses, credentials, detailed network configurations, or other information that could unnecessarily expose the environment.

Security isn't just about adding security tools after building something.

Sometimes it begins with deciding **what data should leave your environment in the first place.**

---

## From Storage to Redundancy

Once Jellyfin was working reliably, another question became impossible to ignore:

**What happens if the SSD dies?**

These aren't replaceable media files.

If a movie disappears, I can get another copy.

If a family video disappears, that recording may be gone forever.

That changed the way I'm approaching the next stage of the project.

I'm currently researching dedicated NAS hardware, including systems from **QNAP**, and looking at moving away from relying primarily on external SSD storage.

One configuration I'm considering would use two large hard drives, potentially **12 TB each**, configured as mirrored storage.

Instead of:

**One drive → One copy of the data**

the system would look more like:

**12 TB Drive A ↔ 12 TB Drive B**

If one drive fails, the other still contains the data.

But redundancy isn't the same thing as a backup.

A mirrored system can protect against a drive failure, but it doesn't necessarily protect against accidental deletion, corruption, malware, hardware damage, or losing the entire NAS.

So the project has expanded again.

I'm no longer just thinking about **storage capacity**.

I'm thinking about:

**Storage → Redundancy → Backup → Recovery**

That's a very different problem from the one I originally set out to solve.

---

## Expanding the Scope

Once I had a computer running Linux 24/7, another question naturally came up:

**Why stop at media?**

The server could eventually become a private digital environment for my family.

Photos could be stored and organized there.

Important documents could be backed up there.

Computers and phones could automatically back up to it.

Family members could have their own accounts and private storage.

And one area I'm particularly interested in experimenting with is **AI**.

I would like to explore hosting a local LLM that could act as a private family assistant.

Instead of only asking a chatbot general questions, the interesting part would be allowing it to interact with information that belongs to the family while keeping that information within infrastructure I control.

Eventually, that could create some interesting possibilities.

Questions like:

*"Find the videos from our trip."*

*"Where did we store this document?"*

*"What year was this family video recorded?"*

*"Find the manual for this appliance."*

*"What was that recipe we saved?"*

The LLM itself isn't necessarily the most interesting part.

The interesting problem is connecting AI to private data in a useful way without automatically sending that data to external services.

At that point, what started as a Jellyfin server begins becoming something much larger:

**A private family cloud.**

---

## What I Learned

What started as a media conversion project ended up touching several areas of computing.

### Linux Administration

Running Ubuntu Server gave me more hands-on experience managing Linux as an actual persistent system rather than simply using it for an isolated lab.

When something breaks, I can't just delete the VM and start again.

I have to understand what happened.

### Data Migration and Media Formats

The footage has already survived multiple generations of technology:

**VHS → DVD → DVD-Video → MP4 → SSD → Linux Server**

Preserving data isn't only about keeping a copy.

The data also has to remain accessible as technology changes.

### Storage and Reliability

Working with external drives taught me about mounting, file systems, permissions, physical interfaces, and bottlenecks.

Thinking about a NAS then introduced another layer: redundancy, drive failure, backup strategies, and recovery planning.

### Networking

Jellyfin made networking concepts much more tangible.

Local access was one problem.

Remote access introduced another.

Tailscale solved that problem securely, but then usability became a consideration.

Now I'm learning how technologies such as DNS, HTTPS, reverse proxies, firewalls, authentication, and port forwarding fit together when a service needs to be accessible over the internet.

### Self-Hosting

This project changed how I think about cloud services.

The cloud is incredibly useful, but it isn't automatically the best answer to every problem.

Sometimes owning the hardware and hosting a service yourself gives you exactly what you need: control, privacy, flexibility, and an opportunity to understand the infrastructure underneath the application.

### Cybersecurity

Most importantly, the project reinforced that cybersecurity isn't isolated from the rest of computing.

Operating systems, networking, authentication, permissions, storage, services, privacy, availability, redundancy, and backups all intersect when you operate your own infrastructure.

Security becomes much easier to understand when the system you're protecting is actually yours.

---

## What Comes Next

The server works, but I definitely don't consider the project finished.

The next stage is turning the current proof of concept into something more reliable.

That means exploring:

* Dedicated NAS hardware
* Mirrored storage and redundancy
* A proper backup and recovery strategy
* Secure browser-based remote access for family members
* HTTPS and reverse proxy configuration
* Better monitoring and logging
* Additional system hardening
* Automatic backups from personal devices
* Private photo and document storage
* A locally hosted LLM and family knowledge system
* Continued improvements to Jellyfin and the overall user experience

The interesting thing is that none of these were part of my original plan.

Each solution created a new question.

---

## More Than a Media Server

The part I find most interesting is still the full lifecycle of the data.

These videos began as magnetic recordings on **VHS tapes**.

They were transferred to **DVDs**.

I extracted and converted them into modern digital video files.

Those files moved onto an **SSD**.

That SSD became storage for an **Ubuntu Linux server**.

Jellyfin turned the server into a **private streaming platform**.

Remote access allowed that platform to reach family members thousands of kilometres away.

And now I'm thinking about NAS storage, redundancy, backups, cybersecurity, private cloud services, and locally hosted AI.

The chain has become:

**VHS → DVD → Digital Files → SSD → Linux Server → Private Streaming → Remote Access → Redundant Storage → Private Family Infrastructure**

Decades of technological change are represented in that one chain.

And instead of throwing away an older PC, I was able to give it another purpose.

What began as an attempt to preserve family memories became a practical exercise in **Linux, networking, data migration, self-hosting, storage, privacy, cybersecurity, redundancy, and AI**.

But the biggest shift has been how I think about the project itself.

I started by asking:

**"How can I preserve these videos?"**

Now I'm asking:

**"What would private digital infrastructure for a family actually look like?"**

I don't have the complete answer yet.

That's what makes me want to keep building it.
    `), [
      'Lessons from a DIY Setup',
      'Remote Access and Usability',
      'From Storage to Redundancy',
      'Expanding the Scope',
      'What I Learned',
      'What Comes Next',
    ]),
  },
  {
    id: 1,
    published: false,
    slug: 'do-you-actually-need-a-website-2026-edition',
    title: 'Do You Actually Need a Website? (2026 Edition)',
    date: 'Feb 1, 2026',
    dateTime: '2026-02-01',
    category: 'Web Development',
    readTime: '7 min read',
    excerpt:
      'In 2026, a website is no longer just an online business card. It can be a product, a platform, a payment system, an AI tool, or a full software application.',
    thumb: 'https://ykdevelops.s3.us-east-2.amazonaws.com/intro/introArtCompressed.gif',
    showHero: false,
    body: [
      {
        type: 'paragraph',
        content:
          'In 2026, a website is no longer just an online business card. It can be a product, a platform, a payment system, an AI tool, or a full software application.',
      },
      {
        type: 'paragraph',
        content: 'The real question is not “Do I need a website?” It is “What am I trying to build?”',
      },
      {
        type: 'paragraph',
        content:
          'This guide breaks down what modern web development actually looks like in 2026 and helps you decide what level of complexity you need.',
      },
      {
        type: 'heading',
        content: '1. No Code vs Full Code, The Real Difference in 2026',
      },
      { type: 'subheading', content: 'No Code Platforms' },
      {
        type: 'paragraph',
        content:
          'Platforms like Wix, Squarespace, Shopify, and Webflow allow you to build using visual editors.',
      },
      { type: 'subheading', content: 'They are ideal for:' },
      {
        type: 'list',
        items: ['Landing pages', 'Personal portfolios', 'Small local businesses', 'Simple ecommerce stores'],
      },
      { type: 'subheading', content: 'Advantages:' },
      {
        type: 'list',
        items: ['Fast launch', 'Low upfront cost', 'Hosting included', 'No programming knowledge required'],
      },
      { type: 'subheading', content: 'Limitations:' },
      {
        type: 'list',
        items: [
          'Restricted customization',
          'Performance ceilings',
          'Limited backend logic',
          'Platform lock in',
        ],
      },
      {
        type: 'paragraph',
        content:
          'Modern no code tools are better than ever, but they are still best suited for simpler use cases.',
      },
      {
        type: 'paragraph',
        content: 'If your website is primarily informational, no code may be enough.',
      },
      { type: 'subheading', content: 'Full Code Websites' },
      {
        type: 'paragraph',
        content: 'If you need:',
      },
      {
        type: 'list',
        items: [
          'User accounts',
          'Custom dashboards',
          'File uploads',
          'AI features',
          'Automation',
          'Complex business logic',
        ],
      },
      {
        type: 'paragraph',
        content: 'You are entering full code territory.',
      },
      {
        type: 'paragraph',
        content: 'The modern 2026 stack often looks like:',
      },
      { type: 'subheading', content: 'Frontend:' },
      { type: 'list', items: ['Next.js', 'React', 'Vue'] },
      { type: 'subheading', content: 'Hosting:' },
      { type: 'list', items: ['Vercel', 'Cloudflare'] },
      { type: 'subheading', content: 'Backend:' },
      { type: 'list', items: ['Serverless functions', 'Edge functions'] },
      { type: 'subheading', content: 'Database:' },
      { type: 'list', items: ['Supabase', 'Firebase', 'Managed Postgres'] },
      { type: 'subheading', content: 'Payments:' },
      { type: 'list', items: ['Stripe'] },
      { type: 'subheading', content: 'Authentication:' },
      { type: 'list', items: ['Clerk', 'Auth.js', 'Passkeys'] },
      {
        type: 'paragraph',
        content: 'This approach gives you:',
      },
      {
        type: 'list',
        items: ['Full control', 'Performance optimization', 'Scalability', 'Long term flexibility'],
      },
      {
        type: 'paragraph',
        content:
          'It costs more in time and expertise, but it allows you to build real products, not just pages.',
      },
      { type: 'heading', content: '2. SEO in 2026' },
      {
        type: 'paragraph',
        content: 'Search Engine Optimization is now heavily tied to:',
      },
      {
        type: 'list',
        items: [
          'Core Web Vitals',
          'Page speed',
          'Interaction latency',
          'Layout stability',
          'Structured data',
        ],
      },
      {
        type: 'paragraph',
        content: 'With a coded site, you can control:',
      },
      {
        type: 'list',
        items: ['Metadata', 'Schema markup', 'Dynamic sitemaps', 'Semantic HTML', 'Server side rendering'],
      },
      {
        type: 'paragraph',
        content:
          'No code platforms provide SEO settings, but custom builds give deeper technical control.',
      },
      {
        type: 'paragraph',
        content: 'If ranking on Google is central to your strategy, performance architecture matters.',
      },
      { type: 'heading', content: '3. AI Is Now Built In' },
      {
        type: 'paragraph',
        content: 'In 2026, AI is not a bonus feature. It is expected.',
      },
      {
        type: 'paragraph',
        content: 'Modern websites integrate:',
      },
      {
        type: 'list',
        items: [
          'AI chat assistants',
          'Semantic search',
          'Personalized content',
          'AI generated summaries',
          'Intelligent recommendations',
        ],
      },
      {
        type: 'paragraph',
        content:
          'If your website includes any form of automation, personalization, or smart search, you are likely using AI APIs behind the scenes.',
      },
      {
        type: 'paragraph',
        content: 'This is one of the biggest shifts in web development in the past five years.',
      },
      { type: 'heading', content: '4. Authentication and Security' },
      {
        type: 'paragraph',
        content: 'Password only login systems are fading.',
      },
      {
        type: 'paragraph',
        content: 'Modern authentication includes:',
      },
      {
        type: 'list',
        items: [
          'OAuth login with Google or GitHub',
          'Passkeys',
          'Multi factor authentication',
          'Rate limiting',
          'Bot protection',
        ],
      },
      {
        type: 'paragraph',
        content: 'Security and privacy are no longer optional. Users expect safe systems by default.',
      },
      { type: 'heading', content: '5. Cloud Storage and Infrastructure' },
      {
        type: 'paragraph',
        content: 'Websites are now connected systems.',
      },
      {
        type: 'paragraph',
        content: 'If users upload:',
      },
      {
        type: 'list',
        items: ['Images', 'Videos', 'Documents', 'Audio'],
      },
      {
        type: 'paragraph',
        content: 'You will need cloud storage like S3 or similar managed storage providers.',
      },
      {
        type: 'paragraph',
        content: 'Infrastructure in 2026 is typically:',
      },
      {
        type: 'list',
        items: ['Serverless', 'Managed', 'Auto scaling', 'Git based deployment'],
      },
      {
        type: 'paragraph',
        content: 'Most serious products are built using composable architecture, meaning separate services for:',
      },
      {
        type: 'list',
        items: ['Frontend', 'Database', 'Authentication', 'Payments', 'AI', 'Analytics'],
      },
      {
        type: 'paragraph',
        content: 'These systems communicate through APIs.',
      },
      { type: 'heading', content: '6. Payments and Monetization' },
      {
        type: 'paragraph',
        content: 'If your website generates revenue, you likely use:',
      },
      {
        type: 'list',
        items: [
          'Stripe for subscriptions and one time payments',
          'International payment support',
          'Webhook based automation',
        ],
      },
      {
        type: 'paragraph',
        content: 'You can implement:',
      },
      {
        type: 'list',
        items: ['Paywalls', 'Subscription tiers', 'Digital product sales', 'Usage based billing'],
      },
      {
        type: 'paragraph',
        content: 'Modern payment systems are deeply integrated with backend logic and user permissions.',
      },
      { type: 'heading', content: 'So, Do You Need a Website?' },
      {
        type: 'paragraph',
        content: 'If you need:',
      },
      {
        type: 'list',
        items: [
          'Visibility → No code may be enough.',
          'Authority → A polished portfolio works.',
          'A product → You need full code.',
          'Automation → You need backend logic.',
          'AI integration → You need APIs and architecture.',
          'Scalability → You need modern infrastructure.',
        ],
      },
      {
        type: 'paragraph',
        content: 'The complexity of your website should match the ambition of your goal.',
      },
      {
        type: 'paragraph',
        content: 'In 2026, a website is not just design.',
      },
      {
        type: 'paragraph',
        content: 'It is infrastructure. It is performance. It is security. It is integration. It is automation.',
      },
      {
        type: 'paragraph',
        content: 'And sometimes, it is the foundation of your entire business.',
      },
    ],
  },
];

export const blogPosts = allBlogPosts.filter((post) => post.published !== false);

export function getPostBySlug(slug) {
  return blogPosts.find((p) => p.slug === slug) ?? null;
}

export function getAllSlugs() {
  return blogPosts.map((p) => p.slug);
}
