import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Google Generative AI SDK with the API key from environment variables
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

/**
 * Finds job and internship opportunities using Gemini 2.0 Flash with Google Search Grounding.
 * 
 * @param {Object} studentProfile - The student profile object
 * @returns {Promise<Array>} - A promise that resolves to an array of job listings
 */
export const findJobs = async (studentProfile) => {
  try {
    // Initialize the Gemini 2.0 Flash model and enable Google Search Grounding
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      tools: [{ googleSearch: {} }]
    });

    const prompt = `You are an expert career advisor for Nigerian university students.
Using Google Search, find up to 6 REAL, CURRENT, and ACTIVE internship or job opportunities in Nigeria that are a good fit for this student profile:
- Name: ${studentProfile.fullName}
- University: ${studentProfile.university}
- Department/Course: ${studentProfile.department}
- Level/Year: ${studentProfile.yearOfStudy}
- Top Skills: ${studentProfile.skills?.join(", ") || "None specified"}
- Looking for: ${studentProfile.jobType}

You must return ONLY a valid JSON array containing objects with the following keys. Do not include markdown formatting or backticks around the JSON.
- title: The job title
- company: The company name
- location: The location in Nigeria (or Remote)
- description: A brief 1-2 sentence summary of the role
- requirements: A brief summary of key requirements
- applicationLink: The URL to apply (or the source of the job listing)
- matchScore: An integer from 0-100 indicating how well this matches the student's profile

Search recent listings to ensure they are currently open. Output strictly a JSON array.`;

    // Generate content enforcing JSON response
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const responseText = result.response.text();
    
    // Safety fallback: Strip markdown code blocks just in case the model includes them despite the prompt
    const cleanText = responseText.replace(/```json\n?|\n?```/gi, "").trim();
    
    const jobs = JSON.parse(cleanText);
    
    return Array.isArray(jobs) ? jobs : [];
  } catch (error) {
    console.error("Error finding jobs with Gemini:", error);
    // Handle errors gracefully by returning an empty array
    return [];
  }
};

/**
 * Generates a tailored cover letter for a specific job using Gemini 2.0 Flash.
 * 
 * @param {Object} studentProfile - The student profile object
 * @param {Object} job - The target job object
 * @returns {Promise<string>} - A promise that resolves to the generated cover letter text
 */
export const generateCoverLetter = async (studentProfile, job) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are an expert career coach helping a Nigerian university student write a highly professional cover letter.
Write a tailored cover letter for this student applying to this specific job.

Student Profile:
- Name: ${studentProfile.fullName}
- University: ${studentProfile.university}
- Department/Course: ${studentProfile.department}
- Level/Year: ${studentProfile.yearOfStudy}
- Skills: ${studentProfile.skills?.join(", ") || "Not specified"}

Job Details:
- Title: ${job.title}
- Company: ${job.company}
- Requirements/Description: ${job.requirements} ${job.description}

Instructions:
1. The letter MUST be in formal Nigerian English style (polite, highly respectful, professional).
2. Explicitly mention their university, course, and relevant skills.
3. Clearly state why they are a strong fit for the ${job.title} role at ${job.company}.
4. Keep it concise, under 350 words.
5. Do not include placeholders like "[Your Address]" - keep it focused on the body of the letter, starting with "Dear Hiring Manager," or similar.
6. Return only the letter text, no markdown code blocks.`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    return result.response.text().trim();
  } catch (error) {
    console.error("Error generating cover letter:", error);
    return "Error generating the cover letter. Please try again.";
  }
};

/**
 * Generates an AI action plan for the student using Gemini 2.0 Flash with Search Grounding.
 * 
 * @param {Object} studentProfile - The student profile object
 * @param {Array} jobs - The jobs found for the student
 * @returns {Promise<Object>} - A promise that resolves to the action plan JSON
 */
export const generateActionPlan = async (studentProfile, jobs) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      tools: [{ googleSearch: {} }] 
    });

    const jobContext = jobs.map(j => j.title).join(", ");
    
    const prompt = `You are a career coach for Nigerian university students.
Based on the student's profile (${studentProfile.department}, year ${studentProfile.yearOfStudy}) and the target jobs they match with (${jobContext}), provide an action plan.
Use Google Search to find real, currently available free resources.

Provide strictly a JSON object with the following structure. No markdown backticks.
{
  "skillsToLearn": [
    {
      "skill": "Name of skill",
      "reason": "Brief reason why it's needed for these roles in Nigeria",
      "resourceName": "Name of free course/resource (e.g. freeCodeCamp)",
      "resourceUrl": "URL to the free resource"
    }
  ], // Exactly 3 skills
  "linkedInTip": "One actionable LinkedIn tip specifically tailored for Nigerian recruiters and the Nigerian tech scene.",
  "projectIdea": {
    "title": "Name of the project",
    "description": "A brief description of a portfolio project they can build in 2 weeks to boost their chances for these roles."
  }
}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const responseText = result.response.text();
    const cleanText = responseText.replace(/```json\n?|\n?```/gi, "").trim();
    
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Error generating action plan:", error);
    return null;
  }
};
