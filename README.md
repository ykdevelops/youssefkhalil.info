# Youssef Khalil

I’m a software developer based in Ottawa, Canada. I build web applications with React and Vue, with a focus on accessibility and performance. I’m pursuing an Honours BSc in Computer Science at the University of Ottawa, where I’m also studying cybersecurity.

[Portfolio](https://youssefkhalil.info) · [LinkedIn](https://www.linkedin.com/in/ykdevelops/) · [GitHub](https://github.com/ykdevelops)

## Professional experience

- **QuoteMedia · Intermediate Front-End Developer** — I turned Adobe XD designs into responsive Astro and Vue components and improved how quickly the homepage loaded.
- **SpeakHabla · Junior Full-Stack Developer** — I fixed validation and runtime errors in an online language assessment and built tools for administrators to manage users and test results.
- **IBM / SLiDE · Junior Front-End Developer** — I built a React app from design mockups, ran user tests, and maintained client WordPress sites.

## Outside of work

I wanted my family to be able to watch our old VHS recordings without uploading them to a public platform. I turned an old PC into a private streaming server using Ubuntu, Jellyfin, and Tailscale. I wrote about [how I built it and what I learned about remote access](https://youssefkhalil.info/blog/from-vhs-tapes-to-a-private-linux-media-server).

## Local development

This repository contains my portfolio and blog, built with Next.js, React, and CSS Modules. With Node.js and npm installed, run the following from the project root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

The contact form uses Amazon SES. Follow the [SES setup guide](AWS_SES_SETUP.md) to enable email delivery. You can preview the site without AWS credentials.

## Checks and production preview

- `npm run lint` checks the code with ESLint.
- `npm run build` creates a production build.
- `npm start` serves the production build locally.

## License

All rights reserved.
