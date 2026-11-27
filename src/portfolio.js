/* Change this file to get your personal Portfolio */

// To change portfolio colors globally go to the  _globalColor.scss file

import emoji from "react-easy-emoji";
import splashAnimation from "./assets/lottie/splashAnimation"; // Rename to your file name for custom animation
import career from "./data/career.json";
import {formatJobDateRange} from "./utils/formatJobDates";

const {
  groupExperience,
  formatCompanyDateRange,
  pickCompanyField
} = require("./utils/groupExperience");

// Splash Screen

const splashScreen = {
  enabled: true, // set false to disable splash screen
  animation: splashAnimation,
  duration: 2000 // Set animation duration as per your animation
};

// Summary And Greeting Section

const illustration = {
  animated: true // Set to false to use static SVG
};

const greeting = {
  username: "Malikal Rizky",
  title: "Hi all, I'm Malik",
  roleTitle: career.title,
  subTitle: emoji(
    "Lead security engineer building identity platforms, SOC automation, and cloud security at scale for regulated fintech and regional tech companies across AWS and GCP."
  ),
  resumeLink: "/Malikal_Rizky_CV.pdf",
  displayGreeting: true // Set false to hide this section, defaults to true
};

// Social Media Links

const socialMediaLinks = {
  github: "https://github.com/malikalrizky",
  linkedin: "https://www.linkedin.com/in/mrizkyabdillah/",
  gmail: "hi@malikal.dpdns.org",
  gitlab: "",
  facebook: "",
  medium: "",
  stackoverflow: "",
  // Instagram, Twitter and Kaggle are also supported in the links!
  // To customize icons and social links, tweak src/components/SocialMedia
  display: true // Set true to display this section, defaults to false
};

// Skills Section

const skillsSection = {
  title: "What I do",
  subTitle: "SOC LEAD — DETECTION & RESPONSE / DEVSECOPS / CLOUD SECURITY",
  skills: [
    emoji(
      "🛡️ Implement robust security measures for cloud environments (AWS, Azure, GCP)"
    ),
    emoji(
      "⚙️ Automate security and compliance into CI/CD pipelines (DevSecOps)"
    ),
    emoji(
      "⚙️ Integrate security testing and vulnerability scanning early in development (Shift-Left approach)"
    ),
    emoji("🔎 Conduct vulnerability assessments and penetration testing"),
    emoji("✅ Design and maintain ISO 27001-compliant systems"), //ISO 27001 skill
    emoji("🧠 Continuously learn and apply emerging technologies")
  ],

  /* Make Sure to include correct Font Awesome Classname to view your icon
https://fontawesome.com/icons?d=gallery */

  softwareSkills: [
    {
      skillName: "html-5",
      fontAwesomeClassname: "fab fa-html5"
    },
    {
      skillName: "css3",
      fontAwesomeClassname: "fab fa-css3-alt"
    },
    {
      skillName: "sass",
      fontAwesomeClassname: "fab fa-sass"
    },
    {
      skillName: "JavaScript",
      fontAwesomeClassname: "fab fa-js"
    },
    {
      skillName: "reactjs",
      fontAwesomeClassname: "fab fa-react"
    },
    {
      skillName: "nodejs",
      fontAwesomeClassname: "fab fa-node"
    },
    // {
    //   skillName: "swift",
    //   fontAwesomeClassname: "fab fa-swift"
    // },
    {
      skillName: "npm",
      fontAwesomeClassname: "fab fa-npm"
    },
    {
      skillName: "postgresql",
      fontAwesomeClassname: "fas fa-database"
    },
    {
      skillName: "aws",
      fontAwesomeClassname: "fab fa-aws"
    },
    {
      skillName: "firebase",
      fontAwesomeClassname: "fas fa-fire"
    },
    {
      skillName: "python",
      fontAwesomeClassname: "fab fa-python"
    },
    {
      skillName: "docker",
      fontAwesomeClassname: "fab fa-docker"
    }
  ],
  display: true // Set false to hide this section, defaults to true
};

// Education Section

const educationInfo = {
  display: true, // Set false to hide this section, defaults to true
  schools: career.education.map(edu => ({
    schoolName: edu.school,
    logo: "",
    subHeader: edu.degree,
    duration: formatJobDateRange(edu.startMonth, edu.endMonth),
    descBullets: edu.projects
  }))
};

// Your top 3 proficient stacks/tech experience

const techStack = {
  viewSkillBars: true, //Set it to true to show Proficiency Section
  experience: [
    {
      Stack: "Cloud", //Insert stack or technology you have experience in
      progressPercentage: "90%" //Insert relative proficiency in percentage
    },
    {
      Stack: "DevSecOps",
      progressPercentage: "90%"
    },
    {
      Stack: "Programming",
      progressPercentage: "80%"
    }
  ],
  displayCodersrank: false // Set true to display codersrank badges section need to changes your username in src/containers/skillProgress/skillProgress.js:17:62, defaults to false
};

// Work experience — copy comes from `src/data/career.json`; logos mapped here (not serializable in JSON).
const companyLogoByCompany = {
  DKATALIS: require("./assets/images/dkatalis_logo.jpeg"),
  Grab: require("./assets/images/grab.png"),
  "Maxim Order Service": require("./assets/images/maxim.png"),
  Virtualspirit: require("./assets/images/evc.png"),
  Hungryhub: require("./assets/images/hungryhub.jpeg")
};

function formatCvDateForSite(dateStr) {
  return dateStr.replace(/ - /g, " – ");
}

function mapJobToRoleDisplay(job) {
  return {
    role: job.role,
    date: formatCvDateForSite(formatJobDateRange(job.startMonth, job.endMonth)),
    employmentType: job.type,
    engagement: job.engagement,
    desc: job.desc,
    descBullets: job.bullets
  };
}

function experienceForSite(experience) {
  return experience.filter(job => job.siteInclude !== false);
}

function mapExperienceItems(experience) {
  return groupExperience(experience).map(item => {
    if (item.kind === "single") {
      const job = item.job;
      return {
        kind: "single",
        role: job.role,
        company: job.company,
        companylogo: companyLogoByCompany[job.company],
        date: formatCvDateForSite(
          formatJobDateRange(job.startMonth, job.endMonth)
        ),
        employmentType: job.type,
        engagement: job.engagement,
        companyTagline: job.companyTagline,
        regionalScope: job.regionalScope,
        desc: job.desc,
        descBullets: job.bullets,
        clients: job.cvClients || []
      };
    }

    const roles = item.roles;
    return {
      kind: "group",
      company: item.company,
      companylogo: companyLogoByCompany[item.company],
      date: formatCvDateForSite(formatCompanyDateRange(roles)),
      companyTagline: pickCompanyField(roles, "companyTagline"),
      regionalScope: pickCompanyField(roles, "regionalScope"),
      roles: roles.map(mapJobToRoleDisplay)
    };
  });
}

const workExperiences = {
  display: true, //Set it to true to show workExperiences Section
  experience: mapExperienceItems(experienceForSite(career.experience))
};

/* Your Open Source Section to View Your Github Pinned Projects
To know how to get github key look at readme.md */

const openSource = {
  showGithubProfile: "false", // Set true or false to show Contact profile using Github, defaults to true
  display: false // Set false to hide this section, defaults to true
};

// Some big projects you have worked on

const bigProjects = {
  title: "Big Projects",
  subtitle: "SOME STARTUPS AND COMPANIES THAT I HELPED TO CREATE THEIR TECH",
  projects: [
    {
      image: require("./assets/images/saayaHealthLogo.webp"),
      projectName: "Saayahealth",
      projectDesc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
      footerLink: [
        {
          name: "Visit Website",
          url: "http://saayahealth.com/"
        }
        //  you can add extra buttons here.
      ]
    },
    {
      image: require("./assets/images/nextuLogo.webp"),
      projectName: "Nextu",
      projectDesc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
      footerLink: [
        {
          name: "Visit Website",
          url: "http://nextu.se/"
        }
      ]
    }
  ],
  display: false // Set false to hide this section, defaults to true
};

// Achievement Section
// Include certificates, talks etc

const achievementSection = {
  title: emoji("Certifications & contributions 🏆 "),
  // subtitle:
  //   "Achievements, Certifications, Award Letters and Some Cool Stuff that I have done !",

  achievementsCards: [
    {
      title: "AWS Cloud Architect",
      subtitle: "Cloud Architect Certification from Amazon Web Services (AWS)",
      image: require("./assets/images/amazon_web_services_logo.jpeg"),
      imageAlt: "AWS Cloud Architect",
      footerLink: [
        {
          name: "Certification",
          url: "https://www.credly.com/badges/43a24302-cfed-4a50-a98b-60918350bf26/linked_in_profile"
        }
        // {
        //   name: "Award Letter",
        //   url: "https://drive.google.com/file/d/0B7kazrtMwm5dekxBTW5hQkg2WXUyR3QzQmR0VERiLXlGRVdF/view?usp=sharing"
        // },
        // {
        //   name: "Google Code-in Blog",
        //   url: "https://opensource.googleblog.com/2019/01/google-code-in-2018-winners.html"
        // }
      ]
    },
    {
      title: "CEH",
      subtitle: "Certified Ethical Hacker Certification from EC-Council",
      image: require("./assets/images/ec-council.jpeg"),
      imageAlt: "Certified Ethical Hacker EC-Council",
      footerLink: [
        {
          name: "Certification",
          url: "https://www.coursera.org/account/accomplishments/specialization/Q4LZMCX9S5E8"
        }
      ]
    },
    {
      title: "CKA",
      subtitle: "Certified Kubernetes Administrator from CNCF",
      image: require("./assets/images/cka-badge.svg"),
      imageAlt: "Certified Kubernetes Administrator CNCF",
      footerLink: [
        {
          name: "Certification",
          url: "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/"
        }
      ]
    },

    {
      title: "Palo Alto Networks Cybersecurity",
      // subtitle: "Completed Certifcation from SMIT for PWA Web App Development",
      image: require("./assets/images/palo-alto.png"),
      imageAlt: "Palo Alto Networks Cybersecurity",
      footerLink: [
        {
          name: "Certification",
          url: "https://coursera.org/share/6071ba577de8bdb325c84dd223e8d700"
        }
        // {
        //   name: "Final Project",
        //   url: "https://pakistan-olx-1.firebaseapp.com/"
        // }
      ]
    },
    {
      title: "Open Source — terraform-google-cloud-storage",
      subtitle: "Upstream contribution merged in v12.0.0 (GCS ip_filter)",
      image: require("./assets/images/talksCardBack.svg"),
      imageAlt: "terraform-google-cloud-storage open source contribution",
      footerLink: [
        {
          name: "Release",
          url: "https://github.com/terraform-google-modules/terraform-google-cloud-storage/releases/tag/v12.0.0"
        }
      ]
    }
  ],
  display: true // Set false to hide this section, defaults to true
};

// Blogs Section

const blogSection = {
  title: "Blogs",
  subtitle:
    "With Love for Developing cool stuff, I love to write and teach others what I have learnt.",
  displayMediumBlogs: "false", // Set true to display fetched medium blogs instead of hardcoded ones
  blogs: [
    {
      url: "https://blog.usejournal.com/create-a-google-assistant-action-and-win-a-google-t-shirt-and-cloud-credits-4a8d86d76eae",
      title: "Win a Google Assistant Tshirt and $200 in Google Cloud Credits",
      description:
        "Do you want to win $200 and Google Assistant Tshirt by creating a Google Assistant Action in less then 30 min?"
    },
    {
      url: "https://medium.com/@saadpasta/why-react-is-the-best-5a97563f423e",
      title: "Why REACT is The Best?",
      description:
        "React is a JavaScript library for building User Interface. It is maintained by Facebook and a community of individual developers and companies."
    }
  ],
  display: false // Set false to hide this section, defaults to true
};

// Talks Sections

const talkSection = {
  title: "TALKS",
  subtitle: emoji(
    "I LOVE TO SHARE MY LIMITED KNOWLEDGE AND GET A SPEAKER BADGE 😅"
  ),

  talks: [
    {
      title: "Build Actions For Google Assistant",
      subtitle: "Codelab at GDG DevFest Karachi 2019",
      slides_url: "https://bit.ly/saadpasta-slides",
      event_url: "https://www.facebook.com/events/2339906106275053/"
    }
  ],
  display: false // Set false to hide this section, defaults to true
};

// Podcast Section

const podcastSection = {
  title: emoji("Podcast 🎙️"),
  subtitle: "I LOVE TO TALK ABOUT MYSELF AND TECHNOLOGY",

  // Please Provide with Your Podcast embeded Link
  podcast: [
    "https://anchor.fm/codevcast/embed/episodes/DevStory---Saad-Pasta-from-Karachi--Pakistan-e9givv/a-a15itvo"
  ],
  display: false // Set false to hide this section, defaults to true
};

const contactInfo = {
  title: emoji("Contact Me ☎️"),
  subtitle:
    "Discuss a project or just want to say hi? My Inbox is open for all.",
  number: "",
  email_address: "hi@malikal.dpdns.org"
};

// Twitter Section

const twitterDetails = {
  userName: "twitter", //Replace "twitter" with your twitter username without @
  display: false // Set true to display this section, defaults to false
};

const isHireable = true; // Set false if you are not looking for a job. Also isHireable will be display as Open for opportunities: Yes/No in the GitHub footer

export {
  illustration,
  greeting,
  socialMediaLinks,
  splashScreen,
  skillsSection,
  educationInfo,
  techStack,
  workExperiences,
  openSource,
  bigProjects,
  achievementSection,
  blogSection,
  talkSection,
  podcastSection,
  contactInfo,
  twitterDetails,
  isHireable
};
