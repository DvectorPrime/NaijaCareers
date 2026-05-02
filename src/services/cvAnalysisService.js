import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

/**
 * Analyzes a student's CV in PDF format using Gemini 2.0 Flash.
 * 
 * @param {string} pdfBase64 - The base64-encoded string of the PDF file (without the data URL prefix)
 * @param {Object} studentProfile - The student profile object
 * @returns {Promise<Object>} - A promise that resolves to the analysis JSON
 */
export const analyzeCv = async (pdfBase64, studentProfile) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are an expert tech recruiter and career advisor for Nigerian university students.
Review the attached CV for a student studying ${studentProfile.department} at ${studentProfile.university}, looking for ${studentProfile.jobType} opportunities.

Please carefully analyze the CV and provide:
1. An overall CV score out of 100 based on standard tech resume criteria (impact, formatting, clarity).
2. A comprehensive list of all technical and soft skills explicitly present or implied by the experience in the CV.
3. Three specific, actionable improvements the student should make to this CV.
4. Skill gaps: essential skills that are currently missing from the CV but are important for their desired field.

Return the result STRICTLY as a JSON object with the following structure. Do not include any markdown backticks.
{
  "score": 0, // Integer 0-100
  "extractedSkills": ["skill1", "skill2"],
  "improvements": ["improvement1", "improvement2", "improvement3"],
  "skillGaps": ["gap1", "gap2"]
}`;

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: pdfBase64,
                mimeType: "application/pdf"
              }
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const responseText = result.response.text();
    const cleanText = responseText.replace(/```json\n?|\n?```/gi, "").trim();
    
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Error analyzing CV:", error);
    // Return a safe fallback object
    return {
      score: 0,
      extractedSkills: [],
      improvements: ["We encountered an error analyzing your CV. Please ensure it's a valid PDF and try again."],
      skillGaps: []
    };
  }
};
