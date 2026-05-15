pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

async function uploadResumeFile() {
  const fileInput = document.getElementById("resumeFile");
  const resumeText = document.getElementById("resumeText");
  const uploadStatus = document.getElementById("uploadStatus");

  const file = fileInput.files[0];

  if (!file) return;

  const fileName = file.name.toLowerCase();

  resumeText.value = "";
  uploadStatus.innerText = "Parsing resume...";

  try {
    if (fileName.endsWith(".txt")) {
      const text = await readTextFile(file);
      resumeText.value = text.trim();
      uploadStatus.innerText = "TXT resume parsed successfully.";
    }

    else if (fileName.endsWith(".pdf")) {
      const text = await readPdfFile(file);
      resumeText.value = text.trim();
      uploadStatus.innerText = "PDF resume parsed successfully.";
    }

    else if (fileName.endsWith(".docx")) {
      const text = await readDocxFile(file);
      resumeText.value = text.trim();
      uploadStatus.innerText = "DOCX resume parsed successfully.";
    }

    else {
      uploadStatus.innerText = "Unsupported file type.";
      alert("Please upload TXT, PDF, or DOCX file only.");
    }

    if (resumeText.value.trim() === "") {
      uploadStatus.innerText = "File uploaded, but no text was found.";
      alert("No readable text found. This may be a scanned PDF.");
    }

  } catch (error) {
    console.error(error);
    uploadStatus.innerText = "Resume parsing failed.";
    alert("Could not parse this file. Try another resume or copy-paste the text.");
  }
}

function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = event => resolve(event.target.result);
    reader.onerror = () => reject("TXT file reading failed.");
    reader.readAsText(file);
  });
}

function readPdfFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async function(event) {
      try {
        const typedArray = new Uint8Array(event.target.result);
        const pdf = await pdfjsLib.getDocument(typedArray).promise;

        let fullText = "";

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
          const page = await pdf.getPage(pageNumber);
          const content = await page.getTextContent();
          const pageText = content.items.map(item => item.str).join(" ");
          fullText += pageText + "\n\n";
        }

        resolve(fullText);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject("PDF file reading failed.");
    reader.readAsArrayBuffer(file);
  });
}

function readDocxFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async function(event) {
      try {
        const result = await mammoth.extractRawText({
          arrayBuffer: event.target.result
        });

        resolve(result.value);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject("DOCX file reading failed.");
    reader.readAsArrayBuffer(file);
  });
}

function copyParsedResume() {
  const resumeText = document.getElementById("resumeText");

  if (resumeText.value.trim() === "") {
    alert("No parsed resume text to copy.");
    return;
  }

  resumeText.select();
  document.execCommand("copy");
  alert("Parsed resume copied.");
}

function clearResume() {
  document.getElementById("resumeText").value = "";
  document.getElementById("resumeFile").value = "";
  document.getElementById("uploadStatus").innerText = "Supports TXT, PDF, and DOCX files.";

  document.getElementById("atsScore").innerText = "0%";
  document.getElementById("matchedSkills").innerText = "No analysis yet";
  document.getElementById("missingSkills").innerText = "No analysis yet";
  document.getElementById("formatIssues").innerText = "No analysis yet";
  document.getElementById("feedback").innerText = "Upload resume and click Check ATS Score.";
}

function analyzeResume() {
  const resumeText = document.getElementById("resumeText").value.toLowerCase();

  const atsScore = document.getElementById("atsScore");
  const matchedSkills = document.getElementById("matchedSkills");
  const missingSkills = document.getElementById("missingSkills");
  const formatIssues = document.getElementById("formatIssues");
  const feedback = document.getElementById("feedback");

  if (resumeText.trim() === "") {
    alert("Please upload your resume first.");
    return;
  }

  const dataAnalystSkills = [
    "sql",
    "advanced sql",
    "joins",
    "stored procedures",
    "views",
    "cte",
    "window functions",
    "query optimization",
    "python",
    "pandas",
    "numpy",
    "matplotlib",
    "seaborn",
    "plotly",
    "excel",
    "advanced excel",
    "pivot tables",
    "vlookup",
    "xlookup",
    "power query",
    "power pivot",
    "tableau",
    "power bi",
    "dax",
    "power bi service",
    "dashboard",
    "dashboards",
    "data visualization",
    "data storytelling",
    "business intelligence",
    "bi reporting",
    "kpi",
    "metrics",
    "reporting",
    "ad hoc analysis",
    "data cleaning",
    "data wrangling",
    "data modeling",
    "data validation",
    "data profiling",
    "data quality",
    "etl",
    "elt",
    "snowflake",
    "redshift",
    "bigquery",
    "sql server",
    "mysql",
    "postgresql",
    "oracle",
    "aws",
    "azure",
    "s3",
    "athena",
    "glue",
    "quicksight",
    "statistics",
    "descriptive statistics",
    "inferential statistics",
    "hypothesis testing",
    "a/b testing",
    "regression",
    "correlation",
    "forecasting",
    "trend analysis",
    "customer segmentation",
    "cohort analysis",
    "churn analysis",
    "sales analysis",
    "financial analysis",
    "requirements gathering",
    "stakeholder management",
    "jira",
    "agile",
    "scrum",
    "salesforce",
    "google analytics",
    "looker",
    "data warehouse",
    "data lake",
    "star schema",
    "snowflake schema",
    "dimensional modeling",
    "api",
    "json",
    "csv",
    "automation",
    "machine learning",
    "scikit-learn"
  ];

  const sectionKeywords = [
    "summary",
    "experience",
    "skills",
    "education",
    "projects"
  ];

  let foundSkills = [];
  let missingSkillList = [];

  dataAnalystSkills.forEach(skill => {
    if (resumeText.includes(skill)) {
      foundSkills.push(skill);
    } else {
      missingSkillList.push(skill);
    }
  });

  let foundSections = [];
  let missingSections = [];

  sectionKeywords.forEach(section => {
    if (resumeText.includes(section)) {
      foundSections.push(section);
    } else {
      missingSections.push(section);
    }
  });

  let formatProblems = [];

  if (!resumeText.includes("@")) {
    formatProblems.push("Email address missing");
  }

  if (!resumeText.match(/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/)) {
    formatProblems.push("Phone number may be missing");
  }

  if (!resumeText.includes("linkedin")) {
    formatProblems.push("LinkedIn profile missing");
  }

  if (!resumeText.includes("github")) {
    formatProblems.push("GitHub profile missing");
  }

  if (missingSections.length > 0) {
    formatProblems.push("Missing sections: " + missingSections.join(", "));
  }

  if (resumeText.length < 2500) {
    formatProblems.push("Resume content looks too short");
  }

  const skillsScore = Math.round((foundSkills.length / dataAnalystSkills.length) * 70);
  const sectionScore = Math.round((foundSections.length / sectionKeywords.length) * 20);
  const formatScore = Math.max(0, 10 - formatProblems.length * 2);

  let totalScore = skillsScore + sectionScore + formatScore;

  if (totalScore > 100) {
    totalScore = 100;
  }

  atsScore.innerText = totalScore + "%";

  matchedSkills.innerText =
    foundSkills.length > 0 ? foundSkills.join(", ") : "No Data Analyst skills found";

  missingSkills.innerText =
    missingSkillList.slice(0, 30).join(", ");

  formatIssues.innerText =
    formatProblems.length > 0 ? formatProblems.join(", ") : "No major format issues found";

  if (totalScore >= 85) {
    feedback.innerText =
      "Excellent Data Analyst resume. Strong ATS score, good technical skill coverage, and solid structure.";
  } else if (totalScore >= 70) {
    feedback.innerText =
      "Good resume. Add more advanced Data Analyst skills like SQL window functions, DAX, Tableau/Power BI, data modeling, ETL, statistics, and cloud tools.";
  } else if (totalScore >= 50) {
    feedback.innerText =
      "Average resume. Improve skills section, add project impact, include measurable achievements, and strengthen BI, SQL, Python, and analytics keywords.";
  } else {
    feedback.innerText =
      "Low ATS strength. Add a strong summary, skills section, project section, measurable achievements, and more Data Analyst tools and keywords.";
  }
}