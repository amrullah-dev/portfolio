/**
 * Portfolio content. Edit this file to update profile, skills and projects
 * without touching the HTML.
 */
window.PORTFOLIO_DATA = {
  profile: {
    // TODO: ganti dengan email & link asli.
    email: "you@example.com",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    cvUrl: "#", // contoh: "assets/cv/M-Amrullah-CV.pdf"
  },

  // accent: "orange" | "sky"
  skills: [
    { name: "Laravel", icon: "layers", level: 95, accent: "orange" },
    { name: "PHP", icon: "code", level: 95, accent: "sky" },
    { name: "Python", icon: "analytics", level: 88, accent: "orange" },
    { name: "JavaScript", icon: "javascript", level: 85, accent: "orange" },
    { name: "MySQL / SQL", icon: "database", level: 92, accent: "sky" },
    { name: "RESTful API", icon: "api", level: 94, accent: "orange" },
    { name: "MCP Server", icon: "hub", level: 85, accent: "sky" },
    { name: "HTML / CSS / PWA", icon: "devices", level: 90, accent: "orange" },
  ],

  projects: [
    {
      title: "Company Internal ERP & Reporting",
      description:
        "Enterprise resource portal featuring role-based Auth, Email OTP verification, and automated PDF & Excel reporting.",
      tags: ["Laravel", "MySQL"],
      image: "assets/img/projects/erp-reporting.png",
      codeUrl: "https://github.com",
      demoUrl: "#contact",
    },
    {
      title: "Subsidized Fertilizer Forecasting",
      description:
        "Time-series demand forecasting platform comparing Theta, Croston, and Weighted Moving Average (WMA) accuracy.",
      tags: ["Python", "MySQL"],
      image: "assets/img/projects/fertilizer-forecasting.png",
      codeUrl: "https://github.com",
      demoUrl: "#contact",
    },
    {
      title: "Bus & Travel MCP Server",
      description:
        "Model Context Protocol server automating intercity route lookups, seat availability checks, and schedule queries.",
      tags: ["MCP", "Python"],
      image: "assets/img/projects/bus-travel-mcp.png",
      codeUrl: "https://github.com",
      demoUrl: "#contact",
    },
  ],
};
