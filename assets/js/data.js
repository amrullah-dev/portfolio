/**
 * Portfolio content. Edit this file to update profile, skills and projects
 * without touching the HTML.
 */
window.PORTFOLIO_DATA = {
  profile: {
    email: "muhammadamrullah121212@gmail.com",
    github: "https://github.com/amrullah-dev",
    linkedin: "https://www.linkedin.com/in/muhammad-amrullah-310850401/",
    instagram: "https://instagram.com/_mhmdamrullah_",
    cvUrl: "assets/cv/Muhammad-Amrullah-CV.pdf",
  },

  // accent: "orange" | "sky"
  skills: [
    { name: "Laravel", icon: "layers", level: 85, accent: "orange" },
    { name: "PHP", icon: "code", level: 85, accent: "sky" },
    { name: "React / Next.js", icon: "deployed_code", level: 70, accent: "orange" },
    { name: "JavaScript", icon: "javascript", level: 75, accent: "orange" },
    { name: "MySQL / SQL", icon: "database", level: 80, accent: "sky" },
    { name: "RESTful API", icon: "api", level: 80, accent: "orange" },
    { name: "MCP Server", icon: "hub", level: 65, accent: "sky" },
    { name: "HTML / CSS", icon: "devices", level: 85, accent: "orange" },
  ],

  // demoUrl is optional: without it the card only shows the Code button.
  projects: [
    {
      title: "Skor Kesialan Web Novel",
      description:
        "Campus rom-com novel site with saved reading progress and chapters synced from Notion.",
      tags: ["Next.js", "TypeScript", "Tailwind CSS"],
      image: "assets/img/projects/skor-kesialan.webp",
      codeUrl: "https://github.com/amrullah-dev/skor-kesialan",
      demoUrl: "https://skor-kesialan.vercel.app",
    },
    {
      title: "KALCER.EXE Web Comic",
      description:
        "Comic site about an anti-stiff programmer, with a reader and admin panel.",
      tags: ["PHP", "MySQL", "JavaScript"],
      image: "assets/img/projects/kalcer-exe.png",
      codeUrl: "https://github.com/amrullah-dev/kalcer-exe",
      demoUrl: "https://kalcer.gt.tc/",
    },
    {
      title: "Kelana Senja 3D Travel Site",
      description:
        "Bus travel page with a scroll-driven 3D world and WhatsApp booking.",
      tags: ["Next.js", "TypeScript", "Three.js"],
      image: "assets/img/projects/kelana-senja.webp",
      codeUrl: "https://github.com/amrullah-dev/kelana-senja",
      demoUrl: "https://kelana-senja-3lkn.vercel.app/",
    },
  ],
};
