const fs = require("fs");
const path = require("path");
const cvData = require("../src/data/career.json");
const {formatJobDateRange} = require("../src/utils/formatJobDates");
const {
  groupExperience,
  pickCompanyField
} = require("../src/utils/groupExperience");

const DEFAULT_PRIMARY_MAX_BULLETS = 4;
const DEFAULT_PRIOR_MAX_BULLETS = 3;
const DEFAULT_SINGLE_MAX_BULLETS = 2;
const CV_MAX_CERTIFICATIONS = 5;
const CV_OMIT_EDUCATION_PROJECTS = true;

const CV_SKILLS = [
  {
    label: "Cloud & Platform",
    items:
      "AWS, GCP, Alicloud, Kubernetes, Terraform, Terragrunt, Docker, GitHub Actions, GitLab CI/CD, ArgoCD, Atlantis, GitOps, Ansible, Packer"
  },
  {
    label: "Observability & Infrastructure",
    items: "ELK, Grafana, Prometheus, OpenTelemetry"
  },
  {
    label: "Security Engineering",
    items:
      "SIEM/SOAR, Wazuh, CrowdStrike, Trend Micro XDR, Detection Engineering, Threat Hunting, MITRE ATT&CK"
  },
  {
    label: "Identity & Access Management",
    items:
      "OAuth2/OIDC, SAML, SSO, Auth0, CyberArk PAM, Google Workspace, Workload Identity Federation"
  },
  {
    label: "DevSecOps & Application Security",
    items:
      "CI/CD Security, SAST/DAST, VAPT, Semgrep, Burp Suite, Container Security, Software Supply Chain Security, Secret Scanning, Threat Modeling"
  },
  {
    label: "Cloud & Infrastructure Security",
    items:
      "Cloudflare WAF, AWS WAF, Google Cloud Armor, Tyk API Gateway, Google SCC, Wiz CSPM, Zero Trust, Kyverno, mTLS"
  },
  {
    label: "Programming & Automation",
    items: "Python, Bash, Golang, JavaScript, SQL"
  },
  {
    label: "Governance & Compliance",
    items:
      "ISO 27001, SOC 2, GDPR, OWASP Top 10, NIST CSF, CIS Benchmarks, Sprinto"
  }
];

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function experienceForCv(experience) {
  return experience.filter(job => job.cvInclude !== false);
}

function resolveMaxBullets(job, roleIndex) {
  if (typeof job.cvMaxBullets === "number") {
    return job.cvMaxBullets;
  }
  return roleIndex === 0
    ? DEFAULT_PRIMARY_MAX_BULLETS
    : DEFAULT_PRIOR_MAX_BULLETS;
}

function formatRoleMeta(job) {
  const dateRange = formatJobDateRange(job.startMonth, job.endMonth);
  const parts = [dateRange, job.type];
  if (job.engagement) {
    parts.push(job.engagement);
  }
  return parts.join(" | ");
}

function shouldOmitRoleDesc(job) {
  return job.cvOmitDesc === true || !String(job.desc || "").trim();
}

function appendHeader(lines, data) {
  lines.push('<div class="cv-header">');
  lines.push('<div class="cv-header-main">');
  lines.push(`<h1>${escapeHtml(data.name)}</h1>`);
  lines.push(`<p class="cv-title">${escapeHtml(data.title)}</p>`);
  lines.push("</div>");
  lines.push('<div class="cv-header-contact">');
  if (data.contact.phone) {
    lines.push(`<p>${escapeHtml(data.contact.phone)}</p>`);
  }
  lines.push(`<p>${escapeHtml(data.contact.email)}</p>`);
  lines.push(`<p>${escapeHtml(data.contact.linkedin)}</p>`);
  lines.push(`<p>${escapeHtml(data.contact.github)}</p>`);
  lines.push("</div>");
  lines.push("</div>");
}

function appendCompactCertifications(lines, certifications) {
  const names = certifications
    .slice(0, CV_MAX_CERTIFICATIONS)
    .map(cert => cert.name);
  if (!names.length) {
    return;
  }
  lines.push(`<p class="cv-compact-list">${escapeHtml(names.join(", "))}</p>`);
}

function appendOpenSource(lines, openSource) {
  const text = String(openSource || "").trim();
  if (!text) {
    return;
  }
  lines.push(
    '<h3 class="cv-subsection cv-subsection--divided">Open source</h3>'
  );
  lines.push(`<p class="cv-compact-list">${escapeHtml(text)}</p>`);
}

function appendSkillLines(lines) {
  for (const skill of CV_SKILLS) {
    lines.push(
      `<p class="cv-skill-line"><strong>${escapeHtml(
        skill.label
      )}:</strong> ${escapeHtml(skill.items)}</p>`
    );
  }
}

function shouldDividerBeforeExperienceItem(item) {
  if (item.kind === "single") {
    return item.job.cvDividerBefore === true;
  }
  return item.roles.some(role => role.cvDividerBefore === true);
}

function companyDivClass(item) {
  return shouldDividerBeforeExperienceItem(item)
    ? ' class="cv-company cv-company--divided"'
    : ' class="cv-company"';
}

function appendTailSections(lines, data) {
  lines.push('<div class="cv-tail">');
  lines.push('<h2 class="cv-section-heading">Skills</h2>');
  appendSkillLines(lines);

  lines.push(
    '<h3 class="cv-subsection cv-subsection--divided">Certifications</h3>'
  );
  appendCompactCertifications(lines, data.certifications);

  appendOpenSource(lines, data.openSource);

  lines.push('<h3 class="cv-subsection cv-subsection--divided">Education</h3>');
  appendCompactEducation(lines, data.education);
  lines.push("</div>");
}

function appendCompactEducation(lines, education) {
  for (const edu of education) {
    const eduDates = formatJobDateRange(edu.startMonth, edu.endMonth);
    lines.push(
      `<p class="cv-education-line">${escapeHtml(edu.school)} — ${escapeHtml(
        edu.degree
      )} · ${escapeHtml(eduDates)}${
        edu.gpa ? ` · GPA ${escapeHtml(edu.gpa)}` : ""
      }</p>`
    );
    if (!CV_OMIT_EDUCATION_PROJECTS) {
      for (const project of edu.projects) {
        lines.push(
          `<p class="cv-education-project">- ${escapeHtml(project)}</p>`
        );
      }
    }
  }
}

function resolveCvCompanyMeta(jobOrRole) {
  if (jobOrRole.cvOmitCompanyTagline === true) {
    return "";
  }
  if (Object.prototype.hasOwnProperty.call(jobOrRole, "cvCompanyTagline")) {
    return String(jobOrRole.cvCompanyTagline || "").trim();
  }
  return String(jobOrRole.companyTagline || "").trim();
}

function resolveGroupCompanyTagline(roles) {
  const cvTagline = pickCompanyField(roles, "cvCompanyTagline");
  if (cvTagline !== undefined) {
    return String(cvTagline).trim();
  }
  for (const role of roles) {
    if (role.companyTagline && role.cvOmitCompanyTagline !== true) {
      return String(role.companyTagline).trim();
    }
  }
  return "";
}

function appendCompanyMeta(lines, companyTagline) {
  const tagline = String(companyTagline || "").trim();
  if (!tagline) {
    return;
  }

  lines.push(`<p class="cv-company-meta"><em>${escapeHtml(tagline)}</em></p>`);
}

function appendCvClients(lines, job) {
  const clients = job.cvClients;
  if (!Array.isArray(clients) || !clients.length) {
    return;
  }

  lines.push(
    `<p class="cv-clients"><strong>Selected Clients:</strong> ${escapeHtml(
      clients.join(", ")
    )}</p>`
  );
}

function appendRoleBullets(lines, job, maxBullets) {
  const bullets = job.bullets.slice(0, maxBullets);
  if (!bullets.length) {
    return;
  }

  lines.push('<ul class="cv-role-bullets">');
  for (const bullet of bullets) {
    lines.push(`<li>${escapeHtml(bullet)}</li>`);
  }
  lines.push("</ul>");
}

function appendRoleBlock(lines, job, maxBullets, {skipRoleTitle = false} = {}) {
  const omitDesc = shouldOmitRoleDesc(job);

  lines.push('<div class="cv-role">');
  lines.push('<div class="cv-role-header">');
  if (!skipRoleTitle) {
    lines.push(`<h4>${escapeHtml(job.role)}</h4>`);
  }
  if (job.promotionFrom) {
    lines.push(
      `<p class="cv-promotion">${escapeHtml(
        `Promoted from ${job.promotionFrom}`
      )}</p>`
    );
  }
  lines.push(
    `<p class="cv-role-meta"><em>${escapeHtml(formatRoleMeta(job))}</em></p>`
  );
  lines.push("</div>");

  if (!omitDesc) {
    lines.push(`<p class="cv-role-desc">${escapeHtml(job.desc)}</p>`);
  }

  appendRoleBullets(lines, job, maxBullets);
  lines.push("</div>");
}

function appendGroupedCompanyToCv(lines, item) {
  const roles = item.roles;
  const primaryRole = roles[0];
  const inlineHeader = primaryRole.cvInlineRoleHeader === true;

  lines.push(`<div${companyDivClass(item)}>`);
  if (inlineHeader) {
    appendInlineCompanyRoleHeader(lines, primaryRole);
  } else {
    lines.push(`<h3>${escapeHtml(item.company)}</h3>`);
    appendCompanyMeta(lines, resolveGroupCompanyTagline(roles));
  }

  roles.forEach((job, index) => {
    appendRoleBlock(lines, job, resolveMaxBullets(job, index), {
      skipRoleTitle: inlineHeader && index === 0
    });
  });

  lines.push("</div>");
}

function appendConsultingJobToCv(lines, job) {
  const maxBullets =
    typeof job.cvMaxBullets === "number"
      ? job.cvMaxBullets
      : DEFAULT_SINGLE_MAX_BULLETS;
  const omitDesc = shouldOmitRoleDesc(job);
  const tagline = resolveCvCompanyMeta(job);
  const dateRange = formatJobDateRange(job.startMonth, job.endMonth);
  const metaParts = [tagline, dateRange, job.type, job.engagement].filter(
    Boolean
  );

  const dividerClass = job.cvDividerBefore ? " cv-company--divided" : "";
  lines.push(
    `<div class="cv-company cv-company--keep-together${dividerClass}">`
  );
  lines.push(`<h3>${escapeHtml(job.role)}</h3>`);
  lines.push(
    `<p class="cv-company-meta"><em>${escapeHtml(
      metaParts.join(" · ")
    )}</em></p>`
  );

  lines.push('<div class="cv-role cv-role--single">');

  if (!omitDesc) {
    lines.push(`<p class="cv-role-desc">${escapeHtml(job.desc)}</p>`);
  }

  appendRoleBullets(lines, job, maxBullets);
  appendCvClients(lines, job);

  lines.push("</div>");
  lines.push("</div>");
}

function appendInlineCompanyRoleHeader(lines, job) {
  const suffix = job.cvCompanySuffix ? ` ${job.cvCompanySuffix}` : "";
  lines.push(
    `<h3 class="cv-company-title-inline">${escapeHtml(
      job.company
    )}<span class="cv-title-sep"> | </span>${escapeHtml(job.role)}${escapeHtml(
      suffix
    )}</h3>`
  );
}

function appendCompactInlineSingleJob(
  lines,
  job,
  maxBullets,
  {dividerClass = "", pageBreakClass = ""} = {}
) {
  const omitDesc = shouldOmitRoleDesc(job);

  lines.push(
    `<div class="cv-company cv-company--compact-inline${dividerClass}${pageBreakClass}">`
  );
  lines.push('<div class="cv-entry-keep">');
  lines.push('<div class="cv-inline-block">');
  appendInlineCompanyRoleHeader(lines, job);
  if (job.promotionFrom) {
    lines.push(
      `<p class="cv-promotion">${escapeHtml(
        `Promoted from ${job.promotionFrom}`
      )}</p>`
    );
  }
  lines.push(
    `<p class="cv-role-meta"><em>${escapeHtml(formatRoleMeta(job))}</em></p>`
  );
  lines.push("</div>");

  if (!omitDesc) {
    lines.push(`<p class="cv-role-desc">${escapeHtml(job.desc)}</p>`);
  }

  appendRoleBullets(lines, job, maxBullets);
  appendCvClients(lines, job);
  lines.push("</div>");
  lines.push("</div>");
}

function appendSingleJobToCv(lines, job) {
  if (job.cvOnly) {
    appendConsultingJobToCv(lines, job);
    return;
  }

  const maxBullets =
    typeof job.cvMaxBullets === "number"
      ? job.cvMaxBullets
      : DEFAULT_SINGLE_MAX_BULLETS;
  const omitDesc = shouldOmitRoleDesc(job);
  const inlineHeader = job.cvInlineRoleHeader === true;
  const dividerClass = job.cvDividerBefore ? " cv-company--divided" : "";
  const pageBreakClass = job.cvPageBreakBefore ? " cv-company--page-start" : "";

  if (inlineHeader) {
    appendCompactInlineSingleJob(lines, job, maxBullets, {
      dividerClass,
      pageBreakClass
    });
    return;
  }

  lines.push(`<div class="cv-company${dividerClass}">`);
  lines.push(`<h3>${escapeHtml(job.company)}</h3>`);
  appendCompanyMeta(lines, resolveCvCompanyMeta(job));

  lines.push('<div class="cv-role cv-role--single">');
  lines.push('<div class="cv-role-header">');
  lines.push(`<h4>${escapeHtml(job.role)}</h4>`);
  if (job.promotionFrom) {
    lines.push(
      `<p class="cv-promotion">${escapeHtml(
        `Promoted from ${job.promotionFrom}`
      )}</p>`
    );
  }
  lines.push(
    `<p class="cv-role-meta"><em>${escapeHtml(formatRoleMeta(job))}</em></p>`
  );
  lines.push("</div>");

  if (!omitDesc) {
    lines.push(`<p class="cv-role-desc">${escapeHtml(job.desc)}</p>`);
  }

  appendRoleBullets(lines, job, maxBullets);
  appendCvClients(lines, job);

  lines.push("</div>");
  lines.push("</div>");
}

function buildMarkdown(data) {
  const lines = [];
  const cvExperience = experienceForCv(data.experience);

  appendHeader(lines, data);

  lines.push("");
  lines.push("---");
  lines.push("## Summary");
  lines.push("");
  lines.push(data.summary);

  lines.push("");
  lines.push("---");
  lines.push("## Experience");

  for (const item of groupExperience(cvExperience)) {
    if (item.kind === "single") {
      appendSingleJobToCv(lines, item.job);
      continue;
    }
    appendGroupedCompanyToCv(lines, item);
  }

  lines.push("");
  appendTailSections(lines, data);

  lines.push("");
  return lines.join("\n");
}

async function generateCV() {
  const markdown = buildMarkdown(cvData);
  const outputDir = path.join(__dirname, "..", "public");
  const mdPath = path.join(outputDir, "cv.md");
  const pdfPath = path.join(outputDir, "Malikal_Rizky_CV.pdf");
  const cssPath = path.join(__dirname, "cv-style.css");

  fs.writeFileSync(mdPath, markdown, "utf-8");
  console.log(`Markdown written to ${mdPath}`);

  const {mdToPdf} = await import("md-to-pdf");

  const os = require("os");
  let chromePath = process.env.CHROME_PATH;
  if (!chromePath) {
    if (os.platform() === "darwin") {
      chromePath =
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
    } else if (os.platform() === "linux") {
      chromePath = "/usr/bin/google-chrome";
    } else if (os.platform() === "win32") {
      chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
    }
  }

  const pdf = await mdToPdf(
    {content: markdown},
    {
      stylesheet: cssPath,
      document_title: "Malikal Rizky - CV",
      pdf_options: {
        format: "A4",
        margin: {top: "10mm", bottom: "10mm", left: "11mm", right: "11mm"},
        printBackground: false
      },
      launch_options: {
        executablePath: chromePath,
        args: ["--no-sandbox", "--disable-setuid-sandbox"]
      }
    }
  );

  if (pdf.content) {
    fs.writeFileSync(pdfPath, pdf.content);
    console.log(`PDF written to ${pdfPath}`);
  }
}

generateCV().catch(err => {
  console.error("Failed to generate CV:", err);
  process.exit(1);
});
